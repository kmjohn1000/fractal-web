// The App Store product-page header (3840x1646): the app's Double Spiral in
// the Bands style and the Turbo palette, dimmed on the left under the title
// and the line "Discover a hidden world" (no fractal count, so it needn't
// change when a fractal is added).
//
//   node scripts/store-header.mjs <version>
//   node scripts/store-header.mjs search <version>
//
// The second form makes the 3:2 search-results asset (3840x2560, App Store
// Connect's creative asset shown in search instead of the screenshots): a
// phone as a window. The Double Spiral in the Bands style and the Turbo
// palette fills the phone's screen at full brightness, above the app's real
// toolbar, and the same render carries on past the bezel, dimmed, under the
// name and the line "Discover a hidden world". No fractal count, so it needn't
// change when a fractal is added.
//
// Renders the bare canvas from the web build in headless WebKit (the engine
// of the iOS app's WKWebView) at 1920x823 CSS px, dpr 2, then composes the
// text over it. Writes listing/<version>/product-page-header-3840x1646.png and
// listing/<version>/search-results-3840x2560.png, beside the version's
// listing-<version>.md (git-ignored), keeping an existing file of the same
// name as ...png.bak. Fails on a page error, the error banner or a lost WebGL
// context. Set SCRIPT_OUT_DIR=<folder> to use <folder>/listing/<version>/ instead
// (`npm run smoke:scripts`).
import { webkit } from "@playwright/test";
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PNG } from "pngjs";

const args = process.argv.slice(2);
const SEARCH = args[0] === "search";
const shotVersion = SEARCH ? args[1] : args[0];
if (!/^\d+\.\d+\.\d+$/.test(shotVersion || "")) {
  console.error("usage: node scripts/store-header.mjs <version>\n       node scripts/store-header.mjs search <version>");
  process.exit(2);
}

const root = new URL("..", import.meta.url).pathname;
// Both images go in the version's listing folder, beside listing-<version>.md.
const OUT_DIR = join(process.env.SCRIPT_OUT_DIR ? resolve(process.env.SCRIPT_OUT_DIR) : root, "listing", shotVersion);
const OUT = join(OUT_DIR, SEARCH ? "search-results-3840x2560.png" : "product-page-header-3840x1646.png");
const PORT = 8746;
const DRIVER = join(root, "tests/driver.js");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const W = 3840, H = SEARCH ? 2560 : 1646, DPR = 2;
// The search asset's view. shift moves the center left and down by that many
// half-heights, so the spiral's eye sits under the phone on the right.
// The header shows the same picture, with the eye in the bright right half.
const PLACE = { fractal: "Mandelbrot", label: "Double Spiral", colormap: "Turbo", style: "bands", shift: SEARCH ? [0.8, 0.140625] : [0.93, 0] };
// The search asset's phone, in output pixels: the screen (an iPhone 6.3"
// screen's shape), its left edge, and the bezel around it.
const PHONE = { screenH: 2260, screenW: Math.round(2260 * 1206 / 2622), left: 2430, bezel: 28 };
const SEARCH_ACCENT = "#ffd95e"; // Turbo's yellow, for the second line
// Text sizes in output pixels; the title and the subtitle left edge sit in
// the dark part of the fade, clear of the bright fractal on the right.
const TEXT = { left: 400, titlePx: 190, subtitlePx: 112 }; // the tagline was 52 px until 2026-12-01: too small to read at page size
const TAGLINE = "Discover a hidden world"; // both images carry it

// Page-context code is passed as strings: this file is linted as Node code.
async function waitSettled(page) {
  await page.waitForFunction("window.__vt.settled()", null, { timeout: 90_000, polling: 100 });
  // Two frames, so the last draw has reached the screen.
  await page.evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
}

async function startServer() {
  const server = spawn("node", [join(root, "tests/serve.mjs"), String(PORT)], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    if (await fetch(`http://127.0.0.1:${PORT}/index.html`).then((r) => r.ok, () => false)) return server;
    await sleep(100);
  }
  server.kill();
  throw new Error(`the static server didn't start on port ${PORT}`);
}

// Page code that flies to PLACE in its palette (and style and shift, when it names them).
function placeJs() {
  const { fractal, label, colormap, style, shift } = PLACE;
  return `(() => {
    const i = TELEPORT_DESTINATIONS.findIndex((d) => d.fractal === ${JSON.stringify(fractal)} && d.label === ${JSON.stringify(label)});
    if (i < 0) throw new Error("no place ${label}");
    __vt.place(i); // resets the colormap to the first one, so pick ours after
    const cm = COLORMAPS.findIndex((c) => c.name === ${JSON.stringify(colormap)});
    if (cm < 0) throw new Error("no colormap ${colormap}");
    setColormapIndex(cm);
    ${style ? `setColorStyle({ style: ${JSON.stringify(style)}, density: 1, offset: 0 });` : ""}
    ${shift ? `mainState.cx -= ${shift[0]} * mainState.scale; mainState.cy -= ${shift[1]} * mainState.scale;` : ""}
    updateLUT(); updateColorSwatches(); requestRender();
  })()`;
}

