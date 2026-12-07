// Color styles (COLOR_STYLES in state.js): the style API is strict, each style
// draws on its fractal types, and a handful of states are compared with
// baselines like app.spec.mjs's. The default style's output is guarded by
// scripts/default-identity.mjs, and the styles' colors against the float64
// oracle by scripts/oracle-compare.mjs; this spec holds the app-level
// behavior. Run through `npm run test:visual`.
import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";

/* global setColorStyle, colorStyle, colorStyleFor, mainState, enterDual, mainRenderer, markInteracting, renderAll,
   COLORMAPS, captureShareBlob, decodeTrapRange, trapRangeFor, requestRender */

const DRIVER = new URL("../driver.js", import.meta.url).pathname;
const HIDE_TRANSIENTS = "#speedBubble, .compass, #crosshair { visibility: hidden !important; }";
const BLANK_DOMINANT_SHARE = 0.995;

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
  await page.addStyleTag({ content: HIDE_TRANSIENTS });
  await waitSettled(page);
});

test.afterEach(() => {
  expect(pageErrors, "uncaught page errors").toEqual([]);
});

async function waitSettled(page) {
  await page.waitForFunction(() => window["__vt"].settled(), null, { timeout: 90_000, polling: 100 });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Inferno is picked (the second argument), as it always was here: the style baselines are about the
// styles, not about each fractal's default palette (palettes.spec.mjs covers those).
const place = (label) => `__vt.place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === ${JSON.stringify(label)}), 0)`;

// A frame that is one flat color is a broken style (a NaN, a missing uniform).
function dominantShare(png) {
  const { data, width, height } = PNG.sync.read(png);
  const counts = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Math.max(...counts.values()) / (width * height);
}

async function checkStyled(page, name) {
  await waitSettled(page);
  const s = await page.evaluate(() => window["__vt"].inspect());
  expect.soft(s.error, "error banner").toBeNull();
  expect.soft(s.contextLost, "WebGL context lost").toBe(false);
  const c = s.canvas;
  const shot = await page.screenshot({ clip: { x: c.x, y: c.y, width: c.w, height: c.h } });
  expect.soft(dominantShare(shot), "frame is mostly one color").toBeLessThanOrEqual(BLANK_DOMINANT_SHARE);
  await expect(page).toHaveScreenshot(`${name}.png`);
}

test.describe("the style API", () => {
  test("starts at today's coloring", async ({ page }) => {
    expect(await page.evaluate(() => ({ ...colorStyle }))).toEqual({ style: "smooth", density: 1, offset: 0, trap: null });
  });

  test("is strict about what it accepts", async ({ page }) => {
    const r = await page.evaluate(() => {
      const out = [];
      const read = () => ({ ...colorStyle });
      setColorStyle({ style: "constructor" }); out.push(read());
      setColorStyle({ style: "bands", density: 100, offset: -0.25 }); out.push(read());
      setColorStyle({ density: 0.001, offset: 1.5 }); out.push(read());
      setColorStyle({ density: NaN, offset: Infinity }); out.push(read());
      setColorStyle({ style: "zz" }); out.push(read());
      return out;
    });
    expect(r[0]).toEqual({ style: "smooth", density: 1, offset: 0, trap: null });
    expect(r[1]).toEqual({ style: "bands", density: 8, offset: 0.75, trap: null });
    expect(r[2]).toEqual({ style: "bands", density: 0.25, offset: 0.5, trap: null });
    expect(r[3]).toEqual({ style: "bands", density: 1, offset: 0, trap: null });
    expect(r[4]).toEqual({ style: "smooth", density: 1, offset: 0, trap: null });
  });

  test("a view draws Smooth when its fractal can't do the chosen style", async ({ page }) => {
    const r = await page.evaluate(() => {
      const drawn = (fractal) => { window["__vt"].fractal(fractal); setColorStyle({ style: "bands" }); return colorStyleFor(mainState).glsl; };
      return { mandelbrot: drawn("Mandelbrot"), phoenix: drawn("Phoenix"), spider: drawn("Spider"), magnet1: drawn("Magnet I"), magnet2: drawn("Magnet II"),
        newton: drawn("Newton z³"), carpet: drawn("Carpet") };
    });
    // Newton and Carpet color by their own schemes; Phoenix and the Magnets have Smooth and Bands; Spider those and more (spider.spec.mjs).
    expect(r).toEqual({ mandelbrot: 1, phoenix: 1, spider: 1, magnet1: 1, magnet2: 1, newton: 0, carpet: 0 });
  });

  test("Glow is offered on the types with a derivative and drawn as Smooth elsewhere", async ({ page }) => {
    const r = await page.evaluate(() => {
      const drawn = (fractal) => { window["__vt"].fractal(fractal); setColorStyle({ style: "glow" }); return colorStyleFor(mainState); };
      const out = {};
      for (const f of ["Mandelbrot", "Burn. Ship", "Tricorn", "Celtic", "Multibrot³", "Julia:Rabbit", "Phoenix", "Julia:Phoenix", "Spider", "Newton z³", "Nova", "Magnet I", "Magnet II", "Sine Julia", "Sine plane", "Sine L plane", "Carpet", "Gasket", "Apollonian"]) {
        const c = drawn(f);
        out[f] = `${c.glsl}/${c.variant}`;
      }
      return out;
    });
    // glsl 2 / variant 1 is Glow; 0/0 is Smooth.
    expect(r).toEqual({ "Mandelbrot": "2/1", "Burn. Ship": "2/1", "Tricorn": "2/1", "Celtic": "2/1", "Multibrot³": "2/1",
      "Julia:Rabbit": "2/1", "Phoenix": "0/0", "Julia:Phoenix": "0/0", "Spider": "0/0", "Newton z³": "0/0", "Nova": "0/0", "Magnet I": "0/0", "Magnet II": "0/0", "Sine Julia": "0/0", "Sine plane": "0/0", "Sine L plane": "0/0", "Carpet": "0/0", "Gasket": "0/0",
      "Apollonian": "0/0" });
  });
});

test.describe("Glow", () => {
  for (const [name, fractal] of [["mandelbrot", "Mandelbrot"], ["ship", "Burn. Ship"], ["tricorn", "Tricorn"], ["celtic", "Celtic"],
    ["multibrot", "Multibrot³"], ["julia-rabbit", "Julia:Rabbit"]]) {
    test(`${fractal} opening view`, async ({ page }) => {
      await page.evaluate((f) => { window["__vt"].fractal(f, 0); setColorStyle({ style: "glow" }); }, fractal);
      await checkStyled(page, `style-glow-${name}`);
    });
  }

  test("Seahorse Valley (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColorStyle({ style: "glow" })`);
    await checkStyled(page, "style-glow-seahorse");
  });

  test("Sunken Crown on Burning Ship (1.2e-12)", async ({ page }) => {
    await page.evaluate(`${place("Sunken Crown")}; setColorStyle({ style: "glow" })`);
    await checkStyled(page, "style-glow-sunken-crown");
  });

  test("the dual view's Julia pane glows too", async ({ page }) => {
    await page.evaluate(() => { window["__vt"].fractal("Mandelbrot"); enterDual(); setColorStyle({ style: "glow" }); });
    await checkStyled(page, "style-glow-dual");
  });

  // At depth a drag shows the last accurate frame moved with the gesture
  // (renderPreview), so after a style change that snapshot must be the new
  // style's frame, never the old one.
  test("the deep-zoom drag preview shows the current style", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColorStyle({ style: "smooth" })`);
    await waitSettled(page);
    await page.evaluate(() => setColorStyle({ style: "glow" }));
    await waitSettled(page);
    const r = await page.evaluate(async () => {
      const canvas = mainRenderer.canvas;
      const grab = () => canvas.toDataURL("image/png");
      const settled = grab();
      markInteracting();
      renderAll(); // draws the snapshot, unmoved
      const preview = grab();
      const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = src; });
      const pixels = async (src) => {
        const i = await load(src);
        const c = document.createElement("canvas");
        c.width = i.width; c.height = i.height;
        const g = c.getContext("2d");
        g.drawImage(i, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [a, b] = [await pixels(settled), await pixels(preview)];
      let sum = 0;
      for (let k = 0; k < a.length; k += 4) sum += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]);
      return sum / (a.length / 4) / 3;
    });
    // The unmoved preview resamples the same frame: nearly identical (a stale
    // Smooth snapshot would differ by tens of levels).
    expect(r).toBeLessThan(2);
  });
});

test.describe("Relief", () => {
  const classic = () => COLORMAPS.findIndex((c) => c.name === "Classic");

  test("is Glow's compiled program with its own style number, on the same fractal types", async ({ page }) => {
    const r = await page.evaluate(() => {
      const out = {};
      for (const f of ["Mandelbrot", "Burn. Ship", "Tricorn", "Celtic", "Multibrot³", "Julia:Rabbit", "Phoenix", "Spider", "Newton z³", "Carpet"]) {
        window["__vt"].fractal(f); setColorStyle({ style: "relief" });
        const c = colorStyleFor(mainState);
        out[f] = `${c.glsl}/${c.variant}`;
      }
      return out;
    });
    expect(r).toEqual({ "Mandelbrot": "6/1", "Burn. Ship": "6/1", "Tricorn": "6/1", "Celtic": "6/1", "Multibrot³": "6/1",
      "Julia:Rabbit": "6/1", "Phoenix": "0/0", "Spider": "0/0", "Newton z³": "0/0", "Carpet": "0/0" });
  });

  for (const [name, fractal] of [["mandelbrot", "Mandelbrot"], ["ship", "Burn. Ship"], ["tricorn", "Tricorn"], ["celtic", "Celtic"],
    ["multibrot", "Multibrot³"], ["julia-rabbit", "Julia:Rabbit"]]) {
    test(`${fractal} opening view`, async ({ page }) => {
      await page.evaluate(([f, g]) => { window["__vt"].fractal(f, g); setColorStyle({ style: "relief" }); }, [fractal, await page.evaluate(classic)]);
      await checkStyled(page, `style-relief-${name}`);
    });
  }

  test("Seahorse Valley (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Classic")); updateLUT(); setColorStyle({ style: "relief" })`);
    await checkStyled(page, "style-relief-seahorse");
  });

  test("Sunken Crown on Burning Ship (1.2e-12)", async ({ page }) => {
    await page.evaluate(`${place("Sunken Crown")}; setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Classic")); updateLUT(); setColorStyle({ style: "relief" })`);
    await checkStyled(page, "style-relief-sunken-crown");
  });

  // The light stays at the upper left of the screen when the view is twisted.
  // The Rabbit's Julia set is point symmetric (z and -z escape alike), so
  // centered on 0 a half turn draws the same picture: it is the same only if
  // the shading's gradient is turned with the view (left in the plane's
  // axes, the half turn would light it from the lower right).
  test("the light doesn't turn with the view", async ({ page }) => {
    await page.evaluate((g) => { window["__vt"].fractal("Julia:Rabbit", g); setColorStyle({ style: "relief" }); }, await page.evaluate(classic));
    const grab = async (rotation) => {
      await page.evaluate((r) => { Object.assign(mainState, { cx: 0, cy: 0, scale: 1.4, rotation: r }); requestRender(); }, rotation);
      await waitSettled(page);
      return page.evaluate(() => {
        const c = mainRenderer.canvas, t = document.createElement("canvas");
        t.width = 160; t.height = 160;
        const g = t.getContext("2d");
        g.drawImage(c, 0, 0, 160, 160);
        return Array.from(g.getImageData(0, 0, 160, 160).data);
      });
    };
    const [a, b] = [await grab(0), await grab(Math.PI)];
    let sum = 0;
    for (let k = 0; k < a.length; k += 4) sum += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]);
    expect(sum / (a.length / 4) / 3, "mean difference of 255 between the view and its half turn").toBeLessThan(2);
  });
});

