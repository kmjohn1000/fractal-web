// The info card (#hud): drawing it (setHud, fitting its description), what it says for the WebGL fractals
// (updateHud) and for each pattern mode (update…Hud), the Julia pane's label and the pattern titles.
// The number and text formatting is in hud-format.js. Split from render-layout.js (a pure move apart from
// updateHud taking the main pane's last deep-zoom path as an argument), which calls the updaters after each
// frame; this file imports nothing from render-layout.js.
// An ES module: every top-level declaration is exported (test-hooks.js and the importing files rely on it).
import { COLORMAPS } from "../render/colormaps.js?v=1.81.1";
import { Platform } from "../core/platform.js?v=1.81.1";
import { FRACTAL_CONFIGS, FTYPE, fractalLabel } from "../core/configs.js?v=1.81.1";
import { EXTRA_MODES, SHAPE_INFO } from "../fractals/fractal-defs.js?v=1.81.1";
import { apolloFrame } from "../fractals/apollonian.js?v=1.81.1";
import { digitFractalDepth, isDigitFractal } from "../fractals/digit-fractals.js?v=1.81.1";
import { DEEP_ZOOM_THRESHOLD, atZoomLimit, deepZoomEligible, isSineType, newtonDeepEligible, perturbationEligibleType, phoenixDeepEligible, sineLDeepEligible } from "../core/deepzoom.js?v=1.81.1";
import { TELEPORT_DESTINATIONS } from "../fractals/places.js?v=1.81.1";
import { COLOR_STYLES, ESCAPE_TIME_TYPES, colorStyle, styleDrawn } from "../render/color-styles.js?v=1.81.1";
import { currentName, dragonState, dragonView, dualActive, els, fernState, fernView, hexaflakeState, hexaflakeView, isInteracting, kochState, kochView, mainRenderer, mainState, mode, shownGeometry, toolbarGrow, treeState, treeView } from "../core/state.js?v=1.81.1";
import { colormapIndex } from "../core/state-colors.js?v=1.81.1";
import { dualPresetName, powerText } from "./modes.js?v=1.81.1";
import { teleportLandingIndex } from "./teleport.js?v=1.81.1";
import { hudVisible } from "./compass-ui.js?v=1.81.1";
import { COLOR_LOOKS, bandsText, lookPalette, shiftText } from "./color-sheet.js?v=1.81.1";
import { apolloCurvatureText, capitalize, formatHudCoords, rotationHudText, scaleBar, unitsPerCssPx, zoomPhrase } from "./hud-format.js?v=1.81.1";
import { normalizeAngle } from "../core/view-math.js?v=1.81.1";
import { runHudParts, updateRunRing } from "../fractals/chaos-run.js?v=1.81.1";
import { cornerAbout, currentCornerRule } from "../fractals/corner-rules.js?v=1.81.1";

