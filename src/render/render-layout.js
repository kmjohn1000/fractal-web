// Rendering and layout: updateLUT, layoutCanvasArea, renderAll, progressive refinement, requestRender,
// and the crosshair. The info card is in hud.js (its number and text formatting in hud-format.js), the
// screen/complex conversions in view-math.js. Needs the state (state.js, state-colors.js), deepzoom.js and
// fractal-defs.js; calls into modes, interaction and the later scripts only inside function bodies.
// An ES module: every top-level declaration is exported (test-hooks.js and app.js rely on it) and
// the other converted files' names are imported, with the same ?v= query everywhere (npm run stamp).
import { COLORMAPS, buildLUTBytes } from "./colormaps.js?v=1.81.0";
import { Diag } from "../core/diag.js?v=1.81.0";
import { isCurveMode, isIfsMode } from "../fractals/fractal-defs.js?v=1.81.0";
import { SAMPLE_OFFSETS, SINE_L_PASSES, deepZoomEligible, gesturePreviewEligible, sineLDeepEligible, sineLHeavy } from "../core/deepzoom.js?v=1.81.0";
import { activePane, adaptLiveResolution, dragonState, dragonView, dualActive, els, fernState, fernView, hexaflakeState, hexaflakeView, isInteracting, juliaRenderer, juliaState, kochState, kochView, mainRenderer, mainState, mode, paneHistory, treeState, treeView, vectorColors } from "../core/state.js?v=1.81.0";
import { colormapIndex, vectorLite } from "../core/state-colors.js?v=1.81.0";
import { dragonNav, fernNav, hexaflakeNav, kochNav, treeNav, vectorFitHalfHeight } from "../ui/vector-interaction.js?v=1.81.0";
import { flash, prefersReducedMotion, updateCompasses } from "../ui/compass-ui.js?v=1.81.0";
import { cmGradient, labelColorButton } from "../ui/colormap-picker.js?v=1.81.0";
import { syncAccent } from "../ui/accent.js?v=1.81.0";
import { COLOR_LOOKS, colorSheetStyles, currentLookId } from "../ui/color-sheet.js?v=1.81.0";
import { scheduleCanvasA11y } from "../ui/canvas-a11y.js?v=1.81.0";
import { reviewNoteDeep } from "../ui/review-prompt.js?v=1.81.0";
import { updateDragonHud, updateFernHud, updateHexaflakeHud, updateHud, updateJuliaLabel, updateKochHud, updateTreeHud } from "../ui/hud.js?v=1.81.0";

// ---------------------------------------------------------------- rendering + layout

export function updateLUT() {
  const bytes = buildLUTBytes(COLORMAPS[colormapIndex].stops);
  mainRenderer.setLUT(bytes);
  juliaRenderer.setLUT(bytes);
  const cm = COLORMAPS[colormapIndex];
  els.colormapPill.style.background = cmGradient(cm.stops);
  syncAccent();
  labelColormapButton();
}

// The color button names the palette and the Look (or "Custom") too, so a screen reader hears what the screen is showing: the
// pill can't change without touching the fixed toolbar.
export function labelColormapButton() {
  const name = COLORMAPS[colormapIndex].name;
  if (!colorSheetStyles()) { labelColorButton(els.colormapBtn, "Choose palette", name); return; }
  const look = COLOR_LOOKS.find((l) => l.id === currentLookId());
  labelColorButton(els.colormapBtn, "Choose colors", `${look ? look.label : "Custom"}, ${name}`);
}

export function layoutCanvasArea() {
  const stacked = els.canvasArea.clientWidth < els.canvasArea.clientHeight;
  els.canvasArea.classList.toggle("stacked", dualActive && stacked);
  els.canvasArea.classList.toggle("row", dualActive && !stacked);
}

// The main pane's last render() result: "perturbation", "fixed point" or null.
export let lastMainDeepPath = null;
export let lastJuliaDeepPath = null;