// Pixels of the main canvas as an array of RGBA bytes (the canvas keeps its frame).
const grabPixels = (page, size = 0) => page.evaluate((n) => {
  const c = mainRenderer.canvas, t = document.createElement("canvas");
  t.width = n || c.width; t.height = n || c.height;
  const g = t.getContext("2d");
  g.drawImage(c, 0, 0, t.width, t.height);
  return Array.from(g.getImageData(0, 0, t.width, t.height).data);
}, size);

test.describe("Halo", () => {
  const inferno = () => COLORMAPS.findIndex((c) => c.name === "Inferno");

  test("shares Relief's compiled program, on the Mandelbrot family and Julia sets only", async ({ page }) => {
    const r = await page.evaluate(() => {
      const out = {};
      for (const f of ["Mandelbrot", "Tricorn", "Multibrot³", "Julia:Rabbit", "Burn. Ship", "Celtic", "Phoenix", "Spider", "Newton z³", "Carpet"]) {
        window["__vt"].fractal(f); setColorStyle({ style: "halo" });
        const c = colorStyleFor(mainState);
        out[f] = `${c.glsl}/${c.variant}`;
      }
      return out;
    });
    expect(r).toEqual({ "Mandelbrot": "7/1", "Tricorn": "7/1", "Multibrot³": "7/1", "Julia:Rabbit": "7/1", "Burn. Ship": "0/0", "Celtic": "0/0",
      "Phoenix": "0/0", "Spider": "0/0", "Newton z³": "0/0", "Carpet": "0/0" });
  });

  for (const [name, fractal] of [["mandelbrot", "Mandelbrot"], ["tricorn", "Tricorn"], ["julia-rabbit", "Julia:Rabbit"]]) {
    test(`${fractal} opening view`, async ({ page }) => {
      await page.evaluate(([f, g]) => { window["__vt"].fractal(f, g); setColorStyle({ style: "halo" }); }, [fractal, await page.evaluate(inferno)]);
      await checkStyled(page, `style-halo-${name}`);
    });
  }

  test("Mini Mandelbrot (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Mini Mandelbrot")}; setColorStyle({ style: "halo" })`);
    await checkStyled(page, "style-halo-minibrot");
  });

  // The set's inside is black in every other style. Halo lights it from D: a
  // view inside the main cardioid is dark purple to orange, not black, and
  // differs from Relief's (which leaves it black) everywhere in it.
  test("the interior glows: not black, and not what Smooth or Relief draw there", async ({ page }) => {
    const inside = `__vt.fractal("Mandelbrot", 0); Object.assign(mainState, { cx: -0.1, cy: 0, scale: 0.15 }); requestRender();`;
    const share = (px) => { let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 45) lit++; return lit / (px.length / 4); };
    await page.evaluate(`${inside}; setColorStyle({ style: "relief" })`);
    await waitSettled(page);
    const relief = await grabPixels(page, 120);
    await page.evaluate(`${inside}; setColorStyle({ style: "halo" })`);
    await waitSettled(page);
    const halo = await grabPixels(page, 120);
    expect(share(relief), "Relief leaves the interior black").toBeLessThan(0.01);
    expect(share(halo), "Halo lights nearly all of it").toBeGreaterThan(0.95);
    // Brightness varies across it (dim in the middle, bright toward the rim): not one flat fill.
    const lum = []; for (let i = 0; i < halo.length; i += 4) lum.push(0.3 * halo[i] + 0.59 * halo[i + 1] + 0.11 * halo[i + 2]);
    // (a desktop frame spans about 24 levels of luminance here, a narrow phone frame about 6; one flat fill is 0)
    expect(Math.max(...lum) - Math.min(...lum), "the glow has a gradient").toBeGreaterThan(3);
  });

  // Inside a period-p bulb D runs round a p-cycle instead of settling, so a Halo that read it at the last iteration
  // changed with every maxIter (Auto detail changes it at each zoom step): the bulbs flickered. The glow is lit from
  // the cycle's multiplier (haloLambda), the same at every phase, so ten more iterations leave the picture alone: the
  // nuclei of periods 2 to 8, and a period-39 minibrot (-0.7436423... + 0.1318265...i, the perturbation path).
  for (const [name, re, im, scale] of [["period 2", -1, 0, 0.002], ["period 3", -0.12256116687665357, 0.7448617666197442, 0.002],
    ["period 4", -0.15652016683375508, 1.0322471089228318, 0.002], ["period 5", -0.504340175446244, 0.562765761452982, 0.002],
    ["period 6", -0.11341865594943656, 0.8605694725015732, 0.001], ["period 7", -0.12749997354636303, 0.9874609094894568, 0.0004],
    ["period 8", -0.6061855588948263, 0.6840316164760132, 0.00003], ["period 39", -0.74364230165788592, 0.13182651981259472, 4e-7]]) {
    test(`the interior glow doesn't depend on maxIter (${name} bulb)`, async ({ page }) => {
      const frames = [];
      for (const mi of [1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009]) {
        await page.evaluate(([r, i, s, n, g]) => {
          window["__vt"].fractal("Mandelbrot", g);
          Object.assign(mainState, { cx: r, cy: i, scale: s, maxIter: n, iterAutoLocked: true });
          setColorStyle({ style: "halo" }); requestRender();
        }, [re, im, scale, mi, await page.evaluate(inferno)]);
        await waitSettled(page);
        frames.push(await grabPixels(page, 120));
      }
      let lit = 0;
      for (let k = 0; k < frames[0].length; k += 4) if (frames[0][k] + frames[0][k + 1] + frames[0][k + 2] > 45) lit++;
      expect(lit / (frames[0].length / 4), "the view is lit (inside the bulb)").toBeGreaterThan(0.9);
      for (const f of frames.slice(1)) {
        let sum = 0, worst = 0;
        for (let k = 0; k < f.length; k += 4) { const d = Math.abs(f[k] - frames[0][k]) + Math.abs(f[k + 1] - frames[0][k + 1]) + Math.abs(f[k + 2] - frames[0][k + 2]); sum += d; worst = Math.max(worst, d / 3); }
        // (the unfixed shader differs by tens of levels on average here)
        expect(sum / (f.length / 4) / 3, "mean difference between maxIter 1000 and the next").toBeLessThan(0.5);
        expect(worst, "worst pixel").toBeLessThan(8);
      }
    });
  }

  // A deep minibrot's inside glows like the main set's bulbs, from a dim center to a bright rim, instead of one flat
  // color: the Mini Mandelbrot place, zoomed to well inside the minibrot.
  test("a minibrot's inside has a gradient, not one flat color", async ({ page }) => {
    await page.evaluate(`${place("Mini Mandelbrot")}; setColorStyle({ style: "halo" }); mainState.scale *= 0.1; requestRender();`);
    await waitSettled(page);
    const px = await grabPixels(page, 120);
    const levels = new Set(); let lo = 255, hi = 0;
    for (let k = 0; k < px.length; k += 4) { const l = 0.3 * px[k] + 0.59 * px[k + 1] + 0.11 * px[k + 2]; levels.add(Math.round(l / 4)); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    expect(hi - lo, "luminance range").toBeGreaterThan(25);
    expect(levels.size, "distinct brightness steps").toBeGreaterThan(12);
  });

  // On a Julia set D shrinks inside a basin instead of settling, so the glow comes from the iteration
  // where it fell below a threshold (see haloCross): the Rabbit's bulbs glow from dark centers.
  test("on a Julia set the basins glow too", async ({ page }) => {
    await page.evaluate((g) => { window["__vt"].fractal("Julia:Rabbit", g); setColorStyle({ style: "halo" }); }, await page.evaluate(inferno));
    await waitSettled(page);
    const px = await grabPixels(page, 120);
    let lit = 0; const lum = [];
    for (let i = 0; i < px.length; i += 4) { const l = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]; lum.push(l); if (px[i] > 120) lit++; }
    expect(lit / (px.length / 4), "bright orange basins cover a good part of the view").toBeGreaterThan(0.08);
    expect(Math.max(...lum) - Math.min(...lum)).toBeGreaterThan(100);
  });
});