// Info overlay (see #hud in index.html): the title (a place name, or the
// fractal or pattern), a plain-language line (how deep, rotation), a scale
// bar for the pane's height in world units (unitsPerPx), and for the WebGL
// fractals the center point and a quieter technical readout. A pattern shape
// also passes `about` ({ lines: [two short lines], credit } from SHAPE_INFO):
// a short description between the title and the plain line, and a quiet
// credit line when it has one. Left out, that block stays hidden.
// Runs every render frame, so it does nothing while the overlay is hidden
// (showing it re-renders, see applyHudVisibility) or when nothing changed.
export let lastHudKey = "";
export function setHud(name, plainParts, { unitsPerPx = 0, center = "", tech = "", about = null, learn = null } = {}) {
  if (!hudVisible) return;
  const parts = plainParts.filter(Boolean);
  const bar = unitsPerPx > 0 && Number.isFinite(unitsPerPx) ? scaleBar(unitsPerPx) : null;
  const key = [name, about && about.lines.join("\n"), about && about.credit, ...parts, bar && bar.px.toFixed(1), bar && bar.label, center, tech, learn && learn.url].join("\n");
  if (key === lastHudKey) return;
  lastHudKey = key;
  els.hudName.textContent = name;
  setLearnRow(learn);
  els.hudAbout.classList.toggle("hidden", !about);
  // The Places sheet lists the zoom fractals' places; the pattern shapes (the ones with an `about`) have none.
  els.hudPlaces.classList.toggle("hidden", !!about);
  if (about) {
    els.hudAboutLines.forEach((p, i) => { p.textContent = about.lines[i] || ""; });
    els.hudCredit.textContent = about.credit || "";
    els.hudCredit.classList.toggle("hidden", !about.credit);
  }
  els.hudPlain.replaceChildren(...parts.map((t) => {
    const span = document.createElement("span");
    span.textContent = t;
    return span;
  }));
  els.hudScale.classList.toggle("hidden", !bar);
  if (bar) {
    els.hudBar.style.width = `${bar.px.toFixed(1)}px`;
    els.hudScaleText.textContent = bar.label;
  }
  els.hudCenter.textContent = center;
  els.hudCenter.classList.toggle("hidden", !center);
  // Each item is kept whole (nowrap) so a narrow card breaks between "maxIter: 300" and "precision: float32", never inside one
  // ("precision:" alone on a line); the spaces between them stay text, so the card reads as it always did.
  els.hudStats.replaceChildren(...tech.split(/( {2,})/).filter(Boolean).map((piece) => {
    if (/^ +$/.test(piece)) return document.createTextNode(piece);
    const item = document.createElement("span");
    item.className = "hudStat";
    item.textContent = piece;
    return item;
  }));
  els.hudStats.classList.toggle("hidden", !tech);
  fitHudAbout(); // last: it measures the card as it now is
  fitHudBottom();
}

// At the largest text sizes the whole card can be taller than the canvas area, which would push the Learn more
// row (its last row) out of sight under the toolbar. The technical readout goes first, then the center point,
// whichever first leaves the card inside the canvas area (CSS: #hud[data-fit], index.html). Normal sizes keep
// both; a pattern shape's card was already shortened above, so this changes nothing for it.
export const HUD_FIT_LEVELS = ["", "stats", "center"];
export function fitHudBottom() {
  const limit = els.canvasArea.clientHeight;
  for (const level of HUD_FIT_LEVELS) {
    if (level) els.hud.dataset.fit = level; else delete els.hud.dataset.fit;
    if (els.hud.offsetTop + els.hud.offsetHeight <= limit) break;
  }
}

// The "Learn more" row at the bottom of the card: { name, url } from the fractal's or shape's `wiki` field
// (configs.js, fractal-defs.js), or null where it has no article, which hides the row. The link itself opens
// through Platform.openLink (a new tab on the web, an in-app Safari view in the app), which refuses any address
// that is not https://en.wikipedia.org/.
export const learnMore = (name, url) => (url ? { name, url } : null);
export function setLearnRow(learn) {
  els.hudLearn.classList.toggle("hidden", !learn);
  if (learn) {
    // The row shows only "Learn more" (user, 2026-11-21: the long sentence was too long); the spoken name keeps
    // the subject and the source, and contains the visible words, so Voice Control's "tap Learn more" works.
    els.hudLearnText.textContent = "Learn more";
    els.hudLearn.setAttribute("aria-label", `Learn more about ${learn.name} on Wikipedia`);
    els.hudLearn.dataset.url = learn.url;
    els.hud.dataset.learn = "";
  } else {
    els.hudLearn.removeAttribute("aria-label");
    delete els.hudLearn.dataset.url;
    delete els.hud.dataset.learn;
  }
}
els.hudLearn.setAttribute("aria-description", Platform.openLinkHint);
els.hudLearn.addEventListener("click", () => {
  const url = els.hudLearn.dataset.url;
  if (url) Platform.openLink(url).catch(() => {});
});

