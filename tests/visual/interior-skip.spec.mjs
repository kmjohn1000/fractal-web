// The interior skip (INTERIOR_MASK_* in renderer.js): the refinement passes after the second return black for the pixels whose whole
// 7x7 neighbourhood was black in the first two samples, so interior-heavy views settle faster. It is on by default; "#interior=0" turns
// it off. These checks hold that the settled picture stays the same picture (within the bound below), that a view without interior is
// byte-identical, that a mask never outlives the picture it was built from (a pan, a palette or a style change, a resize), that the
// styles whose interior is not flat black are left alone, that both panes of dual view are covered, and that a chain too short to skip
// builds nothing. Run through `npm run test:visual`.
import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";

/* global Diag, refineTarget, refineNext, refineDone, mainRenderer, juliaRenderer, mainState, requestRender, enterDual, finishRefinement, setColorStyle, setColormapIndex, updateLUT,
   COLORMAPS, TELEPORT_DESTINATIONS */

const DRIVER = new URL("../driver.js", import.meta.url).pathname;

// Measured 2026-12-01 (Apple M3, phone-sized 786x1518 buffer and 1280x704, 16 passes, the skip off against on): at most 24 of 1.2M
// pixels differ (0.002%), the largest channel difference 48 (Edge glow, whole Mandelbrot), and 77 on one pixel of an 800x700 dual-view
// frame (default-identity). Allowed here: 0.01% of the pixels, none by more than 96 of 255. A stale mask would blank whole regions,
// thousands of pixels.
const BOUND = { fraction: 1e-4, max: 96 };
const BOUND_TEXT = "at most 0.01% of pixels differ, none by more than 96/255";

let pageErrors = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("fractalAtlas.visited", "1");
      localStorage.setItem("fractalAtlas.welcomeDismissed", "1");
    } catch { /* storage blocked */ }
  });
  await page.goto("index.html");
  await page.addScriptTag({ path: DRIVER });
  await settle(page);
});

test.afterEach(() => {
  expect(pageErrors, "uncaught page errors").toEqual([]);
});

async function settle(page) {
  await page.waitForFunction(() => window["__vt"].settled(), null, { timeout: 120_000, polling: 50 });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
const open = (page, name) => page.evaluate((n) => window["__vt"].fractal(n, 0), name); // Inferno, like the identity check
const place = (page, label) => page.evaluate((l) => window["__vt"].place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === l), 0), label);
// The skip on or off, then redraw from the first pass (what any view change does).
const skip = (page, on) => page.evaluate((v) => { Diag.setInteriorSkip(v); requestRender(); }, on);
const maskCompiled = (page, renderer = "main") => page.evaluate((r) => (r === "julia" ? juliaRenderer : mainRenderer).compiledVariants.some((k) => k >= 100), renderer);

async function pixels(page, renderer = "main") {
  const url = await page.evaluate((r) => (r === "julia" ? juliaRenderer : mainRenderer).canvas.toDataURL("image/png"), renderer);
  return PNG.sync.read(Buffer.from(url.split(",")[1], "base64"));
}
// Pixels that differ (any channel) and the largest channel difference.
function compare(a, b) {
  expect([a.width, a.height]).toEqual([b.width, b.height]);
  let diff = 0, max = 0;
  for (let j = 0; j < a.data.length; j += 4) {
    const e = Math.max(Math.abs(a.data[j] - b.data[j]), Math.abs(a.data[j + 1] - b.data[j + 1]), Math.abs(a.data[j + 2] - b.data[j + 2]));
    if (e > 0) diff++;
    if (e > max) max = e;
  }
  return { diff, max, share: diff / (a.width * a.height) };
}
const withinBound = (c, what) => {
  expect(c.share, `${what}: ${c.diff} pixels differ (${BOUND_TEXT})`).toBeLessThanOrEqual(BOUND.fraction);
  expect(c.max, `${what}: largest channel difference (${BOUND_TEXT})`).toBeLessThanOrEqual(BOUND.max);
};
// The settled picture with the skip on, then the same state redrawn with it off.
async function onVersusOff(page, renderer = "main") {
  const on = await pixels(page, renderer);
  await skip(page, false);
  await settle(page);
  const off = await pixels(page, renderer);
  await skip(page, true);
  await settle(page);
  return compare(on, off);
}

