// Color sheet: the Looks and Custom tabs (style, bands, shift, palette) and the shader-variant
// warm-up. Needs the state, COLOR_STYLES (state.js), compass-ui.js (syncSliderFill) and
// colormap-picker.js (cmGradient). app.js's init schedules prepareColorSheet and fitColorSegment.
// An ES module: every top-level declaration is exported (test-hooks.js and app.js rely on it) and
// the other converted files' names are imported, with the same ?v= query everywhere (npm run stamp).
import { COLORMAPS, SOLID_COLORS, SOLID_COLOR_ORDER, solidCss } from "../render/colormaps.js?v=1.81.6";
import { FRACTAL_CONFIGS, fractalLabel } from "../core/configs.js?v=1.81.6";
import { COLOR_BANDS_RANGE, COLOR_STYLES, ESCAPE_TIME_TYPES, colorStyle, styleBlocked, styleDrawn } from "../render/color-styles.js?v=1.81.6";
import { currentName, els, isInteracting, juliaRenderer, mainRenderer, mainState, mode, vectorColors } from "../core/state.js?v=1.81.6";
import { colormapDefaultIndex, colormapIndex, pickColormap, releaseColormapPick, setColormapPicked, setColorStyle } from "../core/state-colors.js?v=1.81.6";
import { zoomPhrase } from "./hud-format.js?v=1.81.6";
import { requestRender } from "../render/render-layout.js?v=1.81.6";
import { fernNav, fitVectorView } from "./vector-interaction.js?v=1.81.6";
import { syncSliderFill } from "./compass-ui.js?v=1.81.6";
import { cmGradient, updateColorSwatches } from "./colormap-picker.js?v=1.81.6";

// ---------------------------------------------------------------- color sheet

// The Looks: a style with a palette, at the neutral bands and shift. Their
// swatches are icons/looks/sprite.webp (scripts/render_look_thumbs.mjs).
// Picking one changes the palette, and the color button shows it.
// "Default" is today's coloring (Smooth on Inferno): the tile that gets you
// back to how the app starts. A palette alone isn't a Look; the palettes are
// in the Custom tab. The grid has room for more Looks.
export const COLOR_LOOKS = [
  { id: "default", label: "Default", style: "smooth", palette: "Inferno" },
  { id: "edge-glow", label: "Edge glow", style: "glow", palette: "Inferno" },
  { id: "stripes", label: "Stripes", style: "stripes", palette: "Glacier" },
  { id: "bands", label: "Bands", style: "bands", palette: "Turbo" },
  { id: "orbs", label: "Orbs", style: "point", palette: "Twilight" },
  { id: "rays", label: "Rays", style: "cross", palette: "Plasma" },
  { id: "relief", label: "Relief", style: "relief", palette: "Classic" },
  { id: "halo", label: "Halo", style: "halo", palette: "Inferno" },
  { id: "paper-cut", label: "Paper cut", style: "paper", palette: "Twilight" },
];
export let colorSheetTab = "looks";
// The pattern shapes (Koch, tree, the dot shapes, the line curves) pick one flat color, not a palette
// and a Look: their color button opens this same sheet showing only a grid of colors. This is the
// vectorColors key whose color the sheet shows (null: the fractals' sheet).
export let colorSheetSolid = null;

// The sheet is the palette list on every fractal; the escape-time fractals get
// the styles, Looks and sliders with it, the rest (Newton, Carpet, Gasket,
// Apollonian, which color by their own schemes) only the palette grid.
export function colorSheetApplies() {
  return mode === "fractal";
}
export function colorSheetStyles() {
  return colorSheetApplies() && ESCAPE_TIME_TYPES.includes(mainState.ftype);
}

// The palette a Look is on: its own, except the Default's, which is the
// default of what is on screen (the fractal's, or the landed place's; Inferno
// unless a fractal or place names another, see applyDefaultColormap).
export function lookPalette(look) {
  return look.id === "default" ? COLORMAPS[colormapDefaultIndex].name : look.palette;
}