// A pattern's description must not cover the shape: the card may reach down
// to the middle of the canvas area (where the shape sits) and no further. It
// tries the full description (two lines and the credit), then the first line
// alone, then none, whichever first leaves the card above that line (CSS:
// #hud[data-about], index.html). So a landscape phone, where the base card
// already reaches the middle, and very large text show the card as it was
// before descriptions. Measured only when the card's content changes or the
// canvas area is resized (refitHud), never per frame.
export const HUD_ABOUT_LEVELS = ["full", "first", "none"];
export function fitHudAbout() {
  if (els.hudAbout.classList.contains("hidden")) { delete els.hud.dataset.about; return; }
  const limit = els.canvasArea.clientHeight / 2;
  let level = "";
  for (level of HUD_ABOUT_LEVELS) {
    els.hud.dataset.about = level;
    if (els.hud.offsetTop + els.hud.offsetHeight <= limit) break;
  }
}
// The next setHud re-renders the card and re-fits it (called when the canvas area changes size).
export function refitHud() {
  lastHudKey = "";
}

// Dual view: a small label on the Julia pane, shown with the info card.
export function updateJuliaLabel() {
  const show = hudVisible && mode === "fractal" && dualActive;
  els.juliaLabel.classList.toggle("hidden", !show);
  if (!show) return;
  const preset = dualPresetName();
  const text = preset ? `${FRACTAL_CONFIGS[preset].label}: Julia set of the center point` : "Julia set of the center point";
  if (els.juliaLabel.textContent !== text) els.juliaLabel.textContent = text;
  els.juliaLabel.style.top = `${els.juliaCanvas.offsetTop + 10}px`;
  els.juliaLabel.style.left = `${els.juliaCanvas.offsetLeft + 10}px`;
}

// The Surprise-me / Places destination's name while the main view is still the one the flight landed on
// (any move, zoom or turn away from it ends the match; mod 2pi, so a landing at PI still matches a rotation
// stored as -PI), else "". Shared by the info card and the canvas's screen-reader label (canvas-a11y.js).
// While the picture has grown into a faded toolbar's space (controls-fade.js), the view is compared as if the
// toolbar were showing; converting back costs a few ulps, so that case matches within 1e-9 of the scale.
export function landedPlaceName() {
  const s = shownGeometry(mainState);
  const d = TELEPORT_DESTINATIONS[teleportLandingIndex];
  if (!d || d.fractal !== currentName) return "";
  const sameTurn = d.rotation === undefined || Math.abs(normalizeAngle((s.rotation || 0) - d.rotation)) < 1e-12;
  const tol = toolbarGrow ? 1e-9 * s.scale : 0;
  const same = Math.abs(Number(d.re) - s.cx) <= tol && Math.abs(Number(d.im) - s.cy) <= tol && Math.abs(d.scale - s.scale) <= tol;
  return same && sameTurn ? d.label : "";
}