// A new page opened with #interior=0 (so nothing has used the mask program yet); the query makes it a new document, not a hash change.
async function freshWithSkipOff(page, tag) {
  await page.goto(`index.html?${tag}#interior=0`);
  await page.addScriptTag({ path: DRIVER });
  await settle(page);
}
const skipOn = (page) => page.evaluate(() => Diag.fromLink("https://example.org/#interior=1"));

test("the skip is on by default,#interior=0 turns it off and #interior=1 back on", async ({ page }) => {
  expect(await page.evaluate(() => Diag.interiorSkip)).toBe(true);
  await page.evaluate(() => Diag.fromLink("https://example.org/#interior=0"));
  expect(await page.evaluate(() => Diag.interiorSkip)).toBe(false);
  await page.evaluate(() => Diag.fromLink("https://example.org/#interior=1"));
  expect(await page.evaluate(() => Diag.interiorSkip)).toBe(true);
  await page.evaluate(() => Diag.fromLink("https://example.org/#interior=0"));
  await page.goto("index.html"); // the flag is kept like #passes, so a reload keeps it off
  expect(await page.evaluate(() => Diag.interiorSkip)).toBe(false);
  await page.evaluate(() => Diag.fromLink("https://example.org/#interior=1"));
});

test("an interior view uses the skip by default and not with the flag off", async ({ page }) => {
  await open(page, "Julia:Rabbit");
  await settle(page);
  expect(await maskCompiled(page), "the mask program was used on a default Julia rabbit").toBe(true);
  await freshWithSkipOff(page, "a");
  await open(page, "Julia:Rabbit");
  await settle(page);
  expect(await maskCompiled(page), "no mask program with #interior=0").toBe(false);
});

for (const [name, setup] of [
  ["Julia rabbit", (p) => open(p, "Julia:Rabbit")],
  ["Burning Ship whole", (p) => open(p, "Burn. Ship")],
  ["Multibrot3 whole", (p) => open(p, "Multibrot³")],
  ["Phoenix whole", (p) => open(p, "Phoenix")],
  ["Airplane Minibrot", (p) => place(p, "Airplane Minibrot")],
]) {
  test(`${name}: the settled picture matches the skip off (${BOUND_TEXT})`, async ({ page }) => {
    await setup(page);
    await settle(page);
    withinBound(await onVersusOff(page), name);
  });
}

for (const [name, setup] of [
  ["Three-Way Branch", (p) => place(p, "Three-Way Branch")],
  ["Double Spiral (deep)", (p) => place(p, "Double Spiral")],
]) {
  test(`${name}: a view with no interior is byte-identical with the skip on`, async ({ page }) => {
    await setup(page);
    await settle(page);
    const c = await onVersusOff(page);
    expect(c.diff, `${c.diff} pixels differ`).toBe(0);
  });
}

