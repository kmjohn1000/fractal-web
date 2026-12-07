# Visual regression suite

App files named in this README are under `src/` (`core`, `render`, `fractals`, `ui`; `src/app.js` is the entry), referred to by basename, which is unique. See `CLAUDE.md`, "Source layout".

```
npm run test:visual                                   # everything, ~3.5 min
npm run test:quick                                    # the quick tier: iPhone WebKit + desktop Chromium
npm run test:quick -- tests/visual/dual.spec.mjs      # the quick tier, one spec
npm run test:visual -- --project=webkit-iphone15      # one browser/size
npm run test:visual -- -g "Seahorse"                  # matching tests only
npm run test:visual -- --update-snapshots=all -g X    # re-record X's baselines
```

`npm run test:quick` is for day-to-day work between releases: it runs only
`webkit-iphone15` (the iOS app's engine at phone size) and `chromium-desktop` (the website),
about 46% of the suite's test time, and `webkit-iphone15` alone is about a sixth. A measured
sample (styles, info-card and dual, 320 tests) took 20 minutes of test time over the four
projects: chromium-desktop 31%, webkit-desktop 32%, chromium-iphone15 22%, webkit-iphone15 15%.
It cannot hide a failure that only shows in the other two projects (desktop-size WebKit, which
also stands in for iPad layouts, and phone-size Chromium), so a release still runs all four
(`/release` and the pre-push hook for a `v*` tag use `npm run test:visual`). Re-record baselines
for all four projects, not just the quick two, or the other two go stale.

Playwright (`playwright.config.mjs`) loads the app in four projects
(Chromium and WebKit, each at 1280x800 desktop and iPhone 15) and puts it in
every state the app lists: each fractal and pattern, each colormap, and
each Surprise-me place (read from `configs.js`/`fractal-defs.js`/`places.js`/`colormaps.js` by `cases.mjs`, so
new ones are picked up automatically). For each state, once the frame has
settled (every supersample blended in, every IFS point plotted), it fails
if:

- the WebGL context was lost, an uncaught error fired, or the error
  banner is showing;
- the frame is blank: one color covers more than 99.5% of the canvas;
- the canvas is off-center, its drawing buffer doesn't match its shape,
  or the toolbar overlaps it;
- the screenshot differs from the golden baseline in
  `tests/baselines/<project>/` by more than 1% of pixels.

Deep-zoom views draw 8 of the 16 sharpening passes by default (`DEEP_PASSES`
in `render-layout.js`), which adds a little grain, so the suite pins 16
(`playwright.config.mjs` sets `fractalAtlas.deepPasses` for every test) and
the baselines stay valid. `deep-passes.spec.mjs` clears the pin to test the
default itself: only deep views are reduced, Save and Share still finish all
16, `#passes=N` overrides it, and the reduced picture stays the same picture.
The store screenshot, video, header and oracle scripts pin 16 as well.

The interior skip (`INTERIOR_MASK_*` in `renderer.js`: the sharpening passes after the second leave the interior black, found
from the first two samples) is on by default and changes a handful of pixels on interior-heavy views by design (at most 24 of
1.2M on the measured views, none differing by more than 77 of 255). `#interior=0` turns it off and `#interior=1` back on, kept
like `#passes` (a phone can compare; a test can pin it). `interior-skip.spec.mjs` holds the bound, byte-identity on views with no
interior and on the styles it leaves alone, and that no mask outlives its picture. The screenshot baselines tolerate those pixels
(1% of the frame); `default-identity.mjs` does not, so its interior states differ by those few pixels until their references are
re-recorded.

`vector.spec.mjs` covers the Koch, Pythagoras tree, hexaflake and the four line
curves (dragon, Hilbert, Gosper, arrowhead), which are drawn from the viewport
(`kochAdaptive`, `treeAdaptive`, `hexaflakeAdaptive`, `dragonAdaptive`, and
`curveAdaptive` behind `hilbertAdaptive`/`gosperAdaptive`/`arrowheadAdaptive`,
which walk the L-system itself): their geometry must equal the plain
full-detail generators' (`kochSnowflake`, `pythagorasTree`, `dragonCurve`,
`LINE_CURVES[curve].points`) at depths 0-6 / 0-10 / 0-14 and every depth of each
of the three curves' sliders (Hilbert 1-8, Gosper 0-6, arrowhead 0-11), in order,
with each point's place `t` along the curve (the colors follow it) equal to its
index over the last; a finer level (Gosper, arrowhead) has every vertex of the
coarser one; culling must not change a pixel of what's on screen (the same view
on a canvas twice the size, compared in the middle); zooming in must add levels
beyond the depth slider's and say so in the info card; a view 4 (Hilbert,
arrowhead) or sqrt 7, turned (Gosper) per level or two closer to the curve's start
looks like the original, up to 16,000 times; the color at a vertex is the same
zoomed in 30-100 times as in the whole curve; a two-finger twist must still work
at depth; a pinch during Play zooms and is full detail on release; a nonsense view
from a hand-edited link (including ones on the curve, 1e-300 across) must render
quickly without errors; and deep-zoom screenshots (Koch, tree, dragon, Hilbert,
Gosper, arrowhead) are compared with baselines.