// The Look the current choices amount to, or null (Custom). What the view
// draws counts, not what was chosen: on Phoenix a Cross choice draws Smooth.
export function currentLookId() {
  if (colorStyle.density !== 1 || colorStyle.offset !== 0) return null;
  const palette = COLORMAPS[colormapIndex].name;
  const drawn = styleDrawn(colorStyle.style, mainState);
  const look = COLOR_LOOKS.find((l) => l.style === drawn && lookPalette(l) === palette);
  return look ? look.id : null;
}

// The Default Look (and so Reset) goes back to how the fractal starts,
// palette included, and lets the next fractal open in its own again; any
// other Look is a pick of its palette, which then holds for every fractal.
// The Look already on screen draws nothing new (user, 2026-12-12: tapping it again must not start the picture over), so
// only the palette pick is kept in step. The style chosen must be the Look's own, not one drawn as it (on Phoenix a Cross
// choice draws Smooth); Default counts only with the fractal's own palette, as releasing the pick would otherwise change it.
export function applyLook(look) {
  if (look.id === currentLookId() && colorStyle.style === look.style && (look.id !== "default" || colormapIndex === colormapDefaultIndex)) {
    setColormapPicked(look.id !== "default");
    return;
  }
  if (look.id === "default") releaseColormapPick();
  else pickColormap(COLORMAPS.findIndex((c) => c.name === look.palette));
  setColorStyle({ style: look.style, density: 1, offset: 0 });
  requestRender();
}

export function colorSheetEl(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    // ARIA states are the strings "true" and "false"; other attributes are
    // omitted when false (so `disabled: false` leaves the button enabled).
    if (/^aria-(checked|selected|disabled|expanded|pressed)$/.test(k) && typeof v === "boolean") node.setAttribute(k, String(v));
    else if (v === false || v === null || v === undefined) continue;
    else if (k === "class") node.className = v;
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  node.append(...children);
  return node;
}

// "<b>Point</b> and <b>Cross</b>" as nodes.
export function boldList(styles) {
  const out = [];
  styles.forEach((s, i) => {
    if (i > 0) out.push(i === styles.length - 1 ? " and " : ", ");
    out.push(colorSheetEl("b", {}, s.label));
  });
  return out;
}

// Says why some styles are greyed out right now, or null if none are. Each tab
// has its own copy (`where` is "looks" or "custom": the ids can't repeat), and
// it names the styles in the words the tiles and the segments use.
export function colorSheetNote(where) {
  const byType = COLOR_STYLES.filter((s) => styleBlocked(s, mainState) === "type");
  const byDepth = COLOR_STYLES.filter((s) => styleBlocked(s, mainState) === "depth");
  if (!byType.length && !byDepth.length) return null;
  const note = colorSheetEl("p", { class: "note", id: `colorSheetNote-${where}` });
  if (byDepth.length) {
    // Says how far off the view is: from a Surprise-me place, billions of
    // times deep, getting back under the limit takes a long pinch out.
    note.append(...boldList(byDepth), ` only draw in views under ${COLOR_STYLES.find((s) => s.maxZoom).maxZoom.toLocaleString("en-US")}× deep. This one is ${zoomPhrase(mainState.baseScale, mainState.scale)}.`);
  }
  if (byType.length) {
    if (byDepth.length) note.append(" ");
    note.append(...boldList(byType), ` ${byType.length === 1 ? "isn't" : "aren't"} available for ${fractalLabel(currentName)}.`);
  }
  return note;
}

// The Looks' swatches are cut from one sprite, icons/looks/sprite.webp (the
// Looks in COLOR_LOOKS order; scripts/render_look_thumbs.mjs):
// one file to fetch and decode, drawn as a CSS background so a rebuilt tile
// costs nothing, and sharp at any pixel density.
export const LOOK_SWATCHES = COLOR_LOOKS.length;
export function lookSwatch(index) {
  const x = LOOK_SWATCHES > 1 ? (index * 100) / (LOOK_SWATCHES - 1) : 0;
  return colorSheetEl("span", { class: "swatch", "aria-hidden": "true", style: `background-size:${LOOK_SWATCHES * 100}% 100%;background-position:${x}% 0` });
}
// While the app is idle after it loads (the sprite isn't otherwise asked for
// until the sheet is first opened, over the network on the website, where the
// service worker also revalidates each file): fetch and decode it, and build
// the sheet, so opening it later is only showing it. The Image is kept so the
// decoded picture stays in memory.
export let lookSpriteImage = null;
export function prepareColorSheet() {
  lookSpriteImage = new Image();
  lookSpriteImage.src = "icons/looks/sprite.webp";
  lookSpriteImage.decode?.().catch(() => {});
  // Not while the sheet is open: this runs a few seconds after load, and someone
  // who has already opened it and switched tabs must not be sent back to the
  // opening tab, nor have the controls under their finger rebuilt.
  if (colorSheetApplies() && !els.colorSheet.classList.contains("open")) {
    colorSheetTab = colorSheetOpeningTab();
    renderColorSheet();
  }
  warmColorVariants();
}