// What the dot shapes' view draws from: its point count and color, and what to
// call as its points fill in; the chaos-game replay (teleport.js) starts from the same.
export function fernRenderOpts() {
  return {
    count: fernState.count,
    colorIndex: vectorColors[fernView.system],
    isActive: () => mode === fernView.system,
    onProgress: updateFernHud,
  };
}

export function renderAll() {
  updateBackButtons();
  if (mode === "fractal") {
    if (isInteracting) adaptLiveResolution();
    // (a Full Motion flight's deep frames are drawn live from the flight's references: renderer.js flightDeepLive)
    if (isInteracting && gesturePreviewEligible(mainRenderer, mainState) && !mainRenderer.flightDeepLive(mainState)) {
      mainRenderer.renderPreview(mainState);
    } else {
      lastMainDeepPath = mainRenderer.render(mainState);
    }

    // The dual-mode Julia pane can be deep-zoomed too (perturbation covers
    // Julia mode), so it gets the same preview while interacting.
    if (dualActive && juliaState) {
      // The Julia pane's c is always the main pane's center, synced here so
      // every way the main view moves (drag, pinch, wheel, keys, Back,
      // teleport, tap-to-glide, share links) carries the Julia set with it.
      // A deep-zoomed Julia pane keeps its last-frame preview while c moves
      // -- a live float32 frame at that depth would be unrelated content --
      // and re-renders for the new c when the gesture settles.
      juliaState.juliaC = [mainState.cx, mainState.cy];
      if (isInteracting && deepZoomEligible(juliaRenderer, juliaState)) {
        juliaRenderer.renderPreview(juliaState);
      } else {
        lastJuliaDeepPath = juliaRenderer.render(juliaState);
      }
      positionCrosshair();
    }
    updateHud(lastMainDeepPath);
    reviewNoteDeep(mainState.scale); // the app: a deep view left alone may earn a rating prompt
    scheduleRefinement();
  } else if (mode === "koch") {
    kochView.render({ depth: kochState.depth, fill: kochState.fill, colorIndex: vectorColors.koch, fitHalfHeight: vectorFitHalfHeight("koch"), lite: vectorLite });
    updateKochHud();
    // A new generation growing in needs a frame after this one.
    if (kochView.growing) requestRender();
  } else if (mode === "tree") {
    treeView.render({ depth: treeState.depth, colorIndex: vectorColors.tree, fitHalfHeight: vectorFitHalfHeight("tree"), lite: vectorLite });
    updateTreeHud();
  } else if (mode === "hexaflake") {
    hexaflakeView.render({ depth: hexaflakeState.depth, colorIndex: vectorColors.hexaflake, fitHalfHeight: vectorFitHalfHeight("hexaflake"), lite: vectorLite });
    updateHexaflakeHud();
  } else if (isCurveMode(mode)) {
    dragonView.render({
      depth: dragonState.depth, colorIndex: vectorColors[dragonView.curve], lite: vectorLite,
      fitHalfHeight: vectorFitHalfHeight(dragonView.curve), animate: !prefersReducedMotion(),
    });
    updateDragonHud();
    // The Penrose tiling's level change is a cross-fade that needs a frame after this one.
    if (dragonView.animating) requestRender();
  } else {
    fernView.render(fernRenderOpts());
    updateFernHud();
  }
  updateCompasses();
  updateJuliaLabel();
  scheduleCanvasA11y(); // a timer restart, the labels are written once the view has been still for a moment
}