`shape-finish.spec.mjs` covers the finish on the twelve pattern shapes (Koch,
tree, hexaflake, the four line curves, the five dot shapes). Every shape's
four corners are the backdrop's near-black navy, not pure black
(`paintBackdrop` / `backdropPixels` in `vectorgeom.js`); with the shape moved
out of the way the middle is the backdrop's center color and the sides and
corners are darker, in that order; the canvas fills its area with no seam at
its edge; and Save image (`captureShareBlob`, Koch, Hilbert and the fern) is the
frame on screen, backdrop and watermark included. The four line curves are
colored along their length: the hue of the pixels at the start and at the end of
the polyline differ by tens of degrees, both within the picked color's family and
the middle the picked color itself (so the test fails if the ramp is flattened);
picking another color moves the curve; a hairline core is never under 1.1 css px
wide (the sweep is 56 OKLCH degrees since 1.50.1, so the start and end differ
by over 30 degrees of HSV hue, not 40). In White, which has no hue to turn
(1.50.1), `curveRamp` runs from dim to bright, brightening at every step, and
the drawn line is dimmer at the start of each curve than at its end but still
clearly visible. In lite mode (a gesture in progress) the curve is stroked once, not
twice, and fewer pixels are lit, so the glow is really skipped. The backdrop of
the five chaos-game shapes and of Hilbert is dithered, not banded (over 40% of
horizontal neighbors differ in the empty lower part of the canvas, against 2 to 6%
before 1.50.1, when `backdropPixels` rounded to the nearest level), and its middle
is still the center color. `hueTurned` (OKLCH since 1.50.1) keeps lightness
(within 0.005) and chroma (never more; at least 95%, 75% and 60% for turns of up
to 10, 28 and 56 degrees, so a color outside sRGB loses chroma only), rotates the
hue by the angle asked (within half a degree) and gives the color back for a turn
of 0. Share links and
the color picker still work for a curve and a dot shape. `vector.spec.mjs` adds
that the dragon stays colored when turned, when zoomed past the slider's depth
(one slice of the ramp, the slice of its place), and in a lite frame, and that a
deep zoom keeps the backdrop.