test("a mask never outlives its picture: after a pan, a palette change and a style change the picture matches a fresh skip-off render", async ({ page }) => {
  await open(page, "Julia:Rabbit");
  await settle(page);
  // (each step is drawn with the skip on right after a settled picture whose mask is built, then compared with the same state skip-off)
  await page.evaluate(() => { mainState.cx += 0.45 * mainState.scale; mainState.cy -= 0.3 * mainState.scale; requestRender(); });
  await settle(page);
  withinBound(await onVersusOff(page), "after a pan of a third of the view");
  await page.evaluate(() => { mainState.rotation = 0.5; requestRender(); });
  await settle(page);
  withinBound(await onVersusOff(page), "after a rotation");
  await page.evaluate(() => { setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Viridis")); updateLUT(); requestRender(); });
  await settle(page);
  withinBound(await onVersusOff(page), "after a palette change");
  await page.evaluate(() => { setColorStyle({ style: "glow", density: 1, offset: 0 }); requestRender(); });
  await settle(page);
  withinBound(await onVersusOff(page), "after a style change");
  await page.evaluate(() => { mainState.maxIter = 60; mainState.iterAutoLocked = true; requestRender(); });
  await settle(page);
  withinBound(await onVersusOff(page), "after an iteration change");
});

test("a mask is not used across a resize", async ({ page }) => {
  await open(page, "Julia:Rabbit");
  await settle(page);
  const size = page.viewportSize();
  await page.setViewportSize({ width: size.width, height: Math.round(size.height * 0.75) });
  await settle(page);
  await page.evaluate(() => requestRender()); // a new chain at the new size (a resize in the middle of a chain restarts it, as before the skip)
  await settle(page);
  expect(await page.evaluate(() => mainRenderer.canvas.height / mainRenderer.dpr), "the canvas followed the resize").toBeLessThan(size.height * 0.8);
  withinBound(await onVersusOff(page), "after a resize");
  // A resize in the middle of a chain: the mask of the old size is never used (no errors, and the picture ends as the skip-off one).
  await page.setViewportSize(size);
  await page.evaluate(() => requestRender());
  await page.waitForFunction(() => refineNext >= 3 || refineDone, null, { polling: 5 });
  await page.setViewportSize({ width: size.width, height: Math.round(size.height * 0.75) });
  await settle(page);
  await page.evaluate(() => requestRender());
  await settle(page);
  withinBound(await onVersusOff(page), "after a resize in the middle of a chain");
});

for (const style of ["halo", "paper", "point", "cross"]) {
  test(`${style}: a style whose interior is not flat black draws identically with and without the skip`, async ({ page }) => {
    await freshWithSkipOff(page, style); // nothing has drawn with the mask yet, so "never compiled" below means this style never used it
    await open(page, "Tricorn");
    await page.evaluate((s) => { setColorStyle({ style: s, density: 1, offset: 0 }); }, style);
    await skipOn(page);
    await page.evaluate(() => requestRender());
    await settle(page);
    expect(await maskCompiled(page), `${style} never used the mask program`).toBe(false);
    const c = await onVersusOff(page);
    expect(c.diff, `${c.diff} pixels differ`).toBe(0);
  });
}

for (const style of ["glow", "stripes", "relief"]) {
  test(`${style}: the styles with a flat black interior match the skip off (${BOUND_TEXT})`, async ({ page }) => {
    await open(page, "Mandelbrot");
    await page.evaluate((s) => { setColorStyle({ style: s, density: 1, offset: 0 }); requestRender(); }, style);
    await settle(page);
    withinBound(await onVersusOff(page), style);
  });
}

test("dual view: both panes match the skip off", async ({ page }) => {
  await open(page, "Mandelbrot");
  await page.evaluate(() => enterDual());
  await settle(page);
  await place(page, "Spiral Cluster");
  await page.evaluate(() => enterDual());
  await settle(page);
  const main = await pixels(page, "main"), julia = await pixels(page, "julia");
  await skip(page, false);
  await settle(page);
  const mainOff = await pixels(page, "main"), juliaOff = await pixels(page, "julia");
  withinBound(compare(main, mainOff), "main pane");
  withinBound(compare(julia, juliaOff), "Julia pane");
});

test("dual view on the Mandelbrot set uses the skip in the Julia pane too", async ({ page }) => {
  await open(page, "Mandelbrot");
  await page.evaluate(() => { Object.assign(mainState, { cx: -0.12256, cy: 0.74486 }); enterDual(); });
  await settle(page);
  expect(await maskCompiled(page, "julia"), "the Julia pane's own renderer used its mask program").toBe(true);
  withinBound(await onVersusOff(page, "julia"), "Julia pane");
});

test("a deep view: 8 of 16 passes skip too, a chain of 2 builds no mask, and finishing the rest stays within the bound", async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => localStorage.removeItem("fractalAtlas.deepPasses")); // the default, not the suite's pin
  await freshWithSkipOff(page, "d1");
  await place(page, "Mini Mandelbrot");
  await skipOn(page);
  await page.evaluate(() => requestRender());
  await settle(page);
  expect(await page.evaluate(() => refineTarget), "the deep default is 8 of 16").toBe(8);
  expect(await maskCompiled(page), "a deep default chain skips").toBe(true);
  await page.evaluate(() => finishRefinement());
  await settle(page);
  const on = await pixels(page);
  await skip(page, false);
  await settle(page);
  await page.evaluate(() => finishRefinement());
  await settle(page);
  withinBound(compare(on, await pixels(page)), "deep view, 16 passes finished after 8");
  // Two passes: nothing past the second to skip, so no mask is built and the picture is the skip-off one.
  // (a program compiled earlier stays in the list, so look at a fresh renderer: a new page)
  await freshWithSkipOff(page, "d2");
  await page.evaluate(() => Diag.fromLink("https://example.org/#passes=2"));
  await place(page, "Mini Mandelbrot");
  await skipOn(page);
  await page.evaluate(() => requestRender());
  await settle(page);
  expect(await page.evaluate(() => refineTarget)).toBe(2);
  expect(await maskCompiled(page), "no mask program in a 2-pass chain").toBe(false);
  await page.evaluate(() => Diag.fromLink("https://example.org/#passes=0"));
});
