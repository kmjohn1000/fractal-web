// SPIKE follow-up: stricter mask rules for step 1 (shader form, #interior=4). Per view, in one page, against flag-off at
// 16 passes: differing pixels and largest channel difference, and (interleaved, median) the time of passes 2-16 and of all 16,
// for each combination of mask radius R (1 = 3x3, 2 = 5x5, 3 = 7x7) and samples N (the mask is built from the mean of the first
// N samples, so the skip starts at pass N + 1).
//
//   node scripts/interior-spike-mask-bench.mjs [--size phone|desktop] [--only substring] [--runs 15] [--combos 1x1,2x1,...]
//                                              [--img 2x2,3x1] [--imgdir dir] [--json out.json] [--notime]
// A diff image (differing pixels as red squares on a dimmed copy of the picture) is written per view and per --img combination.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { VIEWS_LIST as VIEWS } from "./interior-spike-views.mjs";

const root = new URL("..", import.meta.url).pathname;
const DRIVER = join(root, "tests/driver.js");
const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : d; };
const SIZE = opt("size", "phone");
const ONLY = opt("only", "");
const RUNS = Number(opt("runs", "15"));
const COMBOS = opt("combos", "1x1,2x1,3x1,1x2,2x2,1x3,2x3").split(",").map((s) => s.split("x").map(Number));
const IMG = opt("img", "").split(",").filter(Boolean);
const IMGDIR = opt("imgdir", "");
const TIME = !args.includes("--notime");
const PORT = Number(process.env.PW_PORT || 8833);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const viewport = SIZE === "phone" ? { width: 393, height: 852 } : { width: 1280, height: 800 };
const dpr = SIZE === "phone" ? 3 : 1;
if (IMGDIR) mkdirSync(IMGDIR, { recursive: true });

const server = spawn("node", [join(root, "tests/serve.mjs"), String(PORT)], { stdio: "ignore" });
for (let i = 0; i < 50; i++) {
  if (await fetch(`http://127.0.0.1:${PORT}/index.html`).then((r) => r.ok, () => false)) break;
  await sleep(100);
}
const browser = await chromium.launch({ channel: "chromium" });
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
    try {
      await page.goto(`http://127.0.0.1:${PORT}/index.html#interior=0`);
      await page.addScriptTag({ path: DRIVER });
      await page.addStyleTag({ content: "#speedBubble, .compass, #crosshair { visibility: hidden !important; }" });
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 120_000, polling: 100 });
      await page.evaluate(snippet);
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 180_000, polling: 100 });
      const res = await page.evaluate(`(async () => {
        const r = mainRenderer, gl = r.canvas.getContext(r.webgl2 ? "webgl2" : "webgl");
        const w = r.canvas.width, h = r.canvas.height;
        const COMBOS = ${JSON.stringify(COMBOS)}, IMG = ${JSON.stringify(IMG)};
        const set = (c) => { if (c) { Diag.setInterior(4); Diag.spikeTuning.maskR = c[0]; Diag.spikeTuning.maskN = c[1]; } else Diag.setInterior(0); };
        const grab = () => { for (let k = 0; k < 16; k++) r.render(mainState, k); const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
        set(null);
        const ref = grab();
        const out = { canvas: w + "x" + h, path: lastMainDeepPath || "float32", combos: [], images: {} };
        const refBlack = (() => { let b = 0; for (let i = 0; i < ref.length; i += 4) if (ref[i] + ref[i + 1] + ref[i + 2] === 0) b++; return b / (w * h); })();
        out.black = refBlack;
        for (const c of COMBOS) {
          set(c);
          const pic = grab();
          let diff = 0, maxd = 0;
          const bad = [];
          for (let i = 0; i < pic.length; i += 4) {
            let d = 0;
            for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(pic[i + k] - ref[i + k]));
            if (d > 0) { diff++; bad.push(i / 4); }
            if (d > maxd) maxd = d;
          }
          out.combos.push({ c, diff, maxd });
          if (IMG.includes(c.join("x")) && diff > 0) {
            const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
            const ctx = cv.getContext("2d"), im = ctx.createImageData(w, h);
            for (let i = 0; i < ref.length; i += 4) { im.data[i] = ref[i] * 0.35; im.data[i + 1] = ref[i + 1] * 0.35; im.data[i + 2] = ref[i + 2] * 0.35; im.data[i + 3] = 255; }
            ctx.putImageData(im, 0, 0);
            ctx.fillStyle = "#ff2020";
            for (const p of bad) ctx.fillRect((p % w) - 3, (h - 1 - Math.floor(p / w)) - 3, 7, 7); // readPixels is bottom-up
            out.images[c.join("x")] = cv.toDataURL("image/png");
          }
        }
        if (${TIME}) {
          const px = new Uint8Array(4);
          const time = (n) => { const t0 = performance.now(); for (let k = 0; k < n; k++) r.render(mainState, k); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t0; };
          const all = [null, ...COMBOS];
          const T = all.map(() => ({ rest: [], full: [] }));
          for (const c of all) { set(c); time(16); }
          for (let run = 0; run < ${RUNS}; run++) {
            for (let j = 0; j < all.length; j++) {
              const m = (run + j) % all.length;
              set(all[m]);
              time(1);
              const t0 = performance.now();
              for (let k = 1; k < 16; k++) r.render(mainState, k);
              gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
              T[m].rest.push(performance.now() - t0);
              T[m].full.push(time(16));
            }
          }
          const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
          out.off = { rest: med(T[0].rest), full: med(T[0].full) };
          out.combos.forEach((o, i) => { o.rest = med(T[i + 1].rest); o.full = med(T[i + 1].full); });
        }
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        out.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "(masked)";
        set(null);
        return out;
      })()`);
      if (errors.length) console.error(`${name}: page errors: ${errors.join("; ")}`);
      for (const [k, url] of Object.entries(res.images)) {
        const file = join(IMGDIR || ".", `${SIZE}-${name.replace(/[^A-Za-z0-9]+/g, "_")}-${k}.png`);
        writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
        console.log(`   image ${file}`);
      }
      delete res.images;
      rows.push({ name, ...res });
      console.log(`${name.padEnd(28)} ${res.path.padEnd(12)} ${res.canvas} black ${(res.black * 100).toFixed(0)}%${TIME ? `  off: rest ${res.off.rest.toFixed(1)} full ${res.off.full.toFixed(1)} ms` : ""}`);
      for (const o of res.combos) {
        console.log(`   ${2 * o.c[0] + 1}x${2 * o.c[0] + 1}, n=${o.c[1]}: diff ${String(o.diff).padStart(5)} max ${String(o.maxd).padStart(3)}`
          + (TIME ? `  rest x${(res.off.rest / o.rest).toFixed(2)}  full x${(res.off.full / o.full).toFixed(2)}` : ""));
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
if (opt("json")) writeFileSync(opt("json"), JSON.stringify({ size: SIZE, viewport, dpr, rows }, null, 1));
