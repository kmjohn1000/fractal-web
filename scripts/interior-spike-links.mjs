// SPIKE: writes scripts/interior-spike-links.json, the share hash of every test view of interior-spike-bench.mjs
// (what interior_spike_server.py puts on the phone landing page). Run again after changing the views.
//
//   node scripts/interior-spike-links.mjs
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const DRIVER = join(root, "tests/driver.js");
const PORT = Number(process.env.PW_PORT || 8832);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const place = (label) => `__vt.place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === ${JSON.stringify(label)}), 0)`;
const open = (name) => `__vt.fractal(${JSON.stringify(name)}, 0)`;

// [title, setup, what to look at]
const VIEWS = [
  ["Mandelbrot, whole set", open("Mandelbrot"), "Interior-heavy, but the main cardioid is already skipped by the shipped shortcut: expect little gain."],
  ["Douady rabbit (Julia)", open("Julia:Rabbit"), "Fat interior with no shortcut: the best case for both steps."],
  ["Burning Ship, whole", open("Burn. Ship"), "Interior that no shortcut covers."],
  ["Tricorn, whole", open("Tricorn"), "Interior that no shortcut covers."],
  ["Multibrot 3, whole", open("Multibrot³"), "Interior that no shortcut covers."],
  ["Phoenix, whole", open("Phoenix"), "Two-term recurrence; interior, no shortcut."],
  ["Airplane Minibrot (0.03)", place("Airplane Minibrot"), "A minibrot filling much of the screen, plain float32."],
  ["Mini Mandelbrot (1.5e-12)", place("Mini Mandelbrot"), "Deep: perturbation path. Step 2 does nothing here, step 1 may."],
  ["Elephant Valley (1.2e-2)", place("Elephant Valley"), "Control: filaments, almost no interior. Step 2 should switch itself off."],
  ["Three-Way Branch (1e-2)", place("Three-Way Branch"), "Control: filaments, almost no interior."],
  ["Seahorse Valley (4e-10)", place("Seahorse Valley"), "Control, deep (perturbation): no interior."],
  ["Double Spiral (1e-8)", place("Double Spiral"), "Control, deep (perturbation): no interior."],
  ["Dual view, Mandelbrot", `${open("Mandelbrot")}; enterDual()`, "Both panes; the bench times the left (main) pane only."],
];

const server = spawn("node", [join(root, "tests/serve.mjs"), String(PORT)], { stdio: "ignore" });
for (let i = 0; i < 50; i++) {
  if (await fetch(`http://127.0.0.1:${PORT}/index.html`).then((r) => r.ok, () => false)) break;
  await sleep(100);
}
const browser = await chromium.launch({ channel: "chromium" });
const out = [];
try {
  for (const [title, setup, note] of VIEWS) {
    const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, serviceWorkers: "block" });
    await context.addInitScript(() => {
      try { localStorage.setItem("fractalAtlas.visited", "1"); localStorage.setItem("fractalAtlas.welcomeDismissed", "1"); } catch { /* blocked */ }
    });
    const page = await context.newPage();
    try {
      await page.goto(`http://127.0.0.1:${PORT}/index.html`);
      await page.addScriptTag({ path: DRIVER });
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 120_000, polling: 100 });
      await page.evaluate(setup);
      await page.waitForFunction("window.__vt.settled()", null, { timeout: 180_000, polling: 100 });
      const hash = await page.evaluate("buildShareHash()");
      out.push({ title, note, hash: hash.replace(/^#/, "") });
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
writeFileSync(join(root, "scripts/interior-spike-links.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`wrote ${out.length} links`);