// deepPath: the main pane's last render() result ("perturbation", "fixed point" or null), which
// render-layout.js remembers (lastMainDeepPath).
export function updateHud(deepPath) {
  const s = mainState;
  const eligibleType = perturbationEligibleType(s);
  // Carpet/Gasket ignore the iter slider entirely (zoom-derived depth in
  // the shader) — showing "maxIter: 300" would misleadingly imply it still
  // does something, the same mismatch that caused the coloring bug.
  const usesFixedDepth = isDigitFractal(s.ftype);
  const c = mainRenderer.canvas;
  const apollo = s.ftype === FTYPE.APOLLONIAN ? apolloFrame(s.cx, s.cy, s.scale, c.width / c.height) : null;
  let precision = "float32";
  if (apollo) {
    if (apollo.steps > 0) precision = "composed inversions (deep zoom)";
  } else if (usesFixedDepth) {
    if (s.scale < DEEP_ZOOM_THRESHOLD) precision = "cell rebasing (deep zoom)";
  } else if (s.ftype === FTYPE.NOVA || s.ftype === FTYPE.SPIDER || s.ftype === FTYPE.MAGNET || (isSineType(s.ftype) && !sineLDeepEligible(s))) {
    // Float32 only; limitScale holds the zoom where it stops being sharp. (The Sine L-plane below its float32 floor
    // is drawn from a float64 reference orbit, so it falls through to the deep-zoom lines below.)
    precision = atZoomLimit(s) ? "float32 (zoom limit: no deeper without losing detail)" : "float32";
  } else if (isInteracting && deepZoomEligible(mainRenderer, s)) {
    precision = "preview (renders at deep zoom once you stop)";
  } else if (deepPath) {
    precision = `${deepPath} (deep zoom)`;
  } else if (s.scale < DEEP_ZOOM_THRESHOLD) {
    // Newton near 0 and Phoenix above 1e-4 are float32 by design (see
    // newtonDeepEligible, PHOENIX_DEEP_THRESHOLD); past that, say why the
    // fixed-point path isn't drawing.
    const fixedReason = mainRenderer.webgl2
      ? "float32 (deep zoom unavailable: failed its self-test on this device)"
      : "float32 (deep zoom unavailable: needs WebGL2)";
    if (s.ftype === FTYPE.NEWTON) {
      if (newtonDeepEligible(s)) precision = fixedReason;
    } else if (s.ftype === FTYPE.PHOENIX) {
      if (phoenixDeepEligible(s)) precision = fixedReason;
    } else if (!mainRenderer.perturbationSupported) {
      precision = "float32 (deep zoom unavailable: no float texture support)";
    } else if (!eligibleType) {
      precision = "float32 (deep zoom unsupported for this fractal type)";
    }
  }
  const depth = usesFixedDepth ? digitFractalDepth(s.ftype, s.scale, c.height, c.width / c.height) : 0;
  const iterText = apollo ? `depth: ${apollo.steps} inversions`
    : usesFixedDepth ? `depth: ${depth} (auto)` : `maxIter: ${s.maxIter}${s.iterAutoLocked ? "" : " (auto)"}`;
  // A Surprise-me destination's name, for as long as the view is still the
  // one the flight landed on -- including its rotation, for a destination
  // that sets one (any turn away from it ends the match; mod 2pi, so a
  // landing at PI still matches a rotation stored as -PI).
  const place = landedPlaceName();
  // The centre and depth read the same whether or not the picture has grown under a faded toolbar.
  const shown = shownGeometry(s);
  const f = formatHudCoords(shown.cx, shown.cy, shown.scale);
  // The Multibrot slider's exponent names the set ("Multibrot, power 2.35"); at the fractal's own power, its own name.
  const label = FRACTAL_CONFIGS[currentName].powerSlider && s.power !== FRACTAL_CONFIGS[currentName].power
    ? `Multibrot, power ${powerText(s.power)}` : fractalLabel(currentName);
  const deep = zoomPhrase(s.baseScale, shown.scale);
  const styleHud = colorStyleHud(s);
  setHud(place || label, [
    place ? `${label}, ${deep}` : capitalize(deep),
    apollo ? apolloCurvatureText(s.cx, s.cy, s.scale) : "",
    atZoomLimit(s) ? "As deep as this fractal goes" : "",
    rotationHudText(s.rotation),
    styleHud.plain,
  ], {
    unitsPerPx: unitsPerCssPx(s.scale, mainRenderer.canvas),
    center: f.center,
    // No "scale:" item: the scale bar above says how big the view is ("10⁻²⁸ across"), and the view's half-height
    // beside it read as a second scale that disagreed with it (user, 2026-11-30).
    tech: `${iterText}   precision: ${precision}${styleHud.tech}`,
    learn: learnMore(label, FRACTAL_CONFIGS[currentName].wiki),
  });
}