// A return visitor who closed the welcome card: no cold-open flight.
async function newAppContext(browser, viewport, deviceScaleFactor) {
  const context = await browser.newContext({ viewport, deviceScaleFactor, serviceWorkers: "block" });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("fractalAtlas.visited", "1");
      localStorage.setItem("fractalAtlas.welcomeDismissed", "1");
      localStorage.setItem("fractalAtlas.deepPasses", "16"); // the header gets every sharpening pass
    } catch { /* storage blocked */ }
  });
  return context;
}

// The app's toolbar as an iPhone 6.3" draws it (1206 px wide) with PLACE on
// screen, so its palette swatch matches the picture in the search asset's phone.
async function renderToolbar(browser) {
  const context = await newAppContext(browser, { width: 402, height: 874 }, 3);
  const page = await context.newPage();
  try {
    await page.goto(`http://127.0.0.1:${PORT}/index.html`);
    await page.addScriptTag({ path: DRIVER });
    await waitSettled(page);
    await page.evaluate(placeJs());
    await waitSettled(page);
    const png = await page.locator("#controls").screenshot({ animations: "disabled" });
    const { width, height } = PNG.sync.read(png);
    if (width !== 1206) throw new Error(`the toolbar is ${width} px wide, not 1206`);
    return { png, width, height };
  } finally {
    await context.close();
  }
}

// The bare canvas at W x H, plus the number of fractals the picker lists.
async function renderCanvas(browser) {
  const context = await newAppContext(browser, { width: W / DPR, height: 1100 }, DPR);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await page.goto(`http://127.0.0.1:${PORT}/index.html`);
    await page.addScriptTag({ path: DRIVER });
    await waitSettled(page);
    // The canvas is the viewport minus the toolbar: size the viewport so it is exactly W x H.
    const toolbarH = await page.evaluate("window.__vt.inspect().controls.h");
    await page.setViewportSize({ width: W / DPR, height: Math.round(H / DPR + toolbarH) });
    await waitSettled(page);
    await page.addStyleTag({ content: ".compass, #crosshair, #speedBubble, #infoCard, #hud, .welcome { visibility: hidden !important; }" });
    await page.evaluate(placeJs());
    await waitSettled(page);
    const png = await page.locator("#mainCanvas").screenshot({ animations: "disabled" });
    const count = await page.evaluate(
      `document.querySelectorAll("#fractalTypeRow button[data-name], #fractalTypeRow button[data-mode]").length`);
    const state = await page.evaluate("window.__vt.inspect()");
    const { width, height } = PNG.sync.read(png);
    const problems = [
      width !== W || height !== H ? `canvas is ${width}x${height}, not ${W}x${H}` : "",
      errors.length ? `page errors: ${errors.join("; ")}` : "",
      state.error ? `error banner: ${state.error}` : "",
      state.contextLost || state.contextLostEvents ? "WebGL context lost" : "",
    ].filter(Boolean);
    if (problems.length) throw new Error(problems.join("; "));
    return { png, count };
  } finally {
    await context.close();
  }
}