// Compiling the color styles' shader variants ahead of the pick. Each style
// with per-iteration work (Glow, Stripes, the traps) is its own program, built
// the first time it's drawn; on a phone that compile is a visible stall at the
// tap. So once the app is idle, and again whenever the Color sheet opens, the
// variants this fractal can use are built for the main pane, and for the
// Julia pane too where dual view is offered: one at a time, each in an idle
// moment (or started off the main thread where the browser can), never while
// a gesture or a flight is on.
export const warmQueue = [];
export let warmRunning = false;
export function warmColorVariants() {
  if (mode !== "fractal" || !ESCAPE_TIME_TYPES.includes(mainState.ftype)) return;
  const variants = [...new Set(COLOR_STYLES
    .filter((s) => s.variant && (s.types || ESCAPE_TIME_TYPES).includes(mainState.ftype)).map((s) => s.variant))];
  const jobs = variants.map((v) => [mainRenderer, v]);
  if (FRACTAL_CONFIGS[currentName].dual) jobs.push(...variants.map((v) => [juliaRenderer, v]));
  warmQueue.splice(0, warmQueue.length, ...jobs.filter(([r, v]) => !r.compiledVariants.includes(v)));
  if (warmQueue.length && !warmRunning) { warmRunning = true; warmNextVariant(); }
}
export function warmNextVariant() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  idle(() => {
    if (isInteracting) { setTimeout(warmNextVariant, 400); return; }
    const job = warmQueue[0];
    if (!job) { warmRunning = false; return; }
    let state = "ready";
    try { state = job[0].warmVariant(job[1]); } catch (e) { console.warn("Shader warm-up failed:", e); }
    if (state === "ready") warmQueue.shift();
    if (warmQueue.length) setTimeout(warmNextVariant, state === "pending" ? 60 : 0);
    else warmRunning = false;
  }, { timeout: 2500 });
}
// (prepareColorSheet is scheduled at the start of init.)

// A greyed-out Look says why when it's tapped: the note under the grid lights
// up briefly.
export function flashColorSheetNote() {
  const note = els.colorSheet.querySelector(".panel.current .note");
  if (!note) return;
  note.scrollIntoView({ block: "nearest" });
  note.classList.remove("flash");
  void note.offsetWidth; // restart the animation
  note.classList.add("flash");
}

// The arrow keys move focus between the radios of a group, which has one tab
// stop (the checked one, else the first), so the Custom tab isn't 18 stops.
// Enter or Space picks, as for any button.
export function rovingRadios(group) {
  const radios = [...group.querySelectorAll('[role="radio"]')].filter((r) => !r.disabled);
  const stop = radios.find((r) => r.getAttribute("aria-checked") === "true") || radios[0];
  radios.forEach((r) => r.setAttribute("tabindex", r === stop ? "0" : "-1"));
  group.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const i = radios.indexOf(document.activeElement);
    if (!step || i < 0) return;
    e.preventDefault();
    e.stopPropagation(); // the document's arrow-key handler would pan the view behind the open sheet
    const next = radios[(i + step + radios.length) % radios.length];
    next.setAttribute("tabindex", "0");
    radios[i].setAttribute("tabindex", "-1");
    next.focus();
  });
}