test.describe("Paper cut", () => {
  const twilight = () => COLORMAPS.findIndex((c) => c.name === "Twilight");

  test("shares Relief's compiled program, on the same fractal types", async ({ page }) => {
    const r = await page.evaluate(() => {
      const out = {};
      for (const f of ["Mandelbrot", "Burn. Ship", "Tricorn", "Celtic", "Multibrot³", "Julia:Rabbit", "Phoenix", "Spider", "Newton z³", "Carpet"]) {
        window["__vt"].fractal(f); setColorStyle({ style: "paper" });
        const c = colorStyleFor(mainState);
        out[f] = `${c.glsl}/${c.variant}`;
      }
      return out;
    });
    expect(r).toEqual({ "Mandelbrot": "8/1", "Burn. Ship": "8/1", "Tricorn": "8/1", "Celtic": "8/1", "Multibrot³": "8/1",
      "Julia:Rabbit": "8/1", "Phoenix": "0/0", "Spider": "0/0", "Newton z³": "0/0", "Carpet": "0/0" });
  });

  for (const [name, fractal] of [["mandelbrot", "Mandelbrot"], ["ship", "Burn. Ship"], ["julia-rabbit", "Julia:Rabbit"]]) {
    test(`${fractal} opening view`, async ({ page }) => {
      await page.evaluate(([f, g]) => { window["__vt"].fractal(f, g); setColorStyle({ style: "paper" }); }, [fractal, await page.evaluate(twilight)]);
      await checkStyled(page, `style-paper-${name}`);
    });
  }

  test("Seahorse Valley (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Twilight")); updateLUT(); setColorStyle({ style: "paper" })`);
    await checkStyled(page, "style-paper-seahorse");
  });

  // Each layer is one flat color (Smooth changes a little every pixel): over the open space around
  // the Antenna Minibrot most horizontal neighbours are identical, and far more than in Smooth.
  test("draws flat layers, where Smooth shades continuously", async ({ page }) => {
    const view = `${place("Antenna Minibrot")}; setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Twilight")); updateLUT();`;
    const sameShare = (px) => {
      let same = 0, pairs = 0;
      for (let i = 0; i + 4 < px.length; i += 4) { pairs++; if (px[i] === px[i + 4] && px[i + 1] === px[i + 5] && px[i + 2] === px[i + 6]) same++; }
      return same / pairs;
    };
    await page.evaluate(`${view}; setColorStyle({ style: "smooth" })`);
    await waitSettled(page);
    const smooth = sameShare(await grabPixels(page));
    await page.evaluate(`${view}; setColorStyle({ style: "paper" })`);
    await waitSettled(page);
    const paper = sameShare(await grabPixels(page));
    expect(paper, `paper ${paper.toFixed(3)} vs smooth ${smooth.toFixed(3)}: neighbours share a color`).toBeGreaterThan(0.55);
    expect(paper).toBeGreaterThan(smooth + 0.1);
  });

  // The Mandelbrot set is symmetric about the real axis, so Smooth draws the upper half of the opening
  // view and the lower half alike, and any difference in Paper cut is the shadows. With the light at the
  // upper left a shadow falls where the higher layer lies up and to the left: below the set, not above
  // it, so the lower half is the darker. After a half turn the set's lower half is at the top of the
  // screen, and the lower half of the screen must still be the darker (the light stays upper left).
  test("the shadows fall to the lower right, and the light stays upper left as the view turns", async ({ page }) => {
    const halves = async (style, rotation) => {
      await page.evaluate(([s, r]) => {
        window["__vt"].fractal("Mandelbrot", COLORMAPS.findIndex((c) => c.name === "Twilight"));
        setColorStyle({ style: s }); mainState.rotation = r; requestRender();
      }, [style, rotation]);
      await waitSettled(page);
      const px = await grabPixels(page, 200);
      let top = 0, bottom = 0;
      for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) {
        const i = (y * 200 + x) * 4, l = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2];
        if (y < 100) top += l; else bottom += l;
      }
      return bottom / top;
    };
    const smooth = await halves("smooth", 0);
    const upright = await halves("paper", 0), turned = await halves("paper", Math.PI);
    expect(Math.abs(smooth - 1), `Smooth is symmetric top to bottom (${smooth.toFixed(4)})`).toBeLessThan(0.002);
    expect(upright, `lower half / upper half, paper ${upright.toFixed(4)}`).toBeLessThan(0.996);
    expect(turned, `and after a half turn, ${turned.toFixed(4)}`).toBeLessThan(0.996);
  });
});

