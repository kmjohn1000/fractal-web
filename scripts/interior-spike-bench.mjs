// SPIKE: skipping the black interior of escape-time fractals (TODO.md, "Skip the black interior, and periodicity
// checking"). For each test view, in one page opened with #interior=0 (a stencil buffer, nothing on), it times and
// compares the four modes the page can switch between with Diag.setInterior:
//   0 off, 1 step 1 (refinement passes skip the pixels whose 3x3 neighbourhood was black in sample 0),
//   2 step 2 (Brent periodicity check in the fast shader, when a probe finds interior), 3 both.
//
//   node scripts/interior-spike-bench.mjs [--size phone|desktop] [--only substring] [--runs 7] [--headed]
//                                         [--brenteps K] [--brentmin F] [--json out.json]
//
// Timing: the first pass alone, and the 16 passes of a full refinement, each ended by a 1-pixel readPixels (waits for
// the GPU), median of --runs after a warm-up, in ms. The picture compared is the 16-pass result of each mode against
// mode 0 (readPixels of the whole canvas): differing pixels (any channel), the largest channel difference, and how many
// pixels the mode made black that mode 0 left coloured. The GL renderer string of every row is printed.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const DRIVER = join(root, "tests/driver.js");
const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : d; };
const SIZE = opt("size", "phone");
const ONLY = opt("only", "");
const RUNS = Number(opt("runs", "7"));
const HEADED = args.includes("--headed");
const PORT = Number(process.env.PW_PORT || 8802);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const place = (label) => `__vt.place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === ${JSON.stringify(label)}), 0)`;
const open = (name) => `__vt.fractal(${JSON.stringify(name)}, 0)`;

export const VIEWS = [
  ["Mandelbrot whole", open("Mandelbrot")],
  ["Julia rabbit", open("Julia:Rabbit")],
  ["Burning Ship whole", open("Burn. Ship")],
  ["Tricorn whole", open("Tricorn")],
  ["Multibrot3 whole", open("Multibrot³")],
  ["Phoenix whole", open("Phoenix")],
  ["Airplane Minibrot 0.03", place("Airplane Minibrot")],
  ["Mini Mandelbrot 1.5e-12", place("Mini Mandelbrot")],
  ["Elephant Valley 1.2e-2", place("Elephant Valley")],
  ["Three-Way Branch 1e-2", place("Three-Way Branch")],
  ["Seahorse Valley 4e-10", place("Seahorse Valley")],
  ["Double Spiral 1e-8", place("Double Spiral")],
  ["Dual Mandelbrot (main pane)", `${open("Mandelbrot")}; enterDual()`],
];

const viewport = SIZE === "phone" ? { width: 393, height: 852 } : { width: 1280, height: 800 };
const dpr = SIZE === "phone" ? 3 : 1;
const hashExtra = [opt("brenteps") ? `brenteps=${opt("brenteps")}` : "", opt("brentmin") ? `brentmin=${opt("brentmin")}` : ""].filter(Boolean).join("&");