`tree-hexaflake-palette.spec.mjs` covers the palettes of the Pythagoras tree and
the Hexaflake across all ten picker colors (including White and Gold; Blue, Teal and
Coral since 1.52.0). Tree: the
trunk is brown wood and differs from the canopy by a visible distance only in Green
(1.50.1); in the other nine colors it keeps the picked color's proportions, only
darker; the darkest face of every color (found as flat-fill pixels clearly above the
backdrop) is over 1.4:1 against the backdrop's center, a WCAG luminance ratio used as a
proxy for visibility; the canopy keeps the picked hue (the alternate levels are
turned only 12 OKLCH degrees) at depths 5, 9 and 12; a square and its child differ in
shade; the lean shading keeps its upper-left light when the view is rotated (the
two level-1 squares are compared at several rotations); and on a phone the default
view spans over 90% of the width without being cut off. Hexaflake: the fill of
each level 0 to 8 is read from the gap it shows (a view centered on the gap of
the middle chain's hexagon of that level), and must climb level by level to the
picked color itself at level 4, then dim on every other level, with the hue never
more than 4 degrees off the picked color from level 4 on and under 30 degrees
for the shadows, and the outermost level over 1.35:1 against the backdrop (it was
1.17:1 in Violet before 1.50.1); the hexaflake starts in Gold, not the tree's
Green; the hue of the shape's pixels stays within 24 degrees of the
picked hue at depths 2, 4, 6 and zoomed in (so the old drift to olive, amber and
salmon fails); every color lights over 50,000 pixels at each depth and depth 2,
4 and 6 are different pictures (4 to 6 is checked only on a 2x screen, where the
new level is over a pixel); and the larger hexagons carry a dark gutter (a stroke is
drawn, the edge pixel is darker than both sides) that small hexagons don't and a
lite frame draws fewer of. The `mode-tree` and `mode-hexaflake` baselines are in
`app.spec.mjs`.

`koch-generations.spec.mjs` covers the Koch snowflake colored by generation and the
growth of a new generation (1.49.0). Each generation of triangles (the level-0 one,
then the bumps each split adds) is read at its own centroid, computed from the same
geometry as `kochAdaptive`: it is brighter than its parent, the finest generation is
the picked color itself at depths 1 to 4 (the ramp is spread over the generations
there are) and the level-0 triangle is darker (its center under 0.9 of the picked
brightness since 1.50.1, it was 0.8) and in the same hue family, and its shade near a
corner is over 2.2:1 against the backdrop in every color; past the
ramp (zoomed in at depth 8) generations 4, 5 and 6 alternate in brightness by more
than 8% and keep the picked hue; all ten colors (seven until 1.52.0) light over 50,000 pixels and have
the same ramp; the dark gutter between a big triangle and its parent is darker than
both sides, and lite frames draw none; a full frame has a glow and a lite frame
doesn't, draws fewer fills and strokes and lights fewer pixels, and the number of
triangles shaded never passes `KOCH_TRI_BUDGET` / `KOCH_LITE_TRI_BUDGET` with a
handful of fills even on a wide canvas with thousands of triangles. Framing: on a
phone all six tips are over 6% of the width from the sides (3% of the height from the
top and bottom, also on a desktop), the lit pixels still span over 75% of the width,
and Reset returns the same framing. The outline line is never under 1.1 css px at
depth 1 and 8, and its measured thickness matches the stroke width. The growth:
a slider step one level up starts a reveal that ends on exactly the picture a plain
render draws; frames partway through light more and more pixels (the eased
tips are not out yet); stepping down or two levels at once, and reduced motion, start
none; a wheel gesture, another step, a mode switch and Save image
(`captureShareBlob`, which finishes the reveal first) end it, and the saved file is
the finished frame; during depth play the reveal is at most 60% of the step and
shorter at 4x; a generation too small to see has nothing to grow; share links, Reset
and Back keep working. The `mode-koch` baseline is in `app.spec.mjs` and the koch
ones in `vector.spec.mjs`.

`info-card.spec.mjs` covers the descriptions on the twelve shapes' info cards
(1.51.0; `SHAPE_INFO` in `fractal-defs.js`, shown by `setHud`'s `about` option). The test
holds its own copy of the approved wording and compares each shape's two lines
character for character (and the app's table with the copy), and the credit line
("Koch curve, 1904", "Bosman, 1942", "Hilbert, 1891", "Barnsley, 1988", "Sierpinski, 1915",
"Vicsek, 1983") shows for exactly those six shapes and for none of the other six
(the Sierpinski pentagon's card has no credit: no maker and year is confirmed for it).
The escape-time fractals' cards (Mandelbrot, Nova, a Julia set, Newton) and a dual view's
have none of the new elements; switching shapes, or going to a fractal and back, updates
the text; the description sits between the title and the depth line, which sits above
the scale bar; it is plain text, not hidden from a screen reader (checked in the
accessibility snapshot) and the card still has `pointer-events: none` except Browse
places; and nothing in the card is touched (a `MutationObserver` sees no mutation) over
20 idle frames. Layout is checked on 393x852, 360x640, 852x393, 667x375, 1280x800 and
820x1180 with the compass showing (a rotation of 1 radian, which also adds the rotation
text to the card): the card is at least 8 px inside the canvas area, doesn't overlap the
compass, has no overflow and ends above the middle of the canvas area; on the four
taller screens the full description is shown, and on the two landscape phones (a canvas
about 280-300 px tall, where the card without a description already reaches the middle)
none is, and the card is its old size. On 393x852 the card's bottom is above the middle
of each shape's lit pixels in the default view. The depth line, the points line,
"(+N from zoom)" and the scale bar are still on the card, and Browse places has the
topmost element at its center, is 44 px tall, sits under the description and opens the
Places sheet. At 1.5x and 2x text size (`--text-scale`) no piece of the card overflows it,
it stays inside and clear of the compass, and it is above the middle unless the
description is left out altogether (at 2x some shapes show only the first line and some
none: `fitHudAbout` picks the longest of full, first line, none that fits), and
shrinking the text again brings the full text back (a probe 1rem wide, `#remProbe`,
tells `app.js` the text size changed). The shapes' own pictures, with the card hidden, are
the `mode-*` baselines in `app.spec.mjs` and are unchanged.

`styles.spec.mjs` and `color-sheet.spec.mjs` cover the color styles (Smooth,
Bands, Edge glow, Stripes, Orbs, Rays, Relief, Halo and Paper cut; the style ids
are `smooth`, `bands`, `glow`, `stripes`, `point`, `cross`, `relief`, `halo` and
`paper`, see `COLOR_STYLES` in `color-styles.js`). Relief, Halo and Paper cut share Edge
glow's compiled program; Relief's specs check the
types it draws on, baselines on six fractals and two deep views, that the saved
image is the frame on screen, and that the light stays at the upper left of the
screen when the view is rotated (the Rabbit's Julia set is point symmetric, so
a half turn must draw the same picture). Halo's check the types (the Mandelbrot
family and Julia sets, not the Burning Ship or the Celtic), that a view inside the
main cardioid is lit where Relief leaves it black, and that a Julia set's basins
glow; Paper cut's that its layers are flat colors (far more identical neighbouring
pixels than Smooth has) and that the shadows fall to the lower right and stay
there when the view is turned. Both are in the float64 oracle comparison
(`scripts/oracle-compare.mjs --styles halo,paper`).
They check that the style API is strict, which fractal
types draw which style (Phoenix has Smooth and Bands; Newton, Carpet, Gasket
and Apollonian color by their own schemes), that the orbit traps are offered
at any depth and keep real contrast deep in (their colormap range comes from a
per-view probe; the probe's decoding is unit tested), that the deep-zoom drag preview shows the current
style, that Save image equals the frame on screen, and the Color sheet: its
controls and names (the same words on the Look tiles, the style segments, the
unavailable note and the info card; the slider is Repeat), the Looks as a grid
with every tile on screen (four across on a phone, one row on an iPad), both
tabs the same height with the tab bar in place, every palette on screen at once
(named, pickable, one tab stop with the arrow keys), Reset, the slider values
shown, Phoenix showing what it draws (not a greyed choice), the palette-only
sheet on Newton, Carpet, Gasket and Apollonian, Done (named "Done"), the color
button and Escape and a plain tap on the fractal closing it while a drag or a
pinch leaves it open, and in dual view the closing tap not also gliding the
view; no rebuild on reopening and the scroll position kept; the larger text
sizes (1.5x and 2x: no overlapping or overflowing labels, no segment alone on
its row), a 360x640 phone, iPhone landscape (852x393 and 667x375), and the
sheet centered on an iPad. Also the share-link fields (`st`, `cd`, `co`:
lenient parsing, written only when not the default; the ids didn't change when
the display names did), the info card, and baselines of each style on several
fractals and of both sheet tabs.

`nova.spec.mjs` covers Nova (float32 only, no deep path): it draws a full smooth
picture in Classic, sits beside Newton in the picker with its thumbnail, a share
link round-trips, a half turn draws the left-right mirror (the set is symmetric
about the real axis), a rotated view keeps its center, two baselines (rotated,
and deep near its limit), and the zoom stops at `NOVA_MIN_SCALE` however it is
asked for (link, wheel, box, keys) with the info card saying so; Back and Reset.

`magnet.spec.mjs` covers Magnet I and II (the Mandelbrot-type planes of the rational Magnet maps, float32 only,
`renderMagnet` in `shaders.js`; an orbit escapes, converges to the fixed point 1, or does neither and is drawn
black): both open as full, colorful pictures in their own palettes (Classic, Plasma), sit beside Nova in the picker
with their thumbnails, share links round-trip, the plane is symmetric about the real axis, a rotated view keeps its
center, and the black pixels (orbits that never end) agree with a float64 reference of the published formulas on a 64 x 64
grid at the opening view and a zoom (over 97%, which also checks the shader's rewrite onto e = z - 1). Magnet II near the cusp at
c = 0 is smooth: the textbook formula subtracts terms of size 3 to leave c^2 there, so float32 never converged and drew a
noisy wash (the check counts rough neighbors). Only Smooth and Bands are offered (the derivative, stripe and trap styles
draw Smooth), Bands has far fewer major colors than Smooth, and the zoom stops at `MAGNET_MIN_SCALE` (2e-4) by link and
wheel with the info card saying so. `zoom-floor.spec.mjs`, `styles.spec.mjs` and `palettes.spec.mjs` list the Magnets
too; the opening views and the ten places are baselines in `app.spec.mjs`. The floor was measured against a float64
render on a 402x874 @3x screen: sharp to 1.5e-4, ragged by 1e-4, stair-steps by 5e-5. Not in dual view (no Julia-type
variants).

`sine.spec.mjs` covers the sine family, Sine Julia (z -> L sin z, L = 1 + 0.4i) and Sine plane (z -> sin z + cosh c;
float32 only, no deep path): both open as full pictures and sit after the Magnets in the picker with their thumbnails, a share
link round-trips, the pictures agree with a float64 iteration of the same maps (the test carries its own copy of the
math, the smooth count included; 8x8 blocks of the canvas against the reference averaged over the app's 16 jittered
samples, in Grayscale at Repeat 0.25 so a gray is a count; measured block mean 0.5-2.8 of 255, none over 1% of blocks
more than 20 off), a turned view agrees with float64 turned the same way (the twist wiring; a half turn would not show
it, since z -> -z maps the Julia set onto itself), the smooth count meets itself at the edges of the iteration bands
while the polynomial maps' log-log count does not (float64 bisection along lines), the Looks that need a derivative
(Edge glow, Relief, Halo, Paper cut) draw Smooth on both while Bands, Stripes, Orbs and Rays draw, baselines of the
styles and of a rotated and a near-limit view, the zoom stops at `SINE_MIN_SCALE` (link, wheel) with the info card
saying so, and the plane's dual view draws the plane's Julia sets (the Julia pane against float64).

`sine-lplane.spec.mjs` covers the sine L-plane ("Sine L plane", label "Sine L-plane"; z -> L sin z with L the pixel,
started at the critical point pi/2), the parameter plane that goes with Sine Julia. It is `FTYPE.SINE` without a
`juliaC`, as Mandelbrot is to Julia:Rabbit, and Sine Julia is its Julia preset (`dualParent`; Sine Julia keeps no
`group: "julia"`, so its label stays "Sine Julia"). First the mathematics, in float64 with no page: the orbits of pi/2,
3 pi/2, -pi/2 and 5 pi/2 escape on the same iteration at (all but rounding) every pixel of a 160x120 grid, an orbit started at
z0 = L escapes one iteration earlier than the plane's (it is the same orbit one step on), z0 = 0 never escapes (a
fixed point for every L, so it says nothing), z0 = 1 is not the plane; and where the critical orbit is bounded the Julia
set at L has points that never leave, where it escapes quickly it has none. Then it opens as a full picture, sits in the
Mandelbrot family right after Sine plane with its thumbnail and a blurb that ends in a period, a share link (and a dual
link) round-trips, the pictures and the Julia pane agree with a float64 iteration (8x8 blocks, as the sine spec does;
measured block mean 0.3-2 of 255), a turned view agrees with float64 turned the same way, Smooth, Bands, Stripes, Orbs and
Rays draw and the derivative Looks fall back to Smooth with the Color sheet's note, baselines of the styles and of a
rotated and a near-floor view, the floor follows the center (2 float32 steps per pixel on the nominal canvas, never under
`SINE_MIN_SCALE`; the Julia views of the same type keep 1e-4) and stops link and wheel with the info card saying so, its
five places are above that floor at their own center and have thumbnails, and Sine Julia's own Dual button opens the plane
centered on L = 1 + 0.4i with Sine Julia in the second pane (and closes back to it). The floor was measured against a float64
iteration at boundary points (1500x1500 canvas): 0-3% off by more than 20 gray levels at |L| 1 to 1.3 from 1e-3 down, 5-6% at
2.4, and 4-15% at |L| 4.6 to 5, growing to 21% by 2e-5. `zoom-floor.spec.mjs` and `styles.spec.mjs` list the L-plane too; the
opening view and the five places are baselines in `app.spec.mjs`. The float64 oracle has views for it and for Sine Julia
(`lplane`, `lplane-fans`, `lplane-rim`, `sinejulia`; `node scripts/oracle-compare.mjs --views lplane,lplane-fans,lplane-rim,sinejulia
--styles smooth,bands,stripes,point,cross`): all within the gates, blurred difference 0.07-1.1 (Smooth 0.08 / 0.59 / 0.45 / 0.23).
`default-identity.mjs` does not list the sine family or the Magnets (it guards the fractals that existed before the styles work).

`dot-colors.spec.mjs` covers the coloring of the chaos-game modes (fern, Sierpinski
triangle, Sierpinski pentagon, Lévy C, Vicsek; 1.47.0): each picture spans several hues around its picked
color, picking another color moves the whole picture to it, a deep zoom stays tinted
(not gray or black), each mode has its own color (Green, Violet, Ice, Rose, Gold to start)
and a pick (Coral, which no mode starts in) changes only that mode, the toolbar pill (a gradient with one stop per
transform since 1.52.0, not the flat base color) and its name follow the mode, and
share links carry the mode's color (links from before 1.47.0 still open; the pentagon's link, m=pentagon,
round-trips its view, points and color, and a two-finger twist turns its view like the other dot shapes'). In White
(1.50.1) each transform takes its own brightness (dimmest 0.7 of the brightest) so the
address cue survives, and the nine chromatic colors keep their lightness. Their
baselines are `mode-fern`, `mode-sierpinski`, `mode-pentagon`, `mode-levy` and `mode-vicsek` in
app.spec.mjs (their toolbar row has the replay's Play and speed buttons).

`dot-replay.spec.mjs` covers the chaos-game replay of the five dot shapes (Play beside
the speed button in `#fernControls`; `createIfsView`'s `startReplay` in fern.js,
the button in teleport.js). Most checks run the replay on its manual clock
(`startReplay({ manual: true })`, moved by `fernView.replayStep(seconds)`, read with
`fernView.replayState`) with `ifsRandom` replaced by a seeded generator, so the same
jumps come every time; a few press the real button. The schedule (`replayJumpsAt`,
`replayTimeOf`) lasts 6 to 10 s at 1x (about 8.1 s), never runs backwards, has no lurch
where the slow jumps end and the pace ramps up, and the cap is at most 10 s. The
button is in all five rows with its labels (Play replay / Pause replay), toggles,
pauses with nothing moving, resumes and, after the end, starts over; the shared speed
button sets its speed, 4x taking about a quarter of the time; at 393 and 360 px the row
stays on one line, the buttons are 44 px tall, at least 32 wide and clear of each other,
in the order info, Play, speed, box zoom, Back; Enter and Space press it and Tab reaches
it (not in WebKit, which does not Tab to buttons); with reduced motion the buttons are
hidden; the depth rows' Play buttons are untouched. The picture starts as the empty
backdrop (no points counted), grows without thinning (lit pixels at nine steps from 3 to
100,000 jumps never fall more than a quarter) and ends as the normal picture: the same
light, address hue and 8 x 8 block means as a fresh normal render of the same count
(within 10% and 2.5 levels on the Sierpinski, pentagon, Lévy and Vicsek; within 60% and 8 on the fern,
which the normal render's 50,000 base points leave patchier at the top than the real chaos
game does), and the hand-off to the normal render changes under 12 pixels and 0.1% of the
light, with every point down so the normal render adds none. The first 60 jumps use the
transform the seeded number picks and land on its image to 1e-9, from the origin; the
default random is `Math.random` and two replays differ; the fern's four rules are used in
the ratios 1 : 85 : 7 : 7 (within 5 standard deviations over 20,000 jumps) and the other
shapes' by their weights; the dot is the chosen transform's color lightened a quarter
(and the ring of glow around it has its hue), the marks of the first jumps are their
transforms' colors, and the dot follows the picked color; the Sierpinski's three corners
carry rings in the slow phase with their centers left clear, and the Sierpinski pentagon's
five corners carry them too (`IFS_SYSTEMS[...].corners`; no other shape has any). The
pentagon's maps are checked directly: five maps of ratio 1/phi^2, no shear, the
corners clockwise from the top on the unit circle, neighbouring copies sharing exactly
one corner point and copies two apart clear of each other, and a seeded chaos game of
200,000 points filling the pentagon's bounding box without leaving it and leaving the
big hole in the middle (no point within 0.3 of the center). A zoomed and turned view is
framed first as Reset does and Back returns to it. A touch, a pan, a wheel turn, a
pinch and twist, an arrow key, another shape or mode, a new color, the points slider
and Reset each end a replay (also a paused one, after which Play starts over) and the
normal picture is back, all of it, with the button reading Play replay again; Save image
(`captureShareBlob`) ends it and saves the whole frame, not the partial one; the share
link does not change while it plays; and a device that falls behind the schedule ends at
the 10 s cap with the normal render finishing the picture. The points slider is the
replay's length when `startReplay` is called without options (it plays `count` points,
so its last frame is the normal frame); moving it ends the replay.

The same file covers the app's own Play, the Long run (`startDotRun` in teleport.js,
`REPLAY_LONG`, `IFS_STOP_POINTS` and `replaySchedule` in fern.js, `chaos-run.js`). The
default run (no options: 24 slow jumps, trail 6, fade 60, cap 10 s) is held to
`dot-replay-goldens.json`: the first 150 jumps of seeds 1 and 7 on all five shapes, every
point to the last bit, recorded before the Long run existed. The Long run is 100 jumps
one at a time with a trail of 20, then the ramp; its last slow gap follows from where it
stops (`replayGapLast`), it lasts 14 to 16 s at 1x on every shape (measured 15.1 to 15.5 s
in real time in Chromium and WebKit), its cap is 1.25 times that, and it stops at the
shape's own point (fern 500,000, Sierpinski and Vicsek 200,000, pentagon and Lévy 300,000,
never more than the slider's count), after which the normal render carries on to the
slider's count with no step in light, lit pixels, hue or 8 x 8 block means against the
chaos game itself carried to the same number of points. A run has a seed (1 to 999999,
`seededRandom`, a fresh one for each Play); the same seed gives the same jumps and
`ifsRandom` is not asked; the share link carries it as `sd` only after a run and while the
view is unchanged, an old link or a bad `sd` opens as before without a run, and opening a
link with `sd` plays that run after the first paint (not with reduced motion). The
counter (`fernView.runStats`, the `#runChip` over the canvas, the same two lines on the
info card with "Run N") is compared with an independent recomputation of the seeded
chaos game through the same view and the same 12 css px grid, on every shape: points are
every jump made (as many as the dots on screen, the first 12 included; they stay out of
the lit cells), lit cells and the reference cells match exactly,
coverage never falls and never passes 100%; `formatPointCount` has its table; the chip is
one line and inside the canvas at 360 and 393 px; a screen reader's one polite region
hears only the powers of ten and the end.

The app's run follows the view (`follow: true`, `replaySync`/`replayRebuild` in fern.js,
`touchDotReplay` in teleport.js): a wheel tick, tap, drag, pinch and twist, arrow key, Back, or a
resize does not end it (a default replay, the Shorts' and the tests', still ends as before; Reset, a new
color, the points slider, another shape, Save and Share still end any run). Every landed point is kept
in world coordinates (17 bytes: x, y as Float64 and the transform's index, from which the color follows;
8.5 MB for 500,000 points) and drawn again through the new view, so after a zoom, pan or twist the
picture is pixel for pixel what a run begun in that view with the same seed shows (tested on all five
shapes), with the counted points, the schedule's clock and the first points' transforms unchanged, and
`accepted`, the lit coverage cells and the reference cells equal an independent recomputation. While the
view keeps moving a run of more than 120,000 points draws every third to fifth point (each counting
that many) and the exact picture comes 160 ms after the last move; a paused run stays paused and is
painted at once. The hand-off keeps the redrawn counts, also zoomed 100x and 10,000x. The chip is at the
top of the canvas (clear of the welcome card, the compasses and, hidden, the open info card).

`solid-colors.spec.mjs` covers the ten solid colors of the twelve pattern shapes
(1.52.0). The table is append-only because share links carry the index: Green,
Autumn, Violet, Ice, Rose, Gold and White are still 0-6 with the same rgb, Blue,
Teal and Coral are 7-9, and the twelve shapes still start in their own colors. The
color menu lists the swatches in hue order (Rose, Coral, Autumn, Gold, Green, Teal,
Ice, Blue, Violet, White, `SOLID_COLOR_ORDER`; display only) for every shape's color
button, with only the current row checked; clicking each swatch of a curve (dragon)
and a dot shape (Lévy) sets that color's index (not its position), closes the menu,
changes only that shape's color and updates the pill's label; opening focuses the
checked row, the arrow keys (and Home and End) step the focus between the rows with
wrap-around and no longer pan the shape behind the menu, Enter picks and Escape closes
with the focus back on the button (Tab is not tested: where WebKit's Tab starts after
a click on the opener differs). On 393x852 the ten rows fit without scrolling; on
360x640 and the landscape 852x393 and 667x375, and at 1.5x and 2x text, the menu stays
on screen with no sideways scroll, opens with the checked row (the last, White) in
view and every row can be scrolled to (it scrolls on the landscape sizes). The pill
for every shape and every one of the ten colors: its first, middle and last stops
are the render's own (`curveRamp` at 0, 0.5 and 1 for the curves, one stop per
`ifsTransformColors` transform by hue offset for the dots, `kochShade` and
`hexaflakeShade` from the darkest level up to the picked color, the picked color
shaded for the tree with the wood first only in Green), it is a CSS gradient (vector,
so crisp at any pixel density) of 22x10 css px as before, and it follows a menu pick,
the curve shown and the dot shape shown. Share links: c=0 to c=9 build and parse back
to themselves for seven shapes, c=10, 11, 99, -1, 1.5 and x are rejected (the
hexaflake's parser is lenient, so it falls back to its own color), and links
with c=7, 8, 9 open on a curve and a dot shape. Every color lights over 500 pixels of
every shape. The dimmest part of every ramp (analytic, a WCAG luminance ratio against
the backdrop's center) holds floors for all ten colors: the curves 4.5:1 (Violet is
the lowest old color at 4.77; Blue 5.5, Teal 5.8, Coral 7.8), the dot shapes 4.0 (Violet
4.25; Blue 4.70, Teal 5.37, Coral 7.49), Koch's level-0 shade 2.5, the hexaflake's
outer levels 1.35 and the tree's darkest face 1.45. The floors of the drawn pixels are
in shape-finish, koch-generations and tree-hexaflake-palette, which iterate over all
ten colors; `hueTurned`'s chroma floors there are a little lower for Blue turned
toward cyan (it sits at the sRGB edge, like Green turned toward yellow).

`places-sheet.spec.mjs` covers the Places sheet (1.46.0): every place has a unique
id and an `icons/places/<id>.webp` thumbnail (`node scripts/render_place_thumbs.mjs
--missing` makes the missing ones; the thumbnails are committed), the sheet lists
every place once, grouped in the picker's order with a chip per group, a row is a
button that names the place and its depth, it opens from the picker's first row and
the info card's button and closes with Done, Escape, a tap on the fractal and the
other popovers (never resizing the canvas), the chips jump to a group under its
sticky title, a tap flies there (info card on, name shown on landing; a place on
another fractal starts from that fractal's whole-shape view; from a pattern mode
and from dual view it brings the fractals back; Back returns), the layout on a
phone (one column) and a desktop (two) and in landscape, and a baseline.

`palettes.spec.mjs` covers the per-fractal default palettes and the upright
Burning Ship (1.44.0). Palettes: every `defaultColormap` names a real colormap
and the table is what the app ships; a fractal opens in its own palette (also a
remembered one) until one is picked in the Color sheet, then the pick holds for
every fractal and Reset or the Default Look give the defaults back; a share
link's palette is exactly what it names and counts as a pick unless it is the
fractal's own; a place's `colormap` applies on the flight and never over a pick.
Burning Ship: the flag (`flipY`) is on for a plain pick, Reset and a remembered
view, off for everything else and for the Julia pane; the top of the screen is
-Im; screen-to-complex and back round-trips flipped and turned; the picture is
the old one mirrored top to bottom (also turned, and deep on the perturbation
path); the Julia pane doesn't depend on it; a tap in dual view sets c where the
finger is; share links without `fl` open as they always did (place, turn, palette),
`fl=1` opens upright and is written only when on; Surprise me from an old-link
view lands upright and Back restores the old view.

Three scripts back them, outside the suite because they take a few minutes
or need Python with numpy and Pillow:

- `node scripts/default-identity.mjs record|check`: the default style must
  draw exactly as before the styles work (with all 16 sharpening passes, as
  the suite pins them). It renders 29 states (every
  fractal type, the perturbation, Newton and Phoenix deep paths, dual view)
  and `check` fails on a single differing pixel against the reference
  recorded in `tests/baselines/identity/`. Every state pins Inferno, so the
  per-fractal default palettes don't touch it, and the two Burning Ship
  states recorded before 1.44.0 (`ship-open`, `ship-twin-ships`) ask for the old
  orientation (`flipY: false`, and the old half turn for Twin Ships): they prove the
  old path is pixel-identical, while `ship-open-upright`, `ship-twin-ships-upright`
  and `dual-ship-upright` have references of their own. Run it after any shader
  edit: a reshaped `escapeColor` in `PHOENIX_DEEP_FRAG_SRC` once changed 10% of a
  deep Phoenix frame, and the shader compiler is the only thing that knows.
- `node scripts/oracle-compare.mjs --styles glow,stripes ...` (`--flip 1` draws the
  Burning Ship views the way the app opens them since 1.44.0 and flips the picture
  back before comparing; the oracle's relief light follows. Measured for ship, armada
  and twinships (deep, perturbation) in Smooth, Glow, Stripes, Relief, Point and
  Cross: all within the gates, Smooth 0.25 / 0.62 / 1.55 blurred, the same as the
  old orientation): renders a view
  in the app and in a float64 reference (`scripts/oracle/oracle.py`, which
  reads the app's own palettes; it needs numpy and Pillow from the project's `.venv`,
  see `requirements.txt`, and the script uses it by itself) and compares them. The oracle
  samples the picture where the app does: the app's own 16 sub-pixel offsets on the same
  pixel grid, a LINEAR palette lookup like the LUT texture, and for the deep Mandelbrot
  views float64 perturbation around the center double the app draws around (straight float64
  from world coordinates rounded each sample's position by 0.01-0.03 px at 1e-12). What is
  left is float32 against float64 orbits in filament zones. Gates, set from what the seven
  styles measure against the oracle (Inferno; blurred difference 0.02-1.46 of 255 over the
  eighteen gate views, at most 1.46 and for Smooth 0.03-0.64; before these changes 0.08-1.93):
  every case needs the interior masks to agree on at least 99.5% of pixels (measured at
  least 99.8%) and the difference after averaging 8x8 blocks to be at most 2 of 255; the
  "calm" views (low iteration counts) also need a mean difference of at most
  2 (measured at most 0.83) and at most 1% of pixels off by more than 40 (at most 0.5%).
  Measured, all within the gates (blurred difference): Smooth 0.03-0.64, Bands 0.07-0.63,
  Glow 0.03-0.58, Stripes 0.10-0.72, Relief 0.02-0.48, Point 0.02-1.46 and Cross 0.06-1.12
  (Glow and Relief are not offered for Spider and the sine family and are not judged there).
  A view x style pair the app doesn't offer is skipped by the script itself (it asks the page's
  `styleDrawn`; the app draws Smooth there): Halo on the Burning Ship and Celtic views (ship, armada,
  celtic, twinships), and Glow, Relief, Paper cut and Halo on Spider and the sine maps. Before
  2026-12-06 those pairs were compared anyway and reported FAIL in every run, against the app's
  Smooth (investigated that day: every offered pair on those views was within the gates).
  Smooth's mean difference over those views is 0.06-4.00 (valley, the worst), seahorse 2.19
  and minibrot 0.84, from 0.64-10.55, 7.75 and 3.66. The deep views run the perturbation path against
  float64 perturbation. Point and Cross take a per-view range: the 2nd-98th
  percentile of the escaped pixels' trap distance, from a small probe of the
  view (`trapRange` in `renderer.js`), blended with the old fixed range (`trapRangeFor`:
  the fixed range while the probe's is as wide as it, the probe's once it is half
  as wide or less, so shallow views look as they always did). The oracle's
  `point` and `cross` styles use the same rule (`point_fixed` and `cross_fixed`
  keep the old ranges): over mandelbrot, valley, ship, rabbit, seahorse (4e-10)
  and minibrot (1.5e-12) with Plasma, Point measures 0.12-0.81 and Cross
  0.35-1.28 (blurred difference), all within the same gates; the five shallow
  trap baselines didn't change.
- `node scripts/style-bench.mjs ['setColorStyle({style:"glow"})']`: the
  headless time of one fully refined frame. Headless Chromium on a Mac's GPU,
  so only for "did Smooth regress" and "what does a style add", never a
  phone number.

`sw.spec.mjs` checks the freshness stamps `npm run stamp` writes: `sw.js`'s
`CACHE_NAME` matches the app files, and `package.json` and `index.html`'s
`?v=` queries carry the CHANGELOG version. It also checks that `APP_SHELL`
lists everything `index.html` loads and that the installed web app starts
offline.

`share-menu.spec.mjs` covers the share menu with plain behavior checks, no screenshots: opening it
starts a capture (a PNG the size of the canvas, for a fractal and for a pattern mode), the Share
button, Escape or a tap elsewhere closes it, Save image downloads a PNG named for the fractal, Copy
link copies the current share link (the clipboard is stubbed) and restores its label, and Share…
hands the image and link to a stubbed `navigator.share` and is hidden where there is none.

`corner-rules.spec.mjs` covers Corner Rules (`corner-rules.js`) with plain behavior checks, no
screenshots and no baselines: the dealer (never the rule on screen, every rule comes round), the picker
entry and the Another rule button, the rule's name in the chip and on the info card, the `ru` field of
the share link beside `sd` (bad values are the default rule), the Play run (every jump obeys the rule, the
seed gives the same jumps) and the twist. The sampler is held to the game itself, played from each rule's
own `allows` function and never from the compiled tables: the address tree only has pairs of digits the
rule allows (rule 3: no opposite pair), the sampler's distribution is within a game's own noise of
the game's (total variation distance, opening view and a zoom of 24), and its points are reachable under the
rule and cover what is, at the opening view and zooms to 16384, against an oracle that walks the address
tree by `allows` (with a control: another rule's oracle rejects the samples). A new rule must be added to
the spec's `IDS` (the first test checks it lists them all).

`scripts/test-visual.mjs` sweeps leftovers before and after each run and
never touches another session's live run (give concurrent runs their own
`PW_PORT`); it runs with stdin closed. What it sweeps: orphaned runners and
workers (parent pid 1), and this run's own test server (its `PW_PORT` only).
Playwright's browsers are swept only when no other Playwright run is alive on
the machine, because "parent pid 1" does not mean orphaned for them: WebKit's
helper processes are launched through launchd and have pid 1 as parent in a
live run, and Chrome's `chrome_crashpad_handler` always does (never killed).
Until then, stale browsers from an interrupted run wait for the next run that
starts when the machine is otherwise idle. The git
pre-push hook (`.githooks/pre-push`, turned on by `npm install`) runs lint on
every push and the whole suite only when the push carries a release tag
(`v*`, which `/release` pushes); `RUN_VISUAL=1 git push` forces the suite on
a branch push and `SKIP_VISUAL=1` skips it even for a tag. Between releases,
run the specs that cover what you changed (`npx playwright test
tests/visual/<file>.spec.mjs`). Failures leave diffs in
`test-results/report/index.html`.

## Checks outside the visual suite

Two safety nets for the ES-module layout; neither needs a browser or the suite.

- `npm run lint` also runs `scripts/check-duplicate-exports.mjs`: it fails when two
  of the modules `app.js` lists in `exposeForTests` export the same name (a
  declaration, an `export { a, b as c }` list, or a re-export `export { x } from`; a
  re-export counts as an export of the re-exporting file, as the hook counts it).
  `test-hooks.js` throws on the same thing, but only under automation, so without this
  check a duplicate first shows up as a page error in a spec run. It parses with
  espree, which eslint pulls in (not a direct dependency of this repo).
- `npm run smoke:scripts` (`scripts/smoke-store-scripts.mjs`, not part of lint, about
  two minutes) runs the build, thumbnail, store and preview scripts headless against
  a scratch folder and checks each exits 0 and wrote files of the right size:
  `build-www`, `render_thumbs` (a WebGL tile and an IFS tile), `render_place_thumbs`
  (two places), `render_look_thumbs`, `store-screenshots` (three shots, iPhone slot),
  `store-header` (both forms) and `make-preview --quick`. The scripts write there
  because they honor `SCRIPT_OUT_DIR=<folder>` (`icons/...`, `listing/`,
  `store-assets/`, `www/` and `ios/version.xcconfig` move under it), and the check
  fails if any of those real paths changed during the run. A step that times out has
  its own process group killed, nothing else. `-- --only=thumbs,store-header` runs
  some steps, `-- --keep` keeps the scratch folder. Left out: `release-ios.mjs`
  (needs Xcode and the simulators), `make-short.mjs` and `make-relief-video.mjs`
  (long video renders, not read for this check), and the measurement tools (`style-bench`,
  `oracle-compare`, `default-identity`). The scripts use fixed ports (9334, 8745,
  8746, 8750), so don't run it beside another session's run of the same scripts.
  Run it after a change to how modules load or are named (an export a script reads),
  to the store scripts, or to `tests/driver.js`.

## Baselines

The baselines are about 200 MB of PNGs, so they're git-ignored and stay
on this machine. Re-record a baseline only for an intentional change, and
look at it before trusting it. If the folder is lost, check out a commit
you know is good and run `npm run test:visual -- --update-snapshots=missing`.
GPU output differs between machines, so baselines from one Mac won't
match another.