test.describe("Bands", () => {
  test("Mandelbrot opening view", async ({ page }) => {
    await page.evaluate(() => { window["__vt"].fractal("Mandelbrot"); setColorStyle({ style: "bands" }); });
    await checkStyled(page, "style-bands-mandelbrot");
  });

  test("Seahorse Valley (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColorStyle({ style: "bands" })`);
    await checkStyled(page, "style-bands-seahorse");
  });

  test("bands 2.5 and shift 0.25 on Burning Ship", async ({ page }) => {
    await page.evaluate(() => { window["__vt"].fractal("Burn. Ship", 0); setColorStyle({ density: 2.5, offset: 0.25 }); });
    await checkStyled(page, "style-density-shift-ship");
  });
});

test.describe("Stripes", () => {
  const glacier = () => COLORMAPS.findIndex((c) => c.name === "Glacier");
  for (const [name, fractal] of [["mandelbrot", "Mandelbrot"], ["ship", "Burn. Ship"], ["tricorn", "Tricorn"], ["celtic", "Celtic"],
    ["multibrot", "Multibrot³"], ["julia-rabbit", "Julia:Rabbit"]]) {
    test(`${fractal} opening view`, async ({ page }) => {
      await page.evaluate(([f, g]) => { window["__vt"].fractal(f, g); setColorStyle({ style: "stripes" }); }, [fractal, await page.evaluate(glacier)]);
      await checkStyled(page, `style-stripes-${name}`);
    });
  }

  test("Seahorse Valley (deep, perturbation)", async ({ page }) => {
    await page.evaluate(`${place("Seahorse Valley")}; setColormapIndex(COLORMAPS.findIndex((c) => c.name === "Glacier")); updateLUT(); setColorStyle({ style: "stripes" })`);
    await checkStyled(page, "style-stripes-seahorse");
  });

  test("Phoenix draws Smooth", async ({ page }) => {
    await page.evaluate(() => { window["__vt"].fractal("Phoenix"); setColorStyle({ style: "stripes" }); });
    expect(await page.evaluate(() => colorStyleFor(mainState).glsl)).toBe(0);
  });
});