// Progressive supersampling: after renderAll draws sample 0, add the rest of
// SAMPLE_OFFSETS one per animation frame. Any later renderAll (every gesture
// frame, colormap change, etc.) bumps refineGeneration, which abandons the
// in-flight chain -- the canvas it was blending into was just overwritten
// by a fresh sample 0 for the new view. Skipped while interacting so
// gestures stay at full frame rate; the settle timer's requestRender then
// starts a fresh chain once the view stops moving.
export let refineGeneration = 0;
// False from the moment a render starts a refinement chain until that chain
// draws its last sample; share capture waits on it (captureShareBlob).
export let refineDone = true;
export let refineNext = 1; // the next sample this chain draws
export let refineTarget = SAMPLE_OFFSETS.length; // how many samples it draws in all
// Deep-zoom passes (perturbation and the exact paths) take 40-230 ms each on a
// phone, so the 16 of a full refinement take seconds. Those views stop after
// DEEP_PASSES: on an iPhone 15, 8 of 16 looked the same as 16 at Seahorse
// Valley, Mini Mandelbrot and a deep Newton view, 4 was slightly grainier
// (2026-10-22; TODO.md). Views drawn in plain float32 are cheap and always get
// all 16, and Save and Share finish the rest (finishRefinement). The Sine L-plane's
// heavy views (sineLHeavy: plain float32, but 12 to 80 ms a pass) stop at SINE_L_PASSES
// = 12: its deep views are mostly speckle, which the passes average, and 8 was visibly
// grainier there (2026-11-10 crops). Diag.passesOverride
// ("#passes=16" for full quality, "#passes=6" to try fewer) replaces it for tests
// and tuning.
export const DEEP_PASSES = 8;
export function refinePassCount() {
  const deep = lastMainDeepPath || (dualActive && lastJuliaDeepPath);
  const n = Diag.passesOverride ?? DEEP_PASSES;
  // The L-plane's deep path is as speckled as its heavy float32 views, so it keeps their 12 (8 was grainier there).
  if (deep && mode === "fractal" && sineLDeepEligible(mainState)) return Math.min(SAMPLE_OFFSETS.length, Diag.passesOverride ?? SINE_L_PASSES);
  if (deep) return Math.min(SAMPLE_OFFSETS.length, n);
  if (mode === "fractal" && sineLHeavy(mainState)) return Math.min(SAMPLE_OFFSETS.length, Diag.passesOverride ?? SINE_L_PASSES);
  return SAMPLE_OFFSETS.length;
}
export function refineStep(gen) {
  if (gen !== refineGeneration || mode !== "fractal" || isInteracting) return;
  mainRenderer.render(mainState, refineNext);
  if (dualActive && juliaState) juliaRenderer.render(juliaState, refineNext);
  if (++refineNext < refineTarget) requestAnimationFrame(() => refineStep(gen));
  else refineDone = true;
}
export function scheduleRefinement() {
  const gen = ++refineGeneration;
  refineDone = false;
  refineNext = 1;
  refineTarget = refinePassCount();
  if (isInteracting) return;
  requestAnimationFrame(() => refineStep(gen));
}
// A saved or shared image gets all 16 samples even where the screen stopped
// short: draw the rest now (a no-op for any view that already has them).
export function finishRefinement() {
  if (refineTarget >= SAMPLE_OFFSETS.length || mode !== "fractal" || isInteracting) return;
  refineTarget = SAMPLE_OFFSETS.length;
  if (refineDone) {
    refineDone = false;
    const gen = refineGeneration;
    requestAnimationFrame(() => refineStep(gen));
  }
}

export let renderPending = false;
// Back is dimmed while there's nothing to go back to. Every history push,
// pop or clear is followed by a render (gestures, Back, Reset, fractal and
// mode switches), so renderAll refreshes it instead of each of those sites.
// The vector navs are declared further down; renderAll first runs after
// they exist.
export function updateBackButtons() {
  const nav = mode === "koch" ? kochNav : mode === "tree" ? treeNav : mode === "hexaflake" ? hexaflakeNav
    : isCurveMode(mode) ? dragonNav : isIfsMode(mode) ? fernNav : null;
  const canGoBack = nav ? nav.canGoBack() : paneHistory(activePane).length > 0;
  const btn = nav ? els[`${isCurveMode(mode) ? "dragon" : isIfsMode(mode) ? "fern" : mode}BackBtn`] : els.backBtn;
  if (btn.disabled === canGoBack) btn.disabled = !canGoBack;
}

export function requestRender() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(() => { renderPending = false; renderAll(); });
}