// The Looks: every one on screen at once, in a grid (four across on a phone,
// all in one row on an iPad), so none is hidden and the tab is as tall as
// Custom. None is checked when the settings match no Look.
export function colorSheetLooks() {
  const active = currentLookId();
  const grid = colorSheetEl("div", { class: "looks", role: "radiogroup", "aria-label": "Looks" });
  COLOR_LOOKS.forEach((look, i) => {
    const blocked = styleBlocked(COLOR_STYLES.find((s) => s.id === look.style), mainState);
    const tile = colorSheetEl("button", {
      class: `pickTile${active === look.id ? " active" : ""}`, role: "radio", "aria-checked": active === look.id,
      "aria-disabled": blocked ? "true" : false, "aria-describedby": blocked ? "colorSheetNote-looks" : false, "data-key": `look-${look.id}`,
    }, lookSwatch(i), colorSheetEl("span", {}, look.label));
    tile.addEventListener("click", () => {
      if (blocked) { flashColorSheetNote(); return; }
      applyLook(look);
      renderColorSheet();
    });
    grid.append(tile);
  });
  rovingRadios(grid);
  return [grid, colorSheetNote("looks")];
}

// The slider for bands is logarithmic: 0.25x to 8x with 1x (today's coloring) in the middle, snapped.
export const BANDS_SLIDER = { min: Math.log2(COLOR_BANDS_RANGE[0]), max: Math.log2(COLOR_BANDS_RANGE[1]), step: 0.05 };
export function bandsText(density) { return `${Number(density.toFixed(2))}×`; }
export function shiftText(offset) { return `${Math.round(offset * 100)}%`; }

// Every palette at once in a wrapping grid, so nothing needs scrolling: each
// swatch is its own gradient, named for assistive tech (and the line above
// says the current one), the current one ringed and ticked.
export function colorSheetPalettes() {
  const pals = colorSheetEl("div", { class: "pals", role: "radiogroup", "aria-label": "Palette" });
  COLORMAPS.forEach((c, i) => {
    const btn = colorSheetEl("button", {
      class: `pal${i === colormapIndex ? " active" : ""}`, role: "radio", "aria-checked": i === colormapIndex, "aria-label": c.name,
      title: c.name, "data-key": `pal-${i}`, style: `background:${cmGradient(c.stops)}`,
    });
    btn.addEventListener("click", () => { pickColormap(i); requestRender(); renderColorSheet(); });
    pals.append(btn);
  });
  rovingRadios(pals);
  return pals;
}

// "Palette  Inferno" and, on the Custom tab while anything differs from the
// Default (style, palette, repeat or shift), a Reset that puts all four back.
export function colorSheetPaletteHead(withReset, label = "Palette", name = COLORMAPS[colormapIndex].name) {
  const reset = withReset
    ? colorSheetEl("button", { class: `reset${currentLookId() === "default" ? " off" : ""}`, "data-key": "reset", "aria-label": "Reset to Default" }, "Reset") : null;
  reset?.addEventListener("click", () => { applyLook(COLOR_LOOKS[0]); renderColorSheet(); });
  return colorSheetEl("div", { class: "palHead" },
    ...[colorSheetEl("p", {}, ...[label && colorSheetEl("span", {}, label), colorSheetEl("b", {}, name)].filter(Boolean)), reset].filter(Boolean));
}

// The pattern shapes' colors: the same grid as the palettes, one swatch per flat color in hue order,
// the current one ringed and ticked. Picking one sets it for that shape and redraws.
export function colorSheetSolidColors(key) {
  const pals = colorSheetEl("div", { class: "pals solid", role: "radiogroup", "aria-label": "Color" });
  SOLID_COLOR_ORDER.forEach((i) => {
    const on = i === vectorColors[key];
    const btn = colorSheetEl("button", {
      class: `pal${on ? " active" : ""}`, role: "radio", "aria-checked": on, "aria-label": SOLID_COLORS[i].name,
      title: SOLID_COLORS[i].name, "data-key": `pal-${i}`, style: `background:${solidCss(i)}`,
    });
    btn.addEventListener("click", () => { vectorColors[key] = i; updateColorSwatches(); requestRender(); renderColorSheet(); });
    pals.append(btn);
  });
  rovingRadios(pals);
  return pals;
}
// The sliders don't rebuild the sheet while they move; this shows or hides
// Reset as the settings leave or return to the Default.
export function syncColorSheetReset() {
  els.colorSheet.querySelector(".reset")?.classList.toggle("off", currentLookId() === "default");
}

