// SPIKE: opens the landing page of interior_spike_server.py (already running on port 8811) and every link on it in
// headless Chromium at the phone's size, checking that the page loads without errors, that Diag.interior equals the
// link's flag, that the bench button is there, and that tapping it prints a result. Prints one line per link.
//
//   python3 interior_spike_server.py &       then       node scripts/interior-spike-check-links.mjs [http://127.0.0.1:8811]
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:8811";
const res = await fetch(`${base}/`);
const landing = await res.text();
console.log(`landing: HTTP ${res.status}, ${landing.length} bytes`);
const links = [...landing.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
console.log(`${links.length} links`);
const browser = await chromium.launch({ channel: "chromium" });
let bad = 0;
try {
  for (const href of links) {
    const flag = Number(/interior=(\d)/.exec(href)[1]);
    const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, serviceWorkers: "block" });
    await context.addInitScript(() => {
      try { localStorage.setItem("fractalAtlas.visited", "1"); localStorage.setItem("fractalAtlas.welcomeDismissed", "1"); } catch { /* blocked */ }
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    try {
      const r = await page.goto(`${base}${href}`);
      await page.waitForFunction("typeof refineDone !== 'undefined' && refineDone && !renderPending", null, { timeout: 120_000, polling: 200 });
      const got = await page.evaluate("Diag.interior");
      await page.getByRole("button", { name: /^bench interior=/ }).click();
      await page.waitForFunction("/all 16/.test(document.body.innerText)", null, { timeout: 120_000, polling: 200 });
      const text = await page.evaluate("[...document.querySelectorAll('pre')].map((p) => p.textContent).find((t) => /all 16/.test(t))");
      const ok = r.status() === 200 && got === flag && !errors.length;
      if (!ok) bad++;
      console.log(`${ok ? "ok  " : "FAIL"} ${href.slice(0, 40)}... flag ${flag} -> Diag.interior ${got}; ${text.replace(/\n/g, " | ").slice(0, 110)}${errors.length ? ` ERRORS ${errors.join("; ")}` : ""}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log(bad ? `${bad} FAILED` : "all links fine");
process.exit(bad ? 1 : 0);
