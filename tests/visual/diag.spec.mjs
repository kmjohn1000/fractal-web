// On-device diagnostics (diag.js): off unless the page is opened with #diag,
// then a "diag" button opens a report of GL facts, shader link times and
// per-pass timings, and the flag never reaches a share link. Run through
// `npm run test:visual`.
import { test, expect } from "@playwright/test";

/* global Diag, buildShareUrl */

const DRIVER = new URL("../driver.js", import.meta.url).pathname;

let pageErrors = [];

async function load(page, { hash = "", stored = false } = {}) {
  pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.addInitScript((on) => {
    try {
      localStorage.setItem("fractalAtlas.visited", "1");
      localStorage.setItem("fractalAtlas.welcomeDismissed", "1");
      if (on) localStorage.setItem("fractalAtlas.diag", "1");
    } catch { /* storage blocked */ }
  }, stored);
  await page.goto(`index.html${hash}`);
  await page.addScriptTag({ path: DRIVER });
  await page.waitForFunction(() => window["__vt"].settled(), null, { timeout: 90_000, polling: 50 });
}

const pill = (page) => page.getByRole("button", { name: "diag", exact: true });

test.afterEach(() => {
  expect(pageErrors, "uncaught page errors").toEqual([]);
});

test("off by default: no button, no pass timings", async ({ page }) => {
  await load(page);
  await expect(pill(page)).toHaveCount(0);
  expect(await page.evaluate(() => Diag.enabled)).toBe(false);
});

test("#diag shows the button and a report with GL facts, shader links and timed passes", async ({ page }) => {
  await load(page, { hash: "#diag" });
  await expect(pill(page)).toBeVisible();
  await pill(page).click();
  const report = page.locator("pre");
  // Passes are timed by a fence polled after submit, so give them a moment to land.
  await expect(report).toContainText("Mandelbrot float32 smooth, first pass", { timeout: 15_000 });
  const text = await report.innerText();
  expect(text).toContain("EXT_color_buffer_float");
  expect(text).toContain("KHR_parallel_shader_compile");
  expect(text).toContain("MAX_TEXTURE_SIZE");
  expect(text).toContain("mainCanvas escape-time variant 0:");
  expect(text).toMatch(/WebGPU:/);
  // A timed pass has real numbers, not dashes, on a WebGL2 context.
  const row = text.split("\n").find((l) => l.includes("Mandelbrot float32 smooth, first pass"));
  expect(row).toMatch(/GPU \d/);
});

test("Share hands the report to the system share sheet", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.share = async (data) => { window["__shared"] = data; };
  });
  await load(page, { hash: "#diag" });
  await pill(page).click();
  // The panel's text button, not the toolbar's Share icon (same accessible name).
  await page.locator('button:text-is("Share")').click();
  await expect.poll(() => page.evaluate(() => window["__shared"]?.text ?? "")).toContain("Fractal Atlas diagnostics");
  const shared = await page.evaluate(() => window["__shared"]);
  expect(shared.text).toContain("MAX_TEXTURE_SIZE");
});

test("a #diag typed into an already open page turns it on", async ({ page }) => {
  await load(page);
  await expect(pill(page)).toHaveCount(0);
  await page.evaluate(() => { location.hash = "#diag"; });
  await expect(pill(page)).toBeVisible();
  expect(await page.evaluate(() => Diag.enabled)).toBe(true);
});

test("#diag=0 turns it off again and removes the button", async ({ page }) => {
  await load(page, { hash: "#diag=0", stored: true });
  await expect(pill(page)).toHaveCount(0);
  expect(await page.evaluate(() => Diag.enabled)).toBe(false);
});

// A one-finger drag across the main canvas, one move a frame (synthetic pointer
// events, as corner-rules.spec does: mobile WebKit has no mouse wheel).
async function drag(page) {
  await page.evaluate(async () => {
    HTMLElement.prototype.setPointerCapture = () => {}; // a synthetic pointer can't be captured
    const canvas = document.getElementById("mainCanvas");
    const r = canvas.getBoundingClientRect();
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    const fire = (type, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true, pointerType: "touch", isPrimary: true }));
    const frame = () => new Promise((res) => requestAnimationFrame(res));
    fire("pointerdown", x0, y0);
    for (let i = 1; i <= 20; i++) { await frame(); fire("pointermove", x0 + i * 4, y0 + i * 2); }
    fire("pointerup", x0 + 80, y0 + 40);
  });
}
const FRAMES_LINE = /^\[frames\] Mandelbrot: [\d.]+ s, \d+ frames \(.*\); ms median [\d.]+, p90 [\d.]+, max [\d.]+; long \(>\d+ ms\) \d+, over 50 ms \d+$/;