// Dual view's crosshair marks the main pane's center -- the Julia pane's c.
// Like the rotation compass, it shows while the main view moves (and once
// when dual view opens) and fades once it's still.
export const crosshairFlash = { hideTimer: null, lastView: null };
export function positionCrosshair() {
  if (!dualActive) { els.crosshair.classList.add("hidden"); return; }
  const rect = els.mainCanvas.getBoundingClientRect();
  els.crosshair.classList.remove("hidden");
  els.crosshair.style.left = `${rect.left + rect.width / 2}px`;
  els.crosshair.style.top = `${rect.top + rect.height / 2}px`;
  const v = crosshairFlash.lastView;
  const s = mainState;
  if (!v || v.cx !== s.cx || v.cy !== s.cy || v.scale !== s.scale || v.rotation !== s.rotation) {
    crosshairFlash.lastView = { cx: s.cx, cy: s.cy, scale: s.scale, rotation: s.rotation };
    flash(els.crosshair, crosshairFlash);
  }
}

// SPIKE (interior skipping; Diag.interior, hash "#interior=N"): a timing helper for the Mac script and for the
// on-screen bench button below. Draws the first pass alone and then the 16 passes of a full refinement, each followed
// by a 1-pixel readback (which waits for the GPU), `runs` times, and reports the medians in ms.
export function interiorBench(runs = 7) {
  const r = mainRenderer;
  const gl = r.canvas.getContext(r.webgl2 ? "webgl2" : "webgl");
  const px = new Uint8Array(4);
  const time = (n) => {
    const t0 = performance.now();
    for (let k = 0; k < n; k++) r.render(mainState, k);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return performance.now() - t0;
  };
  const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  time(16); // warm-up (compiles, and the probe's first answer)
  const first = [], rest = [], full = [];
  for (let i = 0; i < runs; i++) {
    first.push(time(1));
    const t0 = performance.now(); // passes 2 to 16 straight after pass 1 (so the mask of pass 1 is the one in use)
    for (let k = 1; k < 16; k++) r.render(mainState, k);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    rest.push(performance.now() - t0);
    full.push(time(16));
  }
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  return { interior: Diag.interior, first: median(first), rest: median(rest), full: median(full), runs, canvas: `${r.canvas.width}x${r.canvas.height}`,
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "(masked)", ...r.spikeStats };
}

// The on-screen bench for a phone, only when the page was opened with #interior=N.
if (Diag.interior !== null) {
  window.addEventListener("load", () => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:6px;right:6px;bottom:calc(env(safe-area-inset-bottom) + 70px);z-index:100000;font:12px/1.4 ui-monospace,Menlo,monospace;color:#cfc;pointer-events:none";
    const out = document.createElement("pre");
    out.style.cssText = "margin:4px 0 0;white-space:pre-wrap;background:rgba(0,0,0,.8);padding:6px;border-radius:6px";
    out.textContent = `interior=${Diag.interior}  (tap bench)`;
    const btn = document.createElement("button");
    btn.textContent = `bench interior=${Diag.interior}`;
    const rule = `rule ${2 * Diag.spikeTuning.maskR + 1}x${2 * Diag.spikeTuning.maskR + 1}, ${Diag.spikeTuning.maskN} sample(s)`;
    out.textContent = `interior=${Diag.interior}  ${rule}  (tap bench)`;
    btn.style.cssText = "pointer-events:auto;font:600 16px system-ui;padding:10px 16px;border-radius:10px;border:0;background:#fc3;color:#000";
    btn.addEventListener("click", () => {
      out.textContent = "running...";
      setTimeout(() => {
        const b = interiorBench(7);
        out.textContent = `interior=${b.interior}  ${rule}  ${b.canvas}\nfirst pass ${b.first.toFixed(1)} ms\npasses 2-16 ${b.rest.toFixed(1)} ms\nall 16 ${b.full.toFixed(1)} ms\n`
          + `black share ${(b.blackShare * 100).toFixed(1)}%  brent ${b.brentOn ? "on" : "off"}  probe ${b.probeMs.toFixed(1)} ms\n${b.renderer}`;
        requestRender();
      }, 50);
    });
    box.append(btn, out);
    document.body.append(box);
  });
}