// A slider with its value on screen, not only for VoiceOver (the output is
// hidden from it: the slider already speaks its value).
export function colorSheetSlider(name, label, min, max, step, value, text, onInput) {
  const input = colorSheetEl("input", { type: "range", min, max, step, "aria-label": name, "aria-valuetext": text(value) });
  const out = colorSheetEl("output", { class: "val", "aria-hidden": "true" }, text(value));
  input.value = value;
  syncSliderFill(input);
  input.addEventListener("input", () => {
    const v = parseFloat(input.value);
    syncSliderFill(input);
    input.setAttribute("aria-valuetext", text(v));
    out.textContent = text(v);
    onInput(v);
    syncColorSheetReset();
  });
  return colorSheetEl("label", { class: "field" }, colorSheetEl("span", { class: "name" }, label), input, out);
}

export function colorSheetCustom() {
  // What the view draws is what shows as chosen: on Phoenix a Cross choice is
  // kept (it comes back on Mandelbrot) but Smooth is the one drawn.
  const drawn = styleDrawn(colorStyle.style, mainState);
  const seg = colorSheetEl("div", { class: "seg", role: "radiogroup", "aria-label": "Style" });
  for (const s of COLOR_STYLES) {
    const blocked = styleBlocked(s, mainState);
    const btn = colorSheetEl("button", {
      class: drawn === s.id ? "active" : "", role: "radio", "aria-checked": drawn === s.id,
      disabled: !!blocked, "aria-describedby": blocked ? "colorSheetNote-custom" : false, "data-key": `style-${s.id}`,
    }, s.label);
    btn.addEventListener("click", () => { setColorStyle({ style: s.id }); renderColorSheet(); });
    seg.append(btn);
  }
  rovingRadios(seg);
  return [
    colorSheetEl("div", { class: "colA" }, ...[seg, colorSheetNote("custom"), colorSheetPaletteHead(true), colorSheetPalettes()].filter(Boolean)),
    colorSheetEl("div", { class: "colB" },
      colorSheetSlider("Color repeat", "Repeat", BANDS_SLIDER.min, BANDS_SLIDER.max, BANDS_SLIDER.step, Math.log2(colorStyle.density),
        (v) => bandsText(2 ** v), (v) => setColorStyle({ density: Math.abs(v) < 0.03 ? 1 : 2 ** v })),
      colorSheetSlider("Color shift", "Shift", 0, 0.99, 0.01, colorStyle.offset, shiftText, (v) => setColorStyle({ offset: v }))),
  ];
}

// Everything the sheet's contents depend on: when it hasn't changed since the
// sheet was built, opening it again keeps the DOM it has.
export function colorSheetStateKey() {
  return JSON.stringify([
    colorSheetTab, colorSheetStyles(), colorStyle.style, colorStyle.density, colorStyle.offset, colormapIndex, colormapDefaultIndex, currentName,
    colorSheetSolid, colorSheetSolid && vectorColors[colorSheetSolid],
    COLOR_STYLES.map((s) => styleBlocked(s, mainState) || "").join(","),
  ]);
}

// The tab the sheet opens on: Looks if the settings are one of them, else Custom.
export function colorSheetOpeningTab() {
  return currentLookId() ? "looks" : "custom";
}

// The close button at the right of a sheet's head (this sheet's and the Places sheet's): a drawn X on the toolbar
// icons' 24 px grid, stroke 2, 44 px square. `data-key` "close" is what renderColorSheet's focus restore reads.
export function sheetCloseButton(onClick) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({
    class: "closeIcon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2",
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false",
  })) svg.setAttribute(k, v);
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", "M6 6l12 12M18 6L6 18");
  svg.append(path);
  const b = colorSheetEl("button", { class: "close", type: "button", "data-key": "close", "aria-label": "Close", title: "Close" }, svg);
  b.addEventListener("click", onClick);
  return b;
}