// The info card's color style items, empty unless the view isn't drawn in
// the default coloring (Smooth): "Edge glow" (a Look) or
// "Custom: stripes, Plasma" on the plain line, and the technical line adds
// style, bands and shift where they aren't the defaults.
export function colorStyleHud(s) {
  const none = { plain: "", tech: "" };
  if (!ESCAPE_TIME_TYPES.includes(s.ftype)) return none;
  const id = styleDrawn(colorStyle.style, s);
  const { density, offset } = colorStyle;
  if (id === "smooth" && density === 1 && offset === 0) return none;
  const palette = COLORMAPS[colormapIndex].name;
  const look = density === 1 && offset === 0 ? COLOR_LOOKS.find((l) => l.style === id && lookPalette(l) === palette) : null;
  const label = COLOR_STYLES.find((c) => c.id === id).label;
  // The plain line names the style already ("Custom: Stripes, Plasma", or a Look called after its style, "Edge
  // glow"), so the technical line repeats it only under a Look named otherwise (user, 2026-11-30: it was on twice).
  const named = !look || look.label === label;
  const tech = [id !== "smooth" && !named ? `style: ${label}` : "", density !== 1 ? `repeat: ${bandsText(density)}` : "", offset !== 0 ? `shift: ${shiftText(offset)}` : ""]
    .filter(Boolean).join("   ");
  return { plain: look ? look.label : `Custom: ${label}, ${palette}`, tech: tech ? `   ${tech}` : "" };
}

// Pattern modes are titled with their picker label (EXTRA_MODES).
export function modeLabel(key) {
  return EXTRA_MODES.find((m) => m.key === key).label;
}

// Scale bar for a pattern's view (Canvas2D views keep halfHeight).
// and the shape's description from SHAPE_INFO (key: its EXTRA_MODES key).
// and the Learn more row (the mode's `wiki`, EXTRA_MODES).
export const patternBar = (view, canvas, key) => ({
  unitsPerPx: unitsPerCssPx(view.halfHeight, canvas),
  about: key === "corners" ? cornerAbout() : SHAPE_INFO[key],
  learn: learnMore(modeLabel(key), EXTRA_MODES.find((m) => m.key === key).wiki),
});

// "Depth 8" plus, once zooming in has added levels beyond the slider's, the
// number added: "Depth 8 (+3 from zoom)".
export const depthHudText = (depth, extraLevels) => `Depth ${depth}${extraLevels > 0 ? ` (+${extraLevels} from zoom)` : ""}`;

export function updateKochHud() {
  setHud(modeLabel("koch"), [`${depthHudText(kochState.depth, kochView.extraLevels)}, ${kochState.fill ? "filled" : "outline"}`, rotationHudText(kochView.view.rotation)],
    patternBar(kochView.view, els.kochCanvas, "koch"));
}

export function updateTreeHud() {
  setHud(modeLabel("tree"), [depthHudText(treeState.depth, treeView.extraLevels), rotationHudText(treeView.view.rotation)],
    patternBar(treeView.view, els.treeCanvas, "tree"));
}

export function updateHexaflakeHud() {
  setHud(modeLabel("hexaflake"), [depthHudText(hexaflakeState.depth, hexaflakeView.extraLevels), rotationHudText(hexaflakeView.view.rotation)],
    patternBar(hexaflakeView.view, els.hexaflakeCanvas, "hexaflake"));
}

export function updateDragonHud() {
  setHud(modeLabel(dragonView.curve), [depthHudText(dragonState.depth, dragonView.extraLevels), rotationHudText(dragonView.view.rotation)],
    patternBar(dragonView.view, els.dragonCanvas, dragonView.curve));
}

export function updateFernHud() {
  // accepted = points actually on screen so far; it climbs toward the
  // target as refinement runs, and resets on every pan/zoom.
  // (a chaos-game run's counter and seed come in through runHudParts, chaos-run.js)
  setHud(modeLabel(fernView.system), [...runHudParts(`${fernView.accepted.toLocaleString()} of ${fernState.count.toLocaleString()} points`), rotationHudText(fernView.view.rotation)],
    patternBar(fernView.view, els.fernCanvas, fernView.system));
  updateRunRing();
  updateRuleChip();
}

// Corner Rules: the rule on screen is named in a chip over the canvas (the info card says it too, but is
// off until asked for). setMode shows the chip in that mode only; this keeps its text current.
export function updateRuleChip() {
  const text = currentCornerRule().title;
  if (els.ruleChip.textContent !== text) els.ruleChip.textContent = text;
}