// Save and Share capture the canvas through captureShareBlob (plus a
// watermark pill, bottom right): the file must be the frame on screen.
test.describe("Save image", () => {
  for (const style of ["glow", "stripes", "point", "bands", "relief"]) {
    test(`the saved image of a ${style} view is the frame on screen`, async ({ page }) => {
      await page.evaluate((s) => { window["__vt"].fractal("Mandelbrot"); setColorStyle({ style: s, density: 1.5, offset: 0.1 }); }, style);
      await waitSettled(page);
      const r = await page.evaluate(async () => {
        const blob = await captureShareBlob();
        const img = await createImageBitmap(blob);
        const canvas = mainRenderer.canvas;
        const grab = (src, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(src, 0, 0); return g.getImageData(0, 0, w, h).data; };
        const a = grab(canvas, canvas.width, canvas.height), b = grab(img, img.width, img.height);
        if (img.width !== canvas.width || img.height !== canvas.height) return { size: [img.width, img.height, canvas.width, canvas.height] };
        let sum = 0, n = 0;
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            if (x > canvas.width * 0.55 && y > canvas.height * 0.85) continue; // the watermark pill
            const i = (y * canvas.width + x) * 4;
            sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
            n += 3;
          }
        }
        return { mean: sum / n };
      });
      expect(r.size, "saved image has the canvas's size").toBeUndefined();
      expect(r.mean).toBeLessThan(0.5);
    });
  }
});