// Rebuilds the sheet for the current state (unless it is already built for
// it), keeping the focused control and the scroll position (the sliders aren't
// rebuilt while dragged, see their input handlers). Both tabs are always
// built and stacked in one grid cell, the one not shown hidden, so the sheet
// is as tall as the taller tab whichever is up and the tab bar never moves.
// A fractal the styles don't apply to gets only the palette grid.
export function renderColorSheet() {
  const sheet = els.colorSheet;
  const key = colorSheetStateKey();
  if (sheet.dataset.stateKey === key && sheet.firstChild) return;
  sheet.dataset.stateKey = key;
  const focusKey = document.activeElement?.dataset?.key;
  const scrollTop = sheet.scrollTop;
  const done = sheetCloseButton(() => els.colorSheet.classList.remove("open"));
  if (colorSheetSolid) {
    // A pattern shape: one flat color from a grid, under the same "Color" title and close X as the palette-only sheet.
    sheet.classList.add("paletteOnly");
    sheet.replaceChildren(
      colorSheetEl("div", { class: "head" }, colorSheetEl("p", { class: "title" }, "Color"), done),
      colorSheetEl("div", { class: "panels" }, colorSheetEl("div", { class: "panel current", role: "group", "aria-label": "Color" },
        colorSheetPaletteHead(false, "", SOLID_COLORS[vectorColors[colorSheetSolid]].name), colorSheetSolidColors(colorSheetSolid))),
    );
  } else if (!colorSheetStyles()) {
    sheet.classList.add("paletteOnly");
    sheet.replaceChildren(
      colorSheetEl("div", { class: "head" }, colorSheetEl("p", { class: "title" }, "Color"), done),
      colorSheetEl("div", { class: "panels" }, colorSheetEl("div", { class: "panel current", role: "group", "aria-label": "Palette" },
        colorSheetPaletteHead(false), colorSheetPalettes())),
    );
  } else {
    sheet.classList.remove("paletteOnly");
    const tabs = colorSheetEl("div", { class: "tabs", role: "tablist" });
    const panels = colorSheetEl("div", { class: "panels" });
    for (const [id, label, build] of [["looks", "Looks", colorSheetLooks], ["custom", "Custom", colorSheetCustom]]) {
      const current = colorSheetTab === id;
      const tab = colorSheetEl("button", {
        class: current ? "active" : "", role: "tab", "aria-selected": current, id: `colorTab-${id}`, "aria-controls": `colorPanel-${id}`,
        tabindex: current ? false : "-1", "data-key": `tab-${id}`,
      }, label);
      tab.addEventListener("click", () => { colorSheetTab = id; renderColorSheet(); });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        colorSheetTab = id === "looks" ? "custom" : "looks";
        renderColorSheet();
        els.colorSheet.querySelector(`[data-key=tab-${colorSheetTab}]`)?.focus();
      });
      tabs.append(tab);
      panels.append(colorSheetEl("div", {
        class: `panel${current ? " current" : ""}`, role: "tabpanel", id: `colorPanel-${id}`, "aria-labelledby": `colorTab-${id}`, "data-panel": id,
      }, ...build().filter(Boolean)));
    }
    sheet.replaceChildren(colorSheetEl("div", { class: "head" }, tabs, done), panels);
  }
  // Lay the segments and the Looks out first: the scroll position can only be restored into the final height.
  fitColorSegment();
  sheet.scrollTop = scrollTop;
  if (focusKey) sheet.querySelector(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
}