const server = spawn("node", [join(root, "tests/serve.mjs"), String(PORT)], { stdio: "ignore" });
for (let i = 0; i < 50; i++) {
  if (await fetch(`http://127.0.0.1:${PORT}/index.html`).then((r) => r.ok, () => false)) break;
  await sleep(100);
}
const browser = await chromium.launch({ channel: "chromium", headless: !HEADED });
const rows = [];
try {
  for (const [name, snippet] of VIEWS) {
    if (ONLY && !name.toLowerCase().includes(ONLY.toLowerCase())) continue;
    const context = await browser.newContext({ viewport, deviceScaleFactor: dpr, isMobile: SIZE === "phone", hasTouch: SIZE === "phone", serviceWorkers: "block" });
    await context.addInitScript(() => {
      try {
        localStorage.setItem("fractalAtlas.visited", "1");
        localStorage.setItem("fractalAtlas.welcomeDismissed", "1");
        localStorage.setItem("fractalAtlas.deepPasses", "16");
      } catch { /* storage blocked */ }
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    try {
      await page.goto(`http://127.0.0.1:${PORT}/index.html#interior=0${hashExtra ? `&${hashExtra}` : ""}`);
      await page.addScriptTag({ path: DRIVER });
      await page.addStyleTag({ content: "#speedBubble, .compass, #crosshair { visibility: hidden !important; }" });
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 120_000, polling: 100 });
      await page.evaluate(snippet);
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 180_000, polling: 100 });
      const res = await page.evaluate(`(() => {
        const r = mainRenderer, gl = r.canvas.getContext(r.webgl2 ? "webgl2" : "webgl");
        const w = r.canvas.width, h = r.canvas.height;
        const grab = () => { for (let k = 0; k < 16; k++) r.render(mainState, k); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
        const out = { path: lastMainDeepPath || "float32", ftype: mainState.ftype, scale: mainState.scale, maxIter: mainState.maxIter, modes: [] };
        let ref = null;
        for (const m of [0, 1, 2, 3, 4, 6]) {
          Diag.setInterior(m);
          const pic = grab();
          if (m === 0) ref = pic;
          let diff = 0, maxd = 0, falseBlack = 0, over8 = 0, black = 0;
          for (let i = 0; i < pic.length; i += 4) {
            let d = 0;
            for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(pic[i + c] - ref[i + c]));
            if (d > 0) diff++;
            if (d > 8) over8++;
            if (d > maxd) maxd = d;
            if (pic[i] + pic[i + 1] + pic[i + 2] === 0) { black++; if (ref[i] + ref[i + 1] + ref[i + 2] > 0) falseBlack++; }
          }
          const st = r.spikeStats;
          out.modes.push({ m, diff, maxd, over8, falseBlack, blackShare: black / (w * h), brentOn: st.brentOn, probeShare: st.blackShare, probeMs: st.probeMs });
        }
        // Timing: the modes interleaved within each round (the order rotated), so a drifting or shared GPU hits them alike.
        const px = new Uint8Array(4);
        const time = (n) => { const t0 = performance.now(); for (let k = 0; k < n; k++) r.render(mainState, k); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t0; };
        const MODES = [0, 1, 2, 3, 4, 6];
        const T = MODES.map(() => ({ first: [], rest: [], full: [] }));
        for (const m of MODES) { Diag.setInterior(m); time(16); } // warm-up
        for (let run = 0; run < ${RUNS}; run++) {
          for (let j = 0; j < MODES.length; j++) {
            const m = (run + j) % MODES.length;
            Diag.setInterior(MODES[m]);
            T[m].first.push(time(1));
            const t0 = performance.now();
            for (let k = 1; k < 16; k++) r.render(mainState, k); // passes 1 to 15 straight after pass 0 (the stencil mask is valid)
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
            T[m].rest.push(performance.now() - t0);
            T[m].full.push(time(16));
          }
        }
        const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
        T.forEach((t, m) => { out.modes[m].first = med(t.first); out.modes[m].rest = med(t.rest); out.modes[m].full = med(t.full); out.modes[m].firstMin = Math.min(...t.first); out.modes[m].fullMin = Math.min(...t.full);
          out.modes[m].fullMax = Math.max(...t.full); });
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        out.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "(masked)";
        out.canvas = w + "x" + h;
        Diag.setInterior(0);
        return out;
      })()`);
      if (errors.length) console.error(`${name}: page errors: ${errors.join("; ")}`);
      rows.push({ name, ...res });
      const base = res.modes[0];
      const f = (x) => x.toFixed(1).padStart(8);
      console.log(`${name.padEnd(30)} ${res.path.padEnd(13)} ${res.canvas}  black ${(base.blackShare * 100).toFixed(0).padStart(3)}%`);
      for (const m of res.modes) {
        console.log(`   mode ${m.m}  first ${f(m.first)} ms (x${(base.first / m.first).toFixed(2)})  passes 2-16 ${f(m.rest)} ms (x${(base.rest / m.rest).toFixed(2)})  16 passes ${f(m.full)} ms (x${(base.full / m.full).toFixed(2)}; min ${m.fullMin.toFixed(1)}, max ${m.fullMax.toFixed(1)})`
          + `  diff px ${String(m.diff).padStart(6)}  max ${String(m.maxd).padStart(3)}  >8: ${m.over8}  falseBlack ${m.falseBlack}`
          + (m.m & 2 ? `  brent ${m.brentOn ? "ON" : "off"} (probe black ${(m.probeShare * 100).toFixed(0)}%, ${m.probeMs.toFixed(1)} ms)` : ""));
      }
      console.log(`   GL: ${res.renderer}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
if (opt("json")) writeFileSync(opt("json"), JSON.stringify({ size: SIZE, viewport, dpr, rows }, null, 1));