test.describe("Orbit traps (Point and Cross)", () => {
  const plasma = () => COLORMAPS.findIndex((c) => c.name === "Plasma");
  for (const [name, fractal, style] of [["point-mandelbrot", "Mandelbrot", "point"], ["cross-mandelbrot", "Mandelbrot", "cross"],
    ["cross-ship", "Burn. Ship", "cross"], ["point-julia-rabbit", "Julia:Rabbit", "point"], ["cross-julia-rabbit", "Julia:Rabbit", "cross"]]) {
    test(`${style} on ${fractal}`, async ({ page }) => {
      await page.evaluate(([f, g, s]) => { window["__vt"].fractal(f, g); setColorStyle({ style: s }); }, [fractal, await page.evaluate(plasma), style]);
      await checkStyled(page, `style-trap-${name}`);
    });
  }

  // The traps' colormap range is set per view from a probe (trapRange in
  // createFractalRenderer), so they work at any depth: they're offered at all
  // zooms, and a deep view still has real contrast, where a fixed range
  // painted it one color (the contrast across a deep view fell to 0%).
  test("are offered at any depth", async ({ page }) => {
    const r = await page.evaluate(() => {
      window["__vt"].fractal("Mandelbrot");
      setColorStyle({ style: "point" });
      const at = (zoom) => { mainState.scale = mainState.baseScale / zoom; return colorStyleFor(mainState).glsl; };
      return { opening: at(1), x2000: at(2000), x1e9: at(1e9), x1e13: at(1e13), back: at(10), chosen: colorStyle.style };
    });
    expect(r).toEqual({ opening: 4, x2000: 4, x1e9: 4, x1e13: 4, back: 4, chosen: "point" });
  });

  const placeCall = (label) => `__vt.place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === ${JSON.stringify(label)}))`;
  for (const [place, style] of [["Seahorse Valley", "point"], ["Seahorse Valley", "cross"], ["Mini Mandelbrot", "point"], ["Mini Mandelbrot", "cross"]]) {
    test(`${style} at ${place} (deep) has real contrast, not one flat color`, async ({ page }) => {
      await page.evaluate(`${placeCall(place)}; setColorStyle({ style: ${JSON.stringify(style)} });`);
      await waitSettled(page);
      const r = await page.evaluate(() => {
        const c = document.getElementById("mainCanvas");
        const t = document.createElement("canvas"); t.width = 120; t.height = 120;
        const g = t.getContext("2d");
        g.drawImage(c, 0, 0, 120, 120);
        const d = g.getImageData(0, 0, 120, 120).data;
        const lum = [];
        for (let i = 0; i < d.length; i += 4) lum.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
        const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
        const sd = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length);
        return { sd, scale: mainState.scale, drawn: colorStyleFor(mainState).glsl };
      });
      expect(r.scale).toBeLessThan(1e-9);
      expect(r.drawn, "the trap style is drawn at depth").toBeGreaterThanOrEqual(4);
      // A flat frame has a standard deviation near 0; the auto-ranged traps measure 25-70.
      expect(r.sd, "the deep frame spans the colormap").toBeGreaterThan(15);
    });
  }

  // The probe's bytes: red and green hold ln(distance) over ln(1e-12) .. ln(1e2)
  // in 16 bits, blue the escaped flag; the range is the 2nd-98th percentile.
  test("the range decoded from a probe is the percentile of the escaped distances", async ({ page }) => {
    const r = await page.evaluate(() => {
      const enc = (d) => { const q = Math.round(((Math.log(d) + 27.6310211) / 32.2361913) * 65535); return [q >> 8, q & 255]; };
      const px = [];
      for (let i = 0; i < 100; i++) { const d = 0.001 + i * 0.0001; px.push(...enc(d), 255, 255); } // escaped: 0.001 .. 0.0109
      for (let i = 0; i < 40; i++) px.push(...enc(0.5), 0, 255);                                       // interior: far away
      const a = decodeTrapRange(Uint8Array.from(px));
      // Almost nothing escaped: every pixel counts.
      const few = [];
      for (let i = 0; i < 50; i++) few.push(...enc(0.2 + i * 0.001), i < 3 ? 255 : 0, 255);
      const b = decodeTrapRange(Uint8Array.from(few));
      // A flat view still gets a usable range, and garbage gives null.
      const flat = [];
      for (let i = 0; i < 30; i++) flat.push(...enc(0.25), 255, 255);
      return { a, b, flat: decodeTrapRange(Uint8Array.from(flat)), none: decodeTrapRange(new Uint8Array(0)) };
    });
    expect(r.a.lo).toBeGreaterThan(0.00099); expect(r.a.lo).toBeLessThan(0.0013);
    expect(r.a.hi).toBeGreaterThan(0.0105); expect(r.a.hi).toBeLessThan(0.0112);
    expect(r.b.hi, "mostly interior: the range covers every pixel").toBeGreaterThan(0.24);
    expect(r.flat.hi).toBeGreaterThan(r.flat.lo);
    expect(r.none).toBeNull();
  });

  // The fixed range stays while the probe's is as wide as it is (a shallow
  // view, whose far field would stretch it, keeps its contrast); as the
  // probe's narrows to half of it or less the colormap moves onto it.
  test("the range is the fixed one for a shallow view and the probe's for a deep one", async ({ page }) => {
    const r = await page.evaluate(() => {
      const enc = (d) => { const q = Math.round(((Math.log(d) + 27.6310211) / 32.2361913) * 65535); return [q >> 8, q & 255]; };
      const make = (f) => { const px = []; for (let i = 0; i < 100; i++) px.push(...enc(f(i)), 255, 255); return Uint8Array.from(px); };
      const fixed = { lo: 0, hi: 1 };
      return {
        shallow: trapRangeFor(make((i) => 0.02 + i * 0.03), fixed),   // 0.02 .. 3: the far field is wider than the fixed range
        mid: trapRangeFor(make((i) => 0.05 + i * 0.007), fixed),      // 0.05 .. 0.74: half way onto the probe's range
        deep: trapRangeFor(make((i) => 0.30 + i * 0.0001), fixed),    // a narrow band inside it
        far: trapRangeFor(make((i) => 2 + i * 0.01), fixed),          // everything beyond the fixed range: not clamped to nothing
        none: trapRangeFor(new Uint8Array(0), fixed),
      };
    });
    expect(r.shallow).toEqual({ lo: 0, hi: 1 });
    expect(r.mid.hi, "between the fixed and the probe's end").toBeGreaterThan(0.74); expect(r.mid.hi).toBeLessThan(1);
    expect(r.mid.lo).toBeGreaterThan(0); expect(r.mid.lo).toBeLessThan(0.1);
    expect(r.deep.hi).toBeLessThan(0.311); expect(r.deep.hi).toBeGreaterThan(0.309);
    expect(r.deep.lo).toBeGreaterThan(0.2999);
    expect(r.far.hi).toBeGreaterThan(r.far.lo);
    expect(r.none).toEqual({ lo: 0, hi: 1 });
  });

  test("Newton, Carpet and Phoenix never draw them", async ({ page }) => {
    const r = await page.evaluate(() => {
      const out = [];
      for (const f of ["Newton z³", "Carpet", "Phoenix", "Julia:Phoenix"]) { window["__vt"].fractal(f); setColorStyle({ style: "cross" }); out.push(colorStyleFor(mainState).glsl); }
      return out;
    });
    expect(r).toEqual([0, 0, 0, 0]);
  });
});