// The style segments: all in one row when every name fits its cell (a word
// wider than its cell would overflow, which is what's measured), else split
// over two rows, or three (nine styles are five and four, or three and three
// and three), never leaving one alone on a row. And the Looks' grid: as many
// columns as fit (a tile is at least LOOK_TILE_MIN rem wide), then the fewest
// that keep that many rows, so the last row isn't left with one tile where it
// can be avoided (nine Looks on a phone are five and four, not four, four and
// one). Measured on the open sheet, so it runs after it opens, after a
// rebuild and when the sheet's width changes (a rotation, the text size).
export const LOOK_TILE_MIN = 3.6; // rem, the same as the grid's minmax in index.html
export function fitColorSegment() {
  if (!els.colorSheet.classList.contains("open")) return;
  const seg = els.colorSheet.querySelector(".seg");
  if (seg) {
    const count = seg.children.length;
    const columns = (n) => { seg.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`; };
    for (let rows = 1; rows <= count; rows++) {
      const n = Math.ceil(count / rows);
      if (rows > 1 && count - (rows - 1) * n < 2) continue; // never one alone on the last row
      columns(n);
      if (![...seg.children].some((b) => b.scrollWidth > b.clientWidth + 1)) break;
    }
  }
  const looks = els.colorSheet.querySelector(".looks");
  if (looks && looks.clientWidth > 0) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const gap = parseFloat(getComputedStyle(looks).columnGap) || 6;
    const most = Math.max(1, Math.floor((looks.clientWidth + gap) / (LOOK_TILE_MIN * rem + gap)));
    const rows = Math.ceil(looks.children.length / most);
    looks.style.gridTemplateColumns = `repeat(${Math.ceil(looks.children.length / rows)}, minmax(0, 1fr))`;
  }
}
// (fitColorSegment is observed from the start of init.)

export function openColorSheet() {
  colorSheetSolid = null;
  colorSheetTab = colorSheetOpeningTab();
  renderColorSheet();
  els.colorSheet.classList.add("open");
  fitColorSegment();
  warmColorVariants();
}

// A pattern shape's color button: the sheet with only that shape's flat colors (`key` is its vectorColors key).
export function openSolidColorSheet(key) {
  colorSheetSolid = key;
  renderColorSheet();
  els.colorSheet.classList.add("open");
  els.colorSheet.querySelector(".pal.active")?.scrollIntoView({ block: "nearest" });
}

// Closing: the close X, the color button, Escape, or a plain TAP on the fractal. A
// drag, pinch or twist on it leaves the sheet open, so you can move to another
// spot and watch a style change live. Anything else outside the sheet (a
// toolbar button, a slider) closes it at once, as before. The tap that closes
// it is consumed: in dual view it doesn't also glide the view to where it
// landed (see colorSheetTapClosedAt in the tap-to-recenter check).
export const SHEET_TAP_MAX_MOVE = 8; // CSS px
export const SHEET_TAP_MAX_MS = 300;
export let sheetTap = null; // { id, x, y, t, dead } for the finger on the fractal
export let colorSheetTapClosedAt = -1e9;
export function colorSheetTapJustClosed() { return performance.now() - colorSheetTapClosedAt < 150; }
document.addEventListener("pointerdown", (e) => {
  if (!els.colorSheet.classList.contains("open")) return;
  if (els.colorSheet.contains(e.target) || e.target.closest("[aria-haspopup]")) return;
  if (e.target.tagName === "CANVAS") {
    // A second finger down means a pinch or twist, never a tap.
    if (sheetTap) sheetTap.dead = true;
    else sheetTap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dead: false };
    return;
  }
  els.colorSheet.classList.remove("open");
});
document.addEventListener("pointermove", (e) => {
  if (sheetTap && e.pointerId === sheetTap.id && Math.hypot(e.clientX - sheetTap.x, e.clientY - sheetTap.y) > SHEET_TAP_MAX_MOVE) sheetTap.dead = true;
}, { passive: true });
// In the capture phase, so it runs before the canvas's own release handling.
document.addEventListener("pointerup", (e) => {
  if (!sheetTap || e.pointerId !== sheetTap.id) return; // a second finger lifting leaves the dead tap in place
  const tap = !sheetTap.dead && e.timeStamp - sheetTap.t < SHEET_TAP_MAX_MS
    && Math.hypot(e.clientX - sheetTap.x, e.clientY - sheetTap.y) <= SHEET_TAP_MAX_MOVE;
  sheetTap = null;
  if (tap && els.colorSheet.classList.contains("open")) {
    els.colorSheet.classList.remove("open");
    colorSheetTapClosedAt = performance.now();
  }
}, true);
document.addEventListener("pointercancel", () => { sheetTap = null; }, true);

els.fernResetBtn.addEventListener("click", () => {
  fernNav.clearHistory();
  fitVectorView(mode);
  requestRender();
});

// (The window resize listener and the canvasArea ResizeObserver are set up at the start of init.)