test("#diag times the frames of a drag: one [frames] line in the console and the report", async ({ page }) => {
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("[frames]")) lines.push(m.text()); });
  await load(page, { hash: "#diag" });
  lines.length = 0; // the first draws at load are their own stretch
  await drag(page);
  await expect.poll(() => lines.length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(lines.at(-1)).toMatch(FRAMES_LINE);
  await pill(page).click();
  await expect(page.locator("pre")).toContainText("Frames, last 12 busy stretches");
  expect(await page.locator("pre").innerText()).toContain(lines.at(-1).replace("[frames] ", ""));
});

test("gestures one after another, with no pause between them, get a [frames] line each", async ({ page }) => {
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("[frames]")) lines.push(m.text()); });
  await load(page, { hash: "#diag" });
  await page.waitForTimeout(1500); // let the load's own sharpening stretch end, or the first touch would end it early
  lines.length = 0;
  await drag(page);
  await drag(page); // its first finger down ends the first drag's stretch, sharpening passes and all
  await expect.poll(() => lines.length, { timeout: 10_000 }).toBe(2);
  await page.waitForTimeout(1500);
  expect(lines).toHaveLength(2);
  for (const l of lines) expect(l).toMatch(FRAMES_LINE);
  for (const l of lines) expect(l).toMatch(/\(\d+ live/);
});

test("a frame over 100 ms gets a [hitch] line saying what was drawn in it", async ({ page }) => {
  const hitches = [];
  page.on("console", (m) => { if (m.text().startsWith("[hitch]")) hitches.push(m.text()); });
  await load(page, { hash: "#diag" });
  await page.waitForTimeout(1500);
  hitches.length = 0;
  // A drag whose 10th move is followed by 150 ms of blocked main thread.
  await page.evaluate(async () => {
    HTMLElement.prototype.setPointerCapture = () => {};
    const canvas = document.getElementById("mainCanvas");
    const r = canvas.getBoundingClientRect();
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    const fire = (type, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true, pointerType: "touch", isPrimary: true }));
    const frame = () => new Promise((res) => requestAnimationFrame(res));
    fire("pointerdown", x0, y0);
    for (let i = 1; i <= 20; i++) {
      await frame();
      fire("pointermove", x0 + i * 4, y0 + i * 2);
      if (i === 10) { const t = performance.now(); while (performance.now() - t < 150) { /* block */ } }
    }
    fire("pointerup", x0 + 80, y0 + 40);
  });
  await expect.poll(() => hitches.length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(hitches[0]).toMatch(/^\[hitch\] Mandelbrot: \d+ ms frame; drawn in it: .+ \(JS in draws \d+ ms\)/);
  await pill(page).click();
  await expect(page.locator("pre")).toContainText("hitch: Mandelbrot:");
});

test("off by default: no frame timing until setFrameLog (a Debug app build) turns it on", async ({ page }) => {
  const lines = [];
  page.on("console", (m) => { if (m.text().startsWith("[frames]")) lines.push(m.text()); });
  await load(page);
  expect(await page.evaluate(() => Diag.framesOn)).toBe(false);
  await drag(page);
  await page.waitForTimeout(1500); // longer than the idle wait that ends a stretch
  expect(lines).toEqual([]);
  await page.evaluate(() => Diag.setFrameLog(true));
  await drag(page);
  await expect.poll(() => lines.length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(lines.at(-1)).toMatch(FRAMES_LINE);
  await expect(pill(page)).toHaveCount(0); // the console only: no button
});

test("Turn off removes the button, and share links never carry the flag", async ({ page }) => {
  await load(page, { hash: "#diag" });
  expect(await page.evaluate(() => buildShareUrl())).not.toContain("diag");
  await pill(page).click();
  await page.getByRole("button", { name: "Turn off" }).click();
  await expect(pill(page)).toHaveCount(0);
  expect(await page.evaluate(() => Diag.enabled)).toBe(false);
});