// The search-results asset's page: Apple asks it to show the firsthand
// experience, so the phone is a window on the picture. Inside the screen the
// render is at full brightness, with the app's toolbar below it; outside, the
// same render (the same pixels, so the picture runs on across the bezel) is
// dimmed and slightly blurred, darker on the left under the text. At
// search-result size the asset is about 580 px wide, so the text is large.
function searchHtml(canvasPng, toolbar) {
  const { screenH, screenW, left, bezel } = PHONE;
  const top = (H - screenH) / 2;
  const toolbarH = Math.round(toolbar.height * screenW / toolbar.width);
  const canvas = `data:image/png;base64,${canvasPng.toString("base64")}`;
  return `<!doctype html><html><head><style>
    html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#05060f;font-family:-apple-system,"SF Pro Display","Helvetica Neue",sans-serif;color:#fff}
    .full{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
    .bg{filter:blur(6px) brightness(.5) saturate(.9);transform:scale(1.01)}
    .shade{position:absolute;inset:0;background:radial-gradient(ellipse at 0% 0%,rgba(5,6,15,.92) 0%,rgba(5,6,15,.8) 28%,rgba(5,6,15,0) 52%),
      linear-gradient(90deg,rgba(5,6,15,.72) 0%,rgba(5,6,15,.45) 40%,rgba(5,6,15,0) 62%)}
    .phone{position:absolute;left:${left - bezel}px;top:${top - bezel}px;padding:${bezel}px;border-radius:184px;background:#0b0b10;
      box-shadow:0 80px 240px rgba(0,0,0,.75),0 0 0 4px #34343f,0 0 180px ${SEARCH_ACCENT}38}
    .screen{position:relative;width:${screenW}px;height:${screenH}px;border-radius:156px;overflow:hidden}
    .screen .in{position:absolute;left:${-left}px;top:${-top}px;width:${W}px;height:${H}px}
    .toolbar{position:absolute;left:0;bottom:0;width:${screenW}px;height:${toolbarH}px}
    .island{position:absolute;left:50%;top:32px;width:300px;height:88px;margin-left:-150px;border-radius:44px;background:#000}
    .text{position:absolute;left:260px;top:50%;transform:translateY(-50%);white-space:nowrap}
    .name{font-size:168px;font-weight:600;letter-spacing:-0.01em;margin:0 0 68px 12px;opacity:.92;text-shadow:0 8px 60px rgba(5,6,15,.7)}
    h1{margin:0;font-size:320px;font-weight:700;letter-spacing:-0.025em;line-height:1.06;text-shadow:0 8px 80px rgba(5,6,15,.7)}
    h1 span{color:${SEARCH_ACCENT}}
  </style></head><body><img class="full bg" src="${canvas}"><div class="shade"></div>
  <div class="text"><div class="name">Fractal Atlas</div><h1>${TAGLINE.replace(" hidden world", "<br><span>hidden world</span>")}</h1></div>
  <div class="phone"><div class="screen"><img class="in" src="${canvas}">
    <img class="toolbar" src="data:image/png;base64,${toolbar.png.toString("base64")}"><div class="island"></div></div></div></body></html>`;
}

async function compose(browser, canvasPng, toolbar) {
  const html = SEARCH ? searchHtml(canvasPng, toolbar) : `<!doctype html><html><head><style>
    html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#05060f}
    .bg{position:absolute;inset:0;width:${W}px;height:${H}px;object-fit:cover}
    .fade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,5,18,.94) 0%,rgba(4,5,18,.92) 34%,rgba(4,5,18,.6) 46%,rgba(4,5,18,0) 62%)}
    .text{position:absolute;left:${TEXT.left}px;top:50%;transform:translateY(-50%);font-family:-apple-system,"SF Pro Display","Helvetica Neue",sans-serif;color:#fff;white-space:nowrap}
    h1{margin:0;font-size:${TEXT.titlePx}px;font-weight:700;letter-spacing:-0.02em;line-height:1}
    p{display:inline-block;margin:44px 0 0 8px;font-size:${TEXT.subtitlePx}px;font-weight:600;color:${SEARCH_ACCENT};letter-spacing:-0.01em;line-height:1}
  </style></head><body><img class="bg" src="data:image/png;base64,${canvasPng.toString("base64")}"><div class="fade"></div>
  <div class="text"><h1>Fractal Atlas</h1><p>${TAGLINE}</p></div></body></html>`;
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  try {
    await page.setContent(html);
    await page.waitForFunction("[...document.images].every((i) => i.complete && i.naturalWidth > 0) && document.fonts.status === 'loaded'");
    // Decoded and painted: a large image can be complete a frame before WebKit draws it.
    await page.evaluate("Promise.all([...document.images].map((i) => i.decode()))");
    await page.evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
    await page.waitForTimeout(500);
    const shot = await page.screenshot();
    // Opaque RGB, like the 2026-10-10 header (Playwright's PNG carries an alpha channel).
    const png = PNG.sync.read(shot);
    const rgb = new PNG({ width: W, height: H, colorType: 2, inputHasAlpha: false });
    for (let i = 0, j = 0; i < png.data.length; i += 4, j += 4) {
      rgb.data[j] = png.data[i]; rgb.data[j + 1] = png.data[i + 1]; rgb.data[j + 2] = png.data[i + 2]; rgb.data[j + 3] = 255;
    }
    return PNG.sync.write(rgb, { colorType: 2, inputColorType: 6 });
  } finally {
    await page.close();
  }
}

const server = await startServer();
const browser = await webkit.launch();
try {
  const { png } = await renderCanvas(browser);
  const header = await compose(browser, png, SEARCH ? await renderToolbar(browser) : null);
  mkdirSync(OUT_DIR, { recursive: true });
  if (existsSync(OUT)) copyFileSync(OUT, `${OUT}.bak`);
  writeFileSync(OUT, header);
  console.log(`${OUT}: "${TAGLINE}"`);
} finally {
  await browser.close();
  server.kill();
}
