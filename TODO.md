# Roadmap

Now / Next / Later. Adding an item here isn't approval to build it (see CLAUDE.md).
Codebase work only; product and strategy notes are kept in a local,
git-ignored file.

## Priorities (re-ranked 2026-11-10 in the backlog grooming; not approved)

Ranked by what reaches users first, then cost and risk. The
2026-10-23 "no new fractal types" pause is still the rule for new modes
(it was not kept 1.66 to 1.70, when Spider, Magnet and the sine family
shipped), so fixes and polish come first (the reason: see STRATEGY.md).

Open, in rank order (the numbers are the 2026-11-10 ranks):

5. The mirrored palette option, the first step of the OKLCH palette item
   (the biggest visible color upgrade; toggle, seam stays the default).
9. Surprise-me additions: rare "golden" places, place of the day (small).
10. Places captions and themed groups (small; uses the sheet that exists).
11. Learn-more links (DONE 2026-11-21, `fce24a9`, 1.81.0; see Done) or the
    Minimap (medium; helps keep bearings on deep zooms). The Minimap is
    what is still open here.

Closed since the ranking (tidied 2026-11-30):

1. DONE 2026-11-15: real-iPhone check of 1.80.4 and 1.80.5 (the user's),
   including VoiceOver on the new canvas label and swipe zoom (the six checks
   are in the 1.80.5 Done entry); the user checked them on the phone with
   1.82.4 installed.
2. DONE 2026-11-16 (1.83.0, `8f5d2cf`): flights flashed in every style; they
   now blend frame to frame, and Reduce Motion dissolves (see Done). Since
   1.84.0 the blend is the Blur dive style (touch and hold the die); Full
   Motion is the default. The user checked 1.84.0 on the iPhone (2026-11-16).
3. CLOSED 2026-11-21 (user), one-finger alternatives on hold (see the
   Accessibility item). The VoiceOver check ran on the user's iPhone
   2026-11-20 (1.88.3): the toolbar no longer fades with VoiceOver or Switch
   Control on, the die no longer says "collapsed", and VoiceOver zooms through
   two invisible Zoom in / Zoom out buttons after the picture (the swipe on an
   invisible slider never worked on iOS, three tries; the slider stays but is
   unproven). The sheets take and return focus. Voice Control checked
   2026-11-21 (1.88.4): names, tap by name, numbers and Go all work; the
   Reset button showed two alternating names, now one short name, "Whole
   shape" (unreleased, no version bump by the user's call; the user rechecks). The "Mandelbrot" label over the picture
   is the invisible zoom handle's name, left as is; iOS opening its Numbers
   app on "Show numbers" is a system quirk, not the app. The user closed the
   pass 2026-11-21; the one-finger alternatives stay on hold.
4. DONE 2026-11-20: VoiceOver check of the toolbar buttons' size and spacing;
   every double-tap hit the button it was on (1.88.2), so no layout change.
6. DROPPED 2026-11-16 (user): no saved places in 1.x (see Explicitly
   rejected).
7. CLOSED 2026-11-20 (user): the Mandelbrot family keeps opening unrotated
   (see Explicitly rejected).
8. DONE: small UI polish. The accent color from the colormap (`997397b`),
   haptics at key moments (`b975abb`) and the first-run tour (1.82.0) are
   in; Copy image in the share menu was dropped 2026-11-30 (see Done and
   Explicitly rejected).
12. DONE 2026-11-20 (`4be8ade`): shake to roll the dice (see Done).

Taken off this list 2026-11-16 (user): Newton orbits near 0 finishing in
float32. Its note under Code-review leftovers was removed 2026-12-01 (user);
it comes back only if a view is found where it shows.

Done since the 2026-11-08 ranking: the compass reset race (1.80.0), the
chaos-game progress ring (1.80.1), sharper picker thumbnails (1.80.4), the
dot-replay "no run starts" waits (`acc6b35`), the canvas label, landing
announcements, alert banner and VoiceOver zoom (1.80.5).

Later, once the pause ends: Buffalo and Lambda (small each), Nova powers,
Newton polynomials, higher Multibrot (powers 2 to 6 shipped as the Multibrot
power slider, `be429f8`; Multicorn and powers above 6 are open), the L-curves
(Terdragon, Peano, Moore), then Lyapunov (larger). Big
bets, not scheduled: WebGPU renderer, native tvOS, 3D fractals
(first resolve the conflict with Deferred), deeper than 1e-30, tilted 3D
terrain, auto-dive. (Sine L-plane step 3, the perturbation deep path, is done:
`51a4612`.) Held:
AI-curated discovery, because it needs an external service and a
privacy-label change.

## Now

- [ ] Visual tests: picture and toolbar apart (user idea 2026-12-06; not
      approved to build). Most screenshot specs capture the whole page, so a
      toolbar change (the 2.0 bar: the Detail row, Info, Box zoom) makes every
      fractal baseline stale at once (26 re-recorded on 2026-12-06 with
      identical pictures). Instead: screenshot the picture alone, with the
      toolbar and corner buttons hidden (a test-only class, or a clip to the
      canvas, so the picture keeps its full-screen size), and test the toolbar
      in its own few specs (each layout and state once). Covers
      `toHaveScreenshot` specs and `scripts/default-identity.mjs` (its
      `#cornerBtns` idea). Check first that hiding the bar doesn't change the
      canvas size or the view, or every baseline changes once more.
- [ ] Revisit the Grayscale palette (user, 2026-11-10: "I may want to
      revisit grayscale"). It has a mid-grey stop, `[0.50, 150, 150, 150]`
      in `colormaps.js` (it was a straight black-to-white ramp up to
      1.80.0; the change came in with the 1.80.1 commit, `5644480`, and was
      never written up). Kept as is for now. Two specs model its ramp in
      their `grayOf` helper (`sine.spec.mjs`, `sine-lplane.spec.mjs`):
      change that helper with any change to the stops.

- [ ] Proposed order of work (a suggestion the user pasted 2026-10-23;
      status 2026-11-08: step 2 and step 3's Places sheet are DONE; the
      "no new fractal types" freeze of step 1 was not kept (1.59 to 1.70 added
      modes), so treat steps 4 to 6 as the live part; reorder freely). Existing items it
      touches: Minimap, Auto-dive/flyover, deep flights (reverted in
      1.40.3), the WebGL context-loss note, the Sierpinski/gasket pair.
      1. Stabilize: no new fractal types for about a month, weekly
         batched releases, experiments behind flags rather than shipped
         and reverted; first the real-device checks above. (The iPhone
         WebGL context loss: CLOSED by the user 2026-10-27; they reported
         it fixed 2026-10-24, and a read-only investigation that day found
         no loss recorded after 2026-10-16. The optional hardening it
         suggested was not approved or built: a "Reload graphics" button
         after a timeout if `restored` never fires, and an exact-step cap
         on Newton deep like Phoenix's.)
      2. DONE 2026-10-23 (`b7fb4a4`, see Done): `app.js` split along its
         section headers into plain scripts as a pure move, including
         `places.js`. `deepzoom.js` was checked 2026-10-24 and is already
         free of DOM and global state (it needs only `FTYPE` and
         `PHOENIX_P` from `configs.js`), so a Web Worker can load it with
         `importScripts`; the callers are still synchronous (item 5).
      3. An index of the ~100 named places, browsable by fractal and
         region, with thumbnails; tap to fly. Decided 2026-10-23: group
         by fractal only for now; region/type tags can come later. Entry
         point (decided 2026-10-23): a Places sheet, a bottom sheet like
         the Color sheet; places grouped by fractal with thumbnails, tap
         to fly. Revised 2026-10-24: NO new toolbar button; it opens from
         a "Browse places" button in the info card and a "Places" row at
         the top of the fractal picker. Design done (a read-only agent,
         2026-10-24): rows with a 64 pt thumbnail, name, depth in words
         and a "Dive" pill; a chip strip to jump between fractals; sticky
         headers; 1 column on phone, 2 on iPad/desktop; about 230 lines in
         a new `places-sheet.js`, about 1 day, 1.43.0. Decided by the
         user: picking a place turns the info card on; a place on another
         fractal flies from that fractal's whole-shape view (not its
         remembered view); sections follow the picker's order
         (`PICKER_LAYOUT`, regrouped in 1.44.1); commit the ~98 pre-rendered
         160 px webp thumbnails (about 0.5 MB, `icons/places/<id>.webp`,
         not in `APP_SHELL`) to the repo. DONE 2026-10-27 (`8f532b7`, 1.46.0,
         approved by the user that day): `places-sheet.js`, the picker's
         "Places" row and the info card's "Browse places" button, 98
         thumbnails (about 1 MB; `node scripts/render_place_thumbs.mjs
         --missing` renders new ones), `places-sheet.spec.mjs`. Nova has no
         places yet, so it has no section; a new fractal's places appear in
         the sheet by themselves once they are in `places.js`.
      4. The info card says "near X" between named places; the minimap
         (see Minimap); a one- or two-sentence caption per place, with
         established names kept apart from our own names. Later, name the
         actual bulb or minibrot on Mandelbrot.
      5. Deep flights: reference orbits computed in a worker, the next
         destination prepared while the viewer pauses on the current one;
         then the flyover as a tour (a playlist plus pause timing). Skip
         ambient drift and video export for now.
      6. Small IFS wins: an equilateral Sierpinski triangle, settle its
         overlap with the gasket, color the IFS modes by address through
         the palettes; the hexaflake (shipped in 1.42.0, rebuilt as exact
         hexagons in 1.43.0) after that, if at all.

## Next — discovery and delight
Help people find beautiful places, and give them more ways to see them.
Buffalo/Lambda first (quick win; Celtic is done, 1.16.0); distance estimation before zoom-to-minibrot.

- [ ] **Dive video (`v2-pro`, `src/render/dive-video.js`): measure the per-frame draw time on a real iPhone, then look for
      speed-ups** (user question 2026-12-17; not approved to build). Encoding is not the bottleneck: the export already
      renders offline and encodes with WebCodecs `VideoEncoder` (H.264) with backpressure; the draw dominates (Mac,
      1080x1920, 383 frames, 2 passes: 128 s). Steps: (1) log the draw ms per frame on the oldest supported iPhone for a
      1080p Normal dive to a deep target (the "deep 8K/dive timings" item is still open); (2) list which cases make
      `keyframesUnavailable` fall back to full draws and how common they are, and whether any can be allowed; (3) try
      fewer passes on fast mid-flight frames with the `#divepasses=N` flag. Anything that changes pixels needs the tier 3
      checks and a side-by-side look.

- [ ] **Translate the app's interface, Spanish first** (idea 2026-12-14; not
      approved. Spanish and French builds exist on the private 2.0 branches
      `v2-pro-es` and `v2-pro-fr` (the French one merged into `v2-pro`), not on
      main, and are not checked on a phone or the simulator; see STRATEGY.md
      "Localization"). One build holds
      every language and picks one at launch from the device language (the
      website from the browser's), English as the fallback.
      1. Move every visible string (`index.html` labels and screen-reader
         names, sheet titles, info card, tour, share menu, messages; fractal
         and group names) into one table per language.
      2. Rewrite the sentences built from pieces in code (info card depth
         line, "Custom: …" Look names, about 20 places) as whole templates
         with plural rules, so other word orders work.
      3. List the languages in `ios/App/App/Info.plist`
         (`CFBundleLocalizations`) only for languages that are really
         translated.
      4. Check layout with long words (toolbar, Looks grid, sheets) and add a
         small set of screenshot specs per language.
      Open: translate the 162 place names or leave them English at first;
      do it on 1.x or on v2. Share-link ids (`f=`) don't change.

- [ ] **Lit styles on Newton and Nova** (idea 2026-11-30, from a picture the
      user shared: a Nova-style zoom with satin shading, chains of beads along
      the basin edges, lavender, copper and steel). Newton and Nova keep their
      own coloring and take no Looks today. Give them a smooth convergence
      count: the step n plus a fraction from how fast |z_n − z_{n−1}| shrinks
      at the end, continuous across the bands as the escape-time smooth count
      is. Then Relief and Metal can light its gradient, as they do the
      escape-time count. A new `#ifdef` variant so the default Newton/Nova
      programs stay pixel-identical; a float64 mirror in the oracle; deep
      Newton (the fixed-point path) last, or never.
- [ ] Four ideas from reading jacobEwing/C-Mandelbrot (2026-11-29; ideas
      only, no code taken: that repo is GPL-3.0; not approved, not started):
  - [ ] **Escape-test shapes.** Besides the circle |z|² > R², let the escape
        test be a square (max(|x|,|y|)), a diamond (|x|+|y|), a cross
        (|x²−y²|) or the product x²·y², against a radius slider. Changes the
        banding into boxy or cross shapes on any escape-time fractal. A new
        `#ifdef` shader variant so the default programs stay pixel-identical
        (as the Multibrot power slider did); shallow zoom only, since the
        deep paths (perturbation, BLA) assume the circular bailout.
        Addendum 2026-11-30 (from the author's write-up, ideas only): a
        "foliage" test ||x| − |y|| < C, and **blended tests**: a weighted sum
        of two tests against one constant, e.g. 0.02·x²y² + 0.98·||x|−|y||
        < C (the weights mostly undo the two tests' different scales). The
        blend weight is one uniform, so a slider can morph one test's shapes
        into the other's, and an Ambient tour or dive video can animate it
        (no frame drawn twice and cross-faded). Some tests never fire along
        an axis (x²y² is 0 there), so they need the usual |z|² escape as a
        backstop or those points run to maxIter.
        Spiked 2026-11-29, on hold (spike code deleted 2026-12-03): the four
        shapes at R = 2 to 50 leave the set and its bright fringe unchanged
        and only reshape the faint far-exterior bands (scalloped for cross
        and product, boxy for square and diamond), near black in Inferno; the
        clearest case, diamond at R = 2, is a diamond outline around the
        whole set that is gone once you zoom in. Worth another look only as
        the blended tests above or with a bright banded palette.
  - [ ] **Re-iteration after escape ("depth").** When a point escapes, start
        the iteration again with the escape displacement (z − c) as the new
        c, up to N times, and sum the counts. A layered picture unlike any
        style now. A loop in the shader and a slider; shallow zoom only.
  - [ ] **XOR colour style.** Colour from the bitwise XOR of the escape
        displacement's x and y, scaled to integers: a blocky, crystalline
        texture. A new colour style (tier 3 checks, the float64 oracle
        mirror in `scripts/oracle/oracle.py`); check for shimmer at high
        resolution and in the hi-res export.
  - [ ] **An exported PNG carries its view.** Write the share-link text into
        a PNG text chunk (tEXt/iTXt) when exporting; opening the image in
        the app (drag and drop or a file picker on the web; Photos, Files
        or the share sheet in the iOS app) restores the view. The chunk
        survives AirDrop, email and Files, not apps that re-compress images.
        Writing is small (the export path builds the file); reading needs a
        file picker on the web and native import code in the app.
- [ ] **Triangle Inequality Average (TIA) colour style** (idea 2026-11-29,
      not approved, not started). Average over the orbit of where |z_n| falls
      between the triangle-inequality bounds of z_(n-1)² + c:
      t_n = (|z_n| − m) / (M − m), m = ||z_(n-1)|² − |c||, M = |z_(n-1)|² + |c|,
      blended between the last two averages by the smooth count's fraction,
      as Stripes is. Same shape as Stripes (variant 2: one running average per
      pixel, no derivative), so it can join that compiled program. Needs |c|
      (the Julia constant in a Julia view) and the map's own bounds:
      |z|² stays |z|² under the Burning Ship / Tricorn / Celtic folds; the
      Multibrot uses |z|^p; Phoenix adds |p|·|z_(n-2)| to both bounds. Tier 3
      checks, the oracle mirror in `scripts/oracle/oracle.py`, a Look and a
      sprite tile (`scripts/render_look_thumbs.mjs`), a share-link code.
- [ ] Move "Show whole shape" (`resetBtn` and the five vector-mode twins in
      `index.html`) off the toolbar into a "more" menu (user idea 2026-11-18;
      not approved, not started). It is rarely used. No such menu exists yet,
      so this first needs one: decide what else could live there (candidates:
      other low-frequency toolbar buttons) before building it for one item,
      or the toolbar slot just moves. Today the button calls
      `selectFractal(currentName, { fresh: true })` (`src/ui/teleport.js`);
      re-picking the fractal already showing keeps its view on purpose
      (`src/ui/modes.js`), so the picker can't stand in for it. Open: the
      first-run tour assumes the current layout, and the
      toolbar-height constants in `ios/CLAUDE.md` apply if the row changes.


- [ ] Turning Vicsek ("Vicsek clock", user idea 2026-11-05; not approved, not
      started). Inspired by a short r/fractals animation of the Vicsek cross
      (about 8.7 s, thin multicolored strokes on black, the whole pattern
      turning through an upright plus, a 45-degree X and in-between frames
      where the small crosses sit at a different angle from the cross they
      belong to). Source post could not be opened from here (reddit.com is
      blocked for every tool this session has); this reading is from eight
      frames of the saved clip only. UNVERIFIED: whether each level turns at
      its own rate (hour, minute and second hands) or all levels share one
      angle, and what the colors encode. Sketch: a level-by-level Canvas2D
      mode in the style of `hexaflake.js` / `pythagoras.js` (exact crosses,
      only what the viewport needs; 5^6 = 15,625 crosses at depth 6 is cheap
      enough to redraw every frame), not the chaos game in `fern.js`, which
      needs far too many random points to redraw at 60 fps. Each child cross
      is its parent turned by an extra angle theta, so level k sits at k*theta;
      a Turn slider and a play button animate theta (the pattern repeats every
      90 degrees, the cross's own symmetry) beside the existing depth slider.
      Twist, share link (`m=` key plus theta), picker thumbnail and
      learn-more row follow the conventions in CLAUDE.md. Open questions:
      a new mode next to the dot-shape Vicsek, or a Turn control on the
      existing one (the dots would need re-sampling each frame, so probably
      not); whether the cropped, drifting framing in the clip is part of the
      effect. Also check whether theta-turned children overlap at the
      default angles.

- Ambient auto-zoom, the autopilot and tours: merged into "Auto-dive,
  ambient zoom and tours" under Next (below). See also STRATEGY.md.

- Ideas from studying the open-source XaoS zoomer (2026-11-02; none approved,
  none started). XaoS is GPL v2 or later (checked: GitHub reports GPL-2.0) and
  this repo is all rights reserved, so use only the ideas and the published
  maths: write everything from scratch, never paste or port XaoS code (and
  treat its XaoSjs repo, which has no license, as off limits). What follows
  is a read-only agent's reading of the XaoS source, not checked line by line
  by me; the formulas especially must be confirmed from the published maths
  before anything is built.
  - (The pixel-probe autopilot and the tour-as-data ideas are merged into
        "Auto-dive, ambient zoom and tours" below; the seeded seamless
        palettes and "Shuffle colors" are merged into the "OKLCH palette
        work" item.)
  - [ ] "Inside out" plane mappings: render c = 1/w (or 1/(w+0.25), which
        gives infinitely repeating parabolic boundaries) by remapping the
        pixel coordinate before iterating; one pre-transform per pixel on
        existing formulas. UNVERIFIED whether it composes with the
        perturbation path (it would need the transform's derivative), so
        limit it to the shallow path first. Small to medium.
  - (The formulas XaoS ships that the app lacks, such as Spider, Manowar and
        the Magnets, are merged into the "More escape-time formulas" item
        under Next.)

- Ideas from reading the MIT-licensed fractal-garden project (read-only
  agent review, 2026-11-02; not approved, not started; the review is the
  agent's reading of their source, not checked line by line by me). MIT would
  require keeping their copyright notice in any reused code, which clashes
  with this repo's all-rights-reserved license, so take only the ideas and
  write everything from scratch.
  - [ ] Place captions and themed groups in the Places sheet (this is the
        "caption per place" idea in the atlas plan above, step 4): give each
        place one plain sentence saying what you will see (their examples:
        "Tiny branches repeat along the knot's edges", "Another tenfold zoom
        into the same spiral") and an "N× deeper" label (rows already show
        depth in words). They also group places by theme as well as by
        fractal ("Start wide", "Valleys and spirals", "Along the antenna");
        thematic groups may read better than grouping only by fractal, and a
        "same spot, tenfold deeper" pair is a nice device. Add `detail` (and a
        theme `group`) fields to the entries in `places.js` and show them in
        `places-sheet.js`; keep established names apart from our own invented
        names. Small.
  - [ ] A caption voice note for place captions, info-card text and the
        "Learn more" blurbs (their rules, which fit "passive delight, not a
        mathy nerdfest"): start with something the reader can see or try;
        short plain sentences; no lyrical filler and no generic "wow"; name
        the one discovery in a sentence; cut any fact that doesn't earn "huh,
        I didn't know that". Write it down in this file's workflow notes
        rather than CLAUDE.md unless decided otherwise. Small.

- [ ] Picker grouping and order (user question 2026-11-05). DONE 2026-11-05
      (`7e45413`, 1.68.1; 538 tests passed on webkit-iphone15 and
      chromium-desktop across the app, places-sheet, sine, magnet, spider and
      cold-open specs): Magnet I and II and Sine plane moved into the
      Mandelbrot family, Sine Julia into the Julia sets, family ordered
      classic first then by departure. STILL OPEN, not approved: splitting
      "More to zoom into" (Newton and Nova; Apollonian, Carpet and Gasket)
      into two titled groups, and the blurb wording for picker cards variant
      B. The proposal as first written: display only, in `PICKER_LAYOUT`
      (`fractal-defs.js`): Sine Julia is a single Julia set, so it belongs
      under "Julia sets"; Sine plane is a Mandelbrot-style map (dual view
      on) but of a different formula (z -> sin z + cosh c, not Sine Julia's
      z -> L sin z; see the item above), so it belongs with the Mandelbrot
      family, as
      would Magnet I and II (parameter maps too; unverified whether the user
      wants that long a family). Within a group the order is hand-placed with
      newer fractals appended (no per-fractal usage data exists in the repo),
      so a rule would be: the classic first, then variants by how far the
      formula departs (power, folds and conjugates, memory, then the newest).
      "More to zoom into" is a grab bag (Newton and Nova; Apollonian, Carpet
      and Gasket) that could split into two titled groups. Check first what
      `group: "julia"` and `dualParent` drive besides the picker, and that the
      Places sheet (sections follow picker order) and `app.spec.mjs` (each key
      appears once) still hold. Tier 2; patch bump. The blurbs are keyed by
      fractal, so a split needs no blurb change (variant B shipped 1.69.0).

- [ ] Code-review leftovers (2026-10-16; bugs 1-2, the info card and
      Phoenix's threshold were fixed in 1.35.1):
      - (The compass reset race is fixed; see Done.)
      - `teleport()`'s one-place branch is unused now that every fractal
        has 2+ places; kept for a future fractal with a single place
- [ ] WebGPU renderer (plan sketched 2026-10-16, not approved to build;
      chosen over a full Metal rewrite, which would split the code in two).
      Goal: faster deep zoom, no watchdog context loss, detail past 2000,
      one codebase for web and app.
      - Spike first (test page): is `navigator.gpu` available in iOS Safari
        AND the app's WKWebView? Phoenix hybrid / Newton fixed point as
        compute shaders vs WebGL's ~0.3 / 0.2 s; Mandelbrot perturbation
        with BLA; does double-float survive WGSL's compiler; do time-
        budgeted tile dispatches survive Bird's Eye at 8000. Go only if it
        runs in WKWebView and is clearly faster on the phone
      - Build: `createGpuRenderer` with createFractalRenderer's interface,
        WebGL kept as fallback (app supports iOS 15); port shaders.js to
        WGSL; tiled compute passes under a ~30 ms frame budget;
        quarter-res first pass; supersampling in a float accumulation
        texture; reference orbit in a storage buffer (no texture-width
        cap); BLA iteration skipping for the Mandelbrot family
      - Re-check preview snapshots, Save/Share readback (WebGPU canvases
        don't keep their frame), device-loss recovery; thumbnails stay on
        WebGL
      - Size: ~1000-1500 lines JS + ~900 WGSL; spike a few hours
      - Spike results 2026-10-16 (`scripts/webgpu-spike.html`, not
        committed; run in headless Chrome, Playwright WebKit (Safari 26.6),
        the iOS simulator and inside the app on the user's iPhone 15):
        - WebGPU works in the app's WKWebView on the phone (Apple adapter,
          compute shaders). The simulator's WKWebView returns no adapter
        - Double-float (Dekker and fma-based) collapses to float32 under
          WGSL everywhere: no cheap precision from WebGPU. Fixed point
          stays exact (100/100/99.9%)
        - Watchdog: all-exact Phoenix at phone size, which lost the WebGL
          context, finished in 2.7 s as 312 awaited 64 px tiles (slowest
          30 ms), device OK. Tiling fixes the crash class
        - Speed as tested is ~3x slower than WebGL (Newton fixed point
          685 vs ~220 ms full screen): per-tile submit+await overhead
          (~100 tiles), not GPU time (tile max 11 ms). Batch tiles per
          submit within a frame budget before judging speed
        - So WebGPU's case is stability and headroom (detail > 2000,
          heavier exact paths), not precision. Next if pursued: batched
          tiles, and BLA for the Mandelbrot family (also possible in
          WebGL)
- [ ] Rendering speed, depth and robustness (research 2026-10-20; full
      report, sources and scratch simulations in the git-ignored
      `docs/render-research-2026-10-20.md`; not approved to build). The
      timings below are the research's models, not phone measurements:
      measure each on the phone first (headless SwiftShader doesn't
      predict it). Rough order, cheapest first:
      - Phone telemetry (~50 lines): log GL extensions (`EXT_color_buffer_float`,
        `EXT_float_blend`, `KHR_parallel_shader_compile`,
        `EXT_disjoint_timer_query_webgl2`), shader link time, per-pass
        fence latency and WebGPU `adapter.features` on the iPhone. Decides
        most of the items below. BUILT 2026-10-22 (`diag.js`, tests in
        `diag.spec.mjs`): open the site with `#diag` (in the app, open
        `https://kmjohn1000.github.io/fractal-web/#diag` as a link), tap the
        "diag" pill, use the views that matter (deep Mandelbrot, Phoenix
        and Newton deep, a Glow or Stripes pick, a Surprise-me flight), then
        Copy or Share the report. Results 2026-10-22, iPhone 15 in Safari
        (not yet in the app; GPU ms are submit-to-fence, so up to ~4 ms
        late and including queueing):
        - Extensions: `EXT_color_buffer_float`, `EXT_color_buffer_half_float`
          and `KHR_parallel_shader_compile` yes; `EXT_float_blend`,
          `OES_texture_float_linear` and `EXT_disjoint_timer_query_webgl2`
          no (desktop WebKit has the first two, so desktop tests don't
          predict this). Fences work; a WebGPU adapter is present, with
          `shader-f16` and `timestamp-query` but not `subgroups`
        - Shader links: default variant 6-18 ms, Phoenix deep 393 ms the
          first time and 22 ms on later loads (Safari seems to cache the
          compile). The Glow/Stripes/trap variants warm up in parallel at
          0-1 ms of main-thread time and finish at 0 ms
        - Opening view (786x1098), per pass: Smooth 8, Bands 10, Glow 11,
          Stripes 11, Orbs 19, Rays 20 ms; a drag frame costs the same as
          a refine pass (Orbs/Rays live 17-18 ms, over a 16.7 ms frame)
        - Mandelbrot at 4e-10 (perturbation), per refine pass: Smooth 41,
          Stripes 51, Orbs/Rays 44, Glow 59 ms; 16 passes finish in ~0.7-1.0
          s. Another deep place measured 98 ms per pass, so cost varies by
          place, not by depth alone
        - Phoenix: float32 first/refine/live 60/39/20 ms; deep ~300-350 ms
          per pass, 4 samples (its refine median is a no-op artifact:
          passes after the 4th draw nothing)
        - Dual view: Mandelbrot pane refine 9, Julia pane 11 ms
        - Julia-set flights (Smooth, float32): 2117 live frames at 19 ms
          median, p90 22, max 25; no context loss. Whether the late-frame
          resolution drop was active wasn't logged then (labels now carry
          it)
        - What this changes: per-fractal shader variants are not worth
          building (links are cheap and warm up off the thread); a float
          accumulation buffer must be RGBA16F or ping-pong (no float
          blending); perturbation at 40-100 ms per pass is the cost that
          interior skip and adaptive supersampling would cut
        - In the app's web view (Release build 1.39.4, 13:14-13:16): the
          opening-view and drag numbers match Safari; first draws of the
          Glow, Stripes and Orbs variants cost ~50-100 ms more than in Safari
          (a one-off per style, small samples). Deep perturbation looked 3.8x
          slower than Safari's earlier figures, but Safari repeated right
          afterwards on the same phone gave 123 ms (Smooth) instead of 41, so
          the phone's state (probably heat) moves deep-view cost about 3x.
          Per pixel the app and Safari agree (155 ms on 786x1362 vs 123 ms on
          786x1098). Treat every absolute deep-zoom time above as a cool-phone
          best case: a warm phone takes 2-3.7 s to finish 16 passes at 4e-10
      - DONE 2026-10-22 (1.40.1): fewer passes on deep views. Deep-zoom
        passes (perturbation, Newton deep) now stop at 8 of 16 by default
        (`DEEP_PASSES`); Save and Share finish all 16 (`finishRefinement`).
        Judged by eye on an iPhone 15: 8 looked the same as 16 at Seahorse
        4e-10, Mini Mandelbrot 1.5e-12 and a deep Newton view; 4 was slightly
        grainier. Measured against 16 passes, 8 differs by a mean of 3.8-4.5
        levels at Seahorse (9-11% of pixels over 16 levels off) and 1.2-1.8 at
        Mini Mandelbrot. Halves deep refinement time (about 2.4 s to 1.2 s on
        a warm phone, 0.7 s to 0.35 s cool). `#passes=N` overrides it. Still
        open: 6 passes was never judged
      - Interior skip + variance-adaptive supersampling (~100-180 lines in
        `render`, `scheduleRefinement`, a mask pass): after pass 0 mask the
        interior; after pass 3 keep refining only where samples still differ
        by more than ~12 levels. Modeled work 51-98% of today's across five
        views. Output stops being bit-identical, so re-record the visual
        baselines. Related: the shipped interior skip (`7ff18e3`, see Done).
        TRIED 2026-10-22, DID NOT PAY (an opt-in `#adaptive` experiment,
        commit `122e20f`: 4 full samples, a 3x3-dilated stencil mask of the
        pixels whose 4-sample mean differs from sample 0 by more than 4
        levels, the other 12 samples drawn only under the mask). What was
        measured on the iPhone 15: the stencil test does skip work (a
        synthetic 50% mask of blocks of 8-128 px took 50% of the time, a
        10% mask 17%; single-pixel scatter only 83%); but the real mask keeps
        the expensive pixels. In a float32 spike the mask kept 7-45% of the
        pixels and the whole refinement still took 76-100% of full (whole
        set 94-100%, Elephant 80%, Spiral Cluster 76%, Seahorse 2e-4 92%;
        mean error 0.03-0.15 of 255, p99 1-2, worst pixels up to 47). In the
        app at Seahorse 4e-10 the 12 masked passes took 155 ms against 153 ms
        for an ordinary pass: no saving, though the mask keeps only 33% of
        the pixels there (Bird's Eye 25%, Mini Mandelbrot 27%, Rabbit Hole
        5%, Spiral Cluster 20%, Elephant 9%; the share barely moves with the
        threshold from 4 to 32 levels). Why: the pixels that still disagree
        between samples are the near-boundary ones, which also run the most
        iterations, so a third of the pixels hold nearly all of a pass's
        cost. The model that predicted 51-69% for deep views assumed a cost
        spread it didn't have. Gate was >=25% less refinement time on deep
        views: not met. Reverted in `fc14078` (the code is in history, `122e20f`)
      - Per-fractal shader variants (~60-100 lines in `link()`): `#define`
        variants compiled lazily, with `KHR_parallel_shader_compile` where
        present. Pass: pixel-identical output and >=15% faster pass or >=30%
        faster link on the phone. Phone telemetry (above) says links are
        6-18 ms and warm up off the thread, so only a >=15% faster pass
        could justify it; unmeasured
      - Fence-paced rendering (~80-150 lines): time each pass with
        `fenceSync`, adapt passes per frame (several cheap passes per
        frame, one strip per frame for heavy ones). The route to retrying
        Bird's Eye at 8000, together with multi-pass iteration state in
        float textures (+150-250 lines; see Deep-zoom engine). Test: 20
        zoom-ins at 8000 without context loss
        TRIED 2026-11-21 (spike branch `worktree-agent-a0797b6af4de56763`,
        `#fence`, not merged; the user's iPhone in Safari, fresh Safari for
        each run, Bird's Eye, 20 pinch zoom-ins): the pacing worked (every
        submission 23-70 ms, 300+ per run) and the context was lost anyway,
        at 4-10 zoom-ins, the same as the unpaced baseline at detail 8000;
        the baseline at detail 2000 survived all 20. So the loss is not
        long GPU submissions; it comes with the 8000 setting. Gate not met.
        Not built. Note for any phone test: force-quit Safari before each
        run, or leftover pages make every run fail sooner (that cost one
        misleading run)
      - Offscreen float accumulation buffer instead of
        `preserveDrawingBuffer` + `alpha:false` (~100-140 lines; the phone
        has no `EXT_float_blend`, so use RGBA16F, which blends, or a
        ping-pong pair with the average done in the shader). Enables
        the two items above and "Render past the screen edges"; touches
        Save/Share readback and the preview snapshot path
        TRIED 2026-11-21 (same spike, `#accum`): on the iPhone at detail
        8000 it lost graphics within 1-3 zoom-ins (the baseline took 4-10),
        its deep passes ran 500-990 ms unpaced, and the report logged the
        RGBA16F framebuffer going incomplete at the loss. No gain, so it
        doesn't pay by itself; "Render past the screen edges" would need a
        different route. Not built
      - Dynamic resolution during live float32 gestures, driven by frame
        time (~50 lines)
      - GPU chaos game for the point-based IFS modes: WebGL2 point splats,
        additive blend into RGBA16F (~150-220 lines; low confidence)
      - WebGPU spike v2: batch many tiles per queue submit (the first spike
        awaited every tile, which Apple's forums say costs 2-4x). Go only
        if Newton full screen <= 250 ms and all-exact Phoenix survives;
        otherwise shelve. WGSL has no f64, so 16-bit-limb fixed point
        stays the only exact path
      - Researched and not worth it at today's depth and 2000 cap: BLA /
        series approximation (0 steps skipped at float64, 0-25% at float32
        in a simulation of the app's own places), native Metal, threads /
        `SharedArrayBuffer`, GPU Mariani-Silver, wavefront compaction, f16
- [ ] Pre-rendering common changes (user idea 2026-10-21; the first two are
      part of the color-style speed fixes in progress, the rest not approved):
      - DONE (`70183b0`): warm the shader variants in idle time (when the Color
        sheet opens, or once the app is idle after the first frame): the Glow,
        Stripes, Bands and trap variants, and the Julia pane's variant when
        dual view is available, so the compile happens before the tap. One
        program per idle callback, or parallel compile with
        `KHR_parallel_shader_compile`; each variant is also drawn once (one
        fragment, pixel restored) so the GPU builds it before the pick. The
        first-pick hitch it targets (~50-100 ms in the app's first run) was
        re-measured 2026-10-22 on a fresh install (iPhone 15, 1.40.0 build
        297, cold shader cache): compile is free (0-1 ms, parallel) and the
        primes ran, but the first real draw of Edge glow, Stripes and Orbs
        still took 72-76 ms (Rays 18: it shares Orbs' program), against 8-20
        after. So the prime is unproven. To settle it: an A/B on the same
        cold cache with and without `primeVariant`, or prime with exactly
        the state of the first real pass (blend, color mask, attachments)
      - First launch after an install is slow: the default program linked in
        573 ms and the preview in 268 ms before the first frame (6-9 ms on
        later launches, cache warm), about 0.85 s extra on the launch screen,
        once per install. Measured on the same fresh install
      - Keep the old image on screen (scaled) until the first new pass of a
        style change or dual toggle is ready, rather than clearing to blank
      - Frame cache: the last 3-4 finished frames of the current view, keyed by
        style, palette, bands and shift, so flipping a style back is instant;
        cleared by any pan, zoom, rotation or detail change. Count the memory
        on the phone (frame size x 4 bytes each at dpr 2) before keeping it
      - Looks thumbnails that show the current view in each Look: tiny
        single-pass, quarter-resolution renders in idle time, only where the
        view is cheap (shallow zoom). Speculative full renders of other
        styles at deep zoom are out: a deep Glow pass costs about 200 ms in
        headless measurements and a frame is 16 of them, so they would
        compete with the live frame and drain the battery
- [ ] More escape-time formulas: Buffalo, Lambda, the Mandelbrot-family
      variants and the formulas XaoS ships (merged 2026-11-02 from three
      items: "New escape-time types: Buffalo, Lambda", "More Mandelbrot-family
      variants beyond Buffalo/Lambda" and the XaoS formulas bullet; none
      approved; Celtic is done, see Done). Single-state iterations reuse the
      shared shader, perturbation and supersampling pipeline with no
      structural changes: each is a small `ftype` branch. Check which ones
      perturbation can handle (abs-folds need `diffabs`) before promising deep
      zoom, and note that a new fold type would silently inherit Celtic's
      derivative in the Edge glow and Relief Looks unless it gets its own
      branch in `glowStep`. Candidate formulas (mostly unconfirmed: check each
      against a published source, never against XaoS's or anyone's code,
      before building) and a comparison render are in the local
      `docs/mandelbrot-variants/` (2026-10-20):
      - Names listed before: Buffalo, Lambda, Heart, Feather, Perpendicular
        Buffalo and Ship, Mandelbar variants.
      - A 2026-11-02 review (read-only agent, partly single forum source, the
        expansions below are its own): Buffalo = the Mandelbrot step with the
        absolute value on both parts, (|x^2 - y^2|, 2|xy|) + c, sign
        UNVERIFIED, check against a rendered reference; Perpendicular Burning
        Ship (x^2 - y^2, 2x|y|) + c; Perpendicular Buffalo (|x^2 - y^2|,
        2x|y|) + c; the Perpendicular Mandelbrot is described differently by a
        second source, so build the Ship first. Higher Multibrot powers are
        merged into "Higher-degree Multibrot and Multicorn" below (powers 2 to
        6 shipped as a slider, `be429f8`).
        Heart, Simonbrot and Feather had no verifiable source.
      - From the XaoS source (agent's reading; ideas only, GPL, never port
        code): Manowar (z(n+1) = z(n)^2 + z(n-1) + c; Phoenix-shaped, so the
        existing `zPrev` path could carry it once `PHOENIX_P` is per config),
        the three Barnsley fold fractals, and odd ones (trice, Catseye,
        Beryl, Octo). Lambda's roles for z0 and c were unclear to it (Lambda
        is z -> c z (1 - z)). Spider and Magnet I and II, also on that list,
        shipped (1.66.0 and 1.67.0).
      - The user chose Magnet, the sine family and Spider on 2026-11-04
        after seeing CPU mock-ups (not in the repo); they shipped in 1.66.0,
        1.67.0, 1.68.0 and 1.70.0 (Lyapunov, also chosen, is still open
        below). Manowar (a five-armed star when zoomed at 0, 0) was not
        chosen and stays here. Still low priority: the exponential family
        (the mock-ups were mostly flat color fields, only 0.5 e^z showed
        structure), fractional and negative powers (no perturbation, shallow
        only).
- [ ] Nova for other powers: Nova², Nova⁴, Nova⁵, Nova⁶ beside the current Nova
      (user idea 2026-11-02, prompted by a Reddit post giving the general
      form z -> z - R (z^n - 1)/(n z^(n-1)) + c, z0 = 1, c = the pixel, n from
      2 to 6, R a complex "relax" value; not approved, not started). The app's
      Nova is the n = 3, R = 1 case (`renderNova`, `shaders.js` ~556-600: the
      cube is hard-coded; the Nova config already carries `power: 3`).
      A CPU mock-up of the same rule (not in the repo) reproduced the app's
      crescent at n = 3 and showed distinct shapes for the others on a wide
      view: n = 2 is a vertical crescent with two bulbs, n = 4 to 6 have more
      lobes and rings around the origin, all mostly empty at the wide view, so
      each needs its own default view found by exploring. Build: generalize
      the step to `((n-1) z + (1/z)^(n-1)) / n` by repeated multiplication
      driven by `u_power`; a config key per power (new `f=` ids, never
      renamed), a default view, a few places and a thumbnail each; Nova stays
      float32 only (no deep zoom path, `NOVA_MIN_SCALE` in `deepzoom.js`).
      Open design questions: four more picker entries, or one Nova entry with
      a power chooser (the interface is meant to stay small); and a complex
      Relax value R, which the same rule allows but which adds controls the
      user was unsure about.
      Conventions (a web search, 2026-11-02; third-party pages, check Ultra
      Fractal's and Wikipedia's own pages before quoting): the formula is Paul
      Derbyshire's Nova, named by Damien M. Jones; Ultra Fractal's "Nova
      (Mandelbrot)" defaults to exponent 3 and start value 1, and Wikipedia
      says the Mandelbrot variant starts at a critical point of the Newton
      step, which for z^n - 1 includes the root z = 1 for every n, so
      starting at 1 is valid for all powers. So "Nova" in the picker is
      already the conventional exponent-3 Nova; the new ones would be named
      by power (Nova², Nova⁴ …) like Multibrot³.
      Fractional powers (CPU mock-up, principal branch): they render and
      morph smoothly between the integer shapes (n = 2.25 and 2.5 grow out of
      n = 2, 2.75 looks like n = 3, 3.25 and 3.5 are n = 3 with a black seam
      along the negative real axis, the branch cut). They need a polar power
      in the shader (log, exp, atan) instead of repeated multiplication. More
      interesting as a slow morph animation than as separate entries.
- [ ] Newton for other polynomials (user asked 2026-11-04 to make sure this
      is tracked; it was not, only "Nova for other powers" above is; not
      approved, not started). The picker has Newton z³ only (`FTYPE.NEWTON`).
      Candidates: z^n - 1 for n = 4, 5 and 6 (more basins, n-fold symmetry),
      and z³ - 2z + 2, Newton's own example, whose step has the 2-cycle
      0 <-> 1 (checked by hand: N(0) = 1, N(1) = 0). Build: generalize the
      cube in the Newton shader to a repeated multiply driven by a power
      uniform, or to a small coefficient list for non-binomials; check how
      the three roots are colored today and what the basin coloring needs for
      n roots; Newton's deep path is exact 16.48 fixed point (1.33.0), so
      each polynomial needs its own check of the floor. Open design question,
      as for Nova: more picker entries, or one Newton entry with a
      polynomial chooser (the interface is meant to stay small).
- [ ] Higher-degree Multibrot and Multicorn (user, 2026-11-04: "record as a
      possible todo"; not approved, not started). Multibrot z^n + c and
      Multicorn conj(z)^n + c for n = 4, 5, 6 and up. Tricorn is the n = 2
      Multicorn and Multibrot³ is n = 3 today. Multibrot z^n + c is DONE for
      n from 2 to 6 as a power slider on Multibrot³ (`be429f8`, 2026-11-25;
      see Done): powers other than 2 and 3 use a separate `FRACTIONAL_POWER`
      shader program and have no deep zoom (floor 5e-5). What is left: powers
      above 6, deep zoom for powers off 2 and 3 (needs a repeated-multiply
      loop and a binomial perturbation step in `stepOrbit` in `deepzoom.js`;
      it looks feasible, unverified), and Multicorn. This also answers the
      older "powers 8, 9, 10" requests (merged here from "More escape-time
      formulas", 2026-12-07); the slider's range stops at 6. Multicorn is the
      Tricorn branch with the same generalization, and its deep zoom needs
      the conjugate handled in the perturbation step (unverified). Could
      start shallow-only. New `f=` ids (never renamed), a default view, a
      thumbnail and a few places each.
- [ ] Lyapunov fractals, the one left of the four the user chose on
      2026-11-04 after seeing CPU mock-ups (a throwaway script, not in the
      repo; 320 px panels, plain iteration-count colors). Spider, Magnet I
      and II and the sine family shipped (1.66.0, 1.67.0, 1.68.0, 1.70.0; see
      Done and the CHANGELOG). Not approved to build, not started. The maths
      is standard and was checked against the formulas in a local copy of an
      archive of Fractint formula files (read for the definitions only,
      nothing copied). Needs, per the feature conventions: two-finger twist
      (free for WebGL types), a picker thumbnail (`render_thumbs.mjs`), a row
      in the local `docs/learn-more-links.md`, new `f=` ids (never renamed),
      a default view and a few places. Float32 only (no perturbation), so it
      gets a zoom floor like the other non-Mandelbrot families.
      - Lyapunov fractals: the logistic map x -> r x (1 - x) with r taken
        from a sequence of A and B (A = the x axis value, B = the y axis
        value), exponent = the mean of log |r (1 - 2x)| after a warm-up (the
        mock-up used 60 warm-up and 150 steps, x0 = 0.5), colored by the
        exponent (negative: warm palette; positive: dark). A different class
        from the escape-time fractals, a per-pixel loop with a log in it, so
        the cost on a phone is not verified. Mock-up on [2, 4] x [2, 4]:
        sequences AB, AABAB and BBBBBBAAAAAA are lava-like flowing structure
        with bright cross-shaped hot spots; the last two are the best. The
        Looks (orbit traps and so on) do not apply, palette only. Open: how
        to offer the sequences (presets as picker entries, or one entry with
        a sequence chooser) and which window each opens on.
- [ ] Phoenix places not added (the per-fractal blurbs shipped in 1.69.0 as
      `PICKER_BLURBS`; per-place captions are the "Place captions" item
      under Next; Surprise me covers every zoom fractal, `7155a63`, see
      Done). Phoenix research leftovers:
      Rising Phoenix (0.06, 0.706, s 1.25, rot π/2: the whole upper lobe,
      small in dark space) and Twin Curls (-0.112, 0.475, s 0.1: two big
      flat blobs); Phoenix zooms to about 1e-13 (`PHOENIX_MIN_SCALE`, 1.64.2; 1.34.0 added its
      deep path), not the old 1e-4
- [ ] Bird's Eye at full detail. The place itself is back in 1.32.2,
      landing locked at 2000 (user: worth keeping without the higher
      iterations); at 8000 its black eye resolves into a spiral. Built in 1.32.0
      (`69f61ff`: log slider to 8000, flushed strips above 2000, 2D
      orbit texture, context-loss reset) and ROLLED BACK in 1.32.1
      (`7f1fb72`) on 2026-10-16: on the user's phone, zooming in ended in
      "WebGL context lost". Strips + flush didn't keep the GPU safe.
      Before retrying: reproduce on the phone, find what actually
      triggers it (one pass's length, memory, or refinement passes queued
      back to back with no yield), and consider multi-pass iteration
      instead of one long loop per pixel. Multi-pass iteration (the
      "maxIter past 8000" item, merged in here 2026-11-10): one draw looping
      10⁴–10⁶ times needs per-pixel state (z, dz, reference index) saved in
      float textures between passes, and a 2D reference-orbit texture (the
      dual view's orbit row is 2*(maxIter+1) texels; iPhone's
      MAX_TEXTURE_SIZE is 16384). It is step 1 of the "Deep-zoom order"
      item under Later.
      PHONE TEST 2026-11-21 (the user's iPhone 15 in Safari, fresh Safari
      for each run, Bird's Eye, about 20 pinch zoom-ins a run): the trigger
      is the work one draw does on a pixel. One draw at 2000 with the
      shader's loop compiled to 8000 held (about 29 zoom-ins), so the
      compiled bound is not it; one draw at 3000 held once (about 29);
      one draw at 4000 lost the context, as 8000 always has. With the
      iterations split over draws, each pixel's state kept in float
      textures between them, 8000 held in every run: at 1000 a draw
      (about 23 zoom-ins) and at 2000 a draw (about 28 and 22). So
      multi-pass iteration is the route, with no draw iterating a pixel
      more than about 2000 times. Cost on that phone: about 0.9 s a pass
      at 8000 and 2000 a draw, with one bounded draw submitted at a time
      behind a fence so the page is never blocked, against about 0.27 s
      for today's one draw at 2000. Also measured: the float32 deltas give
      about 91% of sampled pixels the exact count at Bird's Eye at 8000
      (98% at 2000), in one draw or many; the rest fall in the speckle.
      Not tried: any other device, the app's web view, a long hot session
- [ ] Playful Surprise-me ideas (same research, 2026-10-15):
      - Top 3:
        - Rare "golden" places drawn about 1 in 15 taps, with a gold "Rare
          find" line and a local found-count. (S)
        - Long-press the die for "Anywhere": a random fractal, then a
          random place. Needs a VoiceOver alternative. (M)
        - Place of the day, picked from a hash of the date, so everyone
          gets the same place with no server. (S)
      - Others:
        - A rolling die icon during the flight
        - "Looks like…" subtitles
        - Haptic ticks per 10× of zoom
        - A secret place after 7 quick taps (an App Review rule applies:
          see STRATEGY.md).
        - A rare wrong-way "oops" dive
        - A per-place suggested colormap (never override silently)
        - A "Where am I?" guessing game
        - Tour mode
        - A spin-locked dive whose spiral appears to freeze
        - Vicsek "you rolled a five" joke, if patterns ever get a die
- [ ] Surprise me for the Patterns category — PARKED by the user
      2026-10-14. Research done (contact sheet was
      patterns_surprise_contact_sheet.png in a session scratchpad, not
      kept). Recommendations, all as share-link hashes (r in radians):
      - Do — Pythagoras tree at depth 12: Spiral Arm
        `#v=1&m=tree&x=-2&y=1.5&s=1.5&r=0&cm=Inferno&c=0&dp=12`, Canopy
        Crown `x=0&y=3.5&s=0.6`, Mosaic `x=-1.3&y=3.3&s=0.6` (same dp=12)
      - Do — Lévy C curve: Lace Rosette
        `#v=1&m=levy&x=-0.25&y=0.25&s=0.2&r=0.7853981633974483&n=1000000&c=0`,
        Lace Window `x=0.75&y=0.8&s=0.17&r=0`, Fine Lace
        `x=0.75&y=0.903&s=0.06&r=0` (Lace Dome `x=0.75&y=0.85&s=0.2` was a
        near-duplicate)
      - Do, weaker — Barnsley fern (n=1000000&c=0): A Frond Is a Fern
        `x=-1.25&y=2.7575&s=1.7533&r=0.8942`, Fern in a Fern in a Fern
        `x=-0.692369&y=1.7998145&s=0.1773&r=2.5475`, The Endless Tip
        `x=2.64934&y=9.96448&s=0.008163&r=-1.881`, Frond Lattice
        `x=0.6&y=5.0&s=1.5&r=0`, Where Fronds Meet `x=0.2&y=1.5&s=1.2&r=0`,
        Frond Row `x=-1.0&y=2.4&s=0.8&r=0.8942`. The self-similar ones look
        like the opening view
      - Maybe — arrowhead One Continuous Line
        `#v=1&m=arrowhead&x=0&y=-0.86&s=0.04&r=0&cm=Inferno&c=5&dp=11`;
        Gosper Coast `#v=1&m=gosper&x=-0.3&y=-0.85&s=0.12&r=0&cm=Inferno&c=4&dp=6`
      - Skip — Koch, dragon, Hilbert, Sierpinski triangle, Vicsek, random
        depth/color/rotation combos (close-ups look like the opening view)
      - Cost ~120–150 lines: a separate PATTERN_DESTINATIONS list (vector
        views have their own view objects, not mainState), a flight helper
        shared with teleport(), cancel wiring on the vector views' gestures,
        a Surprise me button in the pattern control rows, HUD place names.
        Phone performance of 1M-point fern/Lévy frames mid-flight unverified
- [ ] More Looks (user, 2026-10-22; none of the open ones is approved to
      build). Nine Looks are shipped: Default, Edge glow, Stripes, Bands,
      Orbs, Rays (1.40.0), Relief (1.41.0), Halo and Paper cut (1.60.0); the
      orbit traps work at any depth (auto-range, `99712fc`). Open candidates:
      Ink / Blueprint, Glow plus Stripes, Angle / Hue, Binary decomposition,
      Triangle-inequality average (its own item above), interior by cycle
      length, colorway recipes
      (Edge glow on Hot, Ice and Neon), Contours / Topo (and Engraving),
      Gloss (Chrome needs work, Pearl), Pixel, Clay, and the less developed
      ones (Halftone, Compass, Ripples, Neon, Gems, Watercolor, Haze, Looks
      for the pattern modes). Cathedral did not work in its mock-up. The
      research, every contact sheet, the verdicts, costs, the float32 and
      depth findings and the checklist for adding a style are in the local,
      git-ignored `docs/coloring-styles/README.md`; start there.
- [ ] Palette follow-ups after the curated defaults and the upright Burning
      Ship (1.44.0, see Done): no Surprise-me place names its own palette yet
      (the `colormap` field and its tests are in; pick by looking at each
      place); the Default Look's tile swatch is the Inferno picture, so on
      the seven fractals with another default palette it shows Inferno while
      applying that fractal's own (a per-fractal swatch, or a neutral one);
      phone check of the upright Ship: done. The user ran 1.44.0 on an
      iPhone 15 on 2026-10-24 and said it looks good, and on 2026-10-27
      confirmed the Burning Ship is fine after testing it
- [ ] Minimap: small inset of the whole fractal with a marker for the
      current view, so deep zooms keep their bearings. Render the overview
      once per fractal/colormap into a small texture; at deep zoom the view
      rectangle is sub-pixel, so draw a marker/crosshair at the center
      instead of the rectangle. Respect rotation. Show/hide rule (user,
      2026-10-13): visible only while you're moving (pan, zoom, rotate) and
      fading out once you stop, like the rotation compass. Mocked up
      2026-10-13 (96px frosted inset, bottom-right; box marker, crosshair
      when deep); not yet approved. Open: depth cue past ~1,000×, Julia
      pane in dual view, non-Mandelbrot fractals, what tapping it does
- [ ] Check (unverified bug): `AppDelegate.configurationForConnecting`
      hands `SceneDelegate` to every scene role, so on iOS 16–26 AirPlay
      Screen Mirroring may put a second, non-interactive copy of the whole
      app on the TV instead of a mirror. Try it with the Mac as the AirPlay
      receiver
- [ ] Native tvOS app (asked 2026-10-14): the tvOS SDK has no WebKit, so
      Capacitor can't target it. It would be a separate Swift + Metal app
      (port shaders.js to Metal, the reference orbit and cell rebasing to
      Swift; MetalFX for 4K upscaling), driven by the Siri Remote (no
      pinch or twist): an ambient tour app. Few thousand lines, and every
      new fractal gets built twice. Only if a TV mode gets used (see STRATEGY.md)
- [ ] Auto-dive, ambient zoom and tours (one item, merged 2026-11-10 from
      "Zoom to nearest minibrot", the old Auto-dive, the user's Ambient
      auto-zoom idea of 2026-11-03 and the XaoS autopilot and tour ideas;
      none approved; decide the design once, not three times). A hands-off
      mode where any touch stops it, with drag to steer. Variants:
      - Zoom to the nearest minibrot: needs distance estimation to pick the
        target. The Mandelbrot family reaches about 1e-30 now (1.62.x), not
        the old ~1e13, so a dive has far more room.
      - Ambient endless zoom (Mandelbrot only to start): loop a Misiurewicz
        point by wrapping scale and rotation by its self-similarity factor
        (the point's multiplier, a complex number: its modulus is the scale
        step, its argument the rotation step), with the center in plain
        double precision, so the zoom never reaches the float64 floor.
        UNVERIFIED: the math is from memory and untested; prototype one
        point first (for example c = i, whose multiplier comes from the
        derivative along its preperiodic orbit; derive it, then check that
        the frame after a wrap matches the frame before it to a few pixels).
      - Pixel-probe autopilot (from the XaoS study; XaoS is GPL, so write it
        from scratch, ideas only): look at the image just drawn, try random
        small windows (about 5x5 px), pick one that mixes inside and outside
        pixels, keep zooming toward it, search near the last target so it
        doesn't turn sharply, re-pick at random intervals, zoom out when
        nothing qualifies, reset at the precision limit. It follows the
        boundary and never settles on a minibrot. Needs a small
        low-resolution probe pass in `renderer.js` read back a few times a
        second (iPhone readback stalls are the risk), a new file feeding
        `teleport.js`'s `zoomPath`, a frame cap and pausing when hidden.
      - Tour as data: a list `[{ place, flightMs, dwellMs, caption }]` played
        through `teleport.js` with the named places as the playlist,
        borrowing XaoS's dwell and ease-in-out speed profile only (the app's
        flight path is already smoother). A dev-only "record my flights"
        button could author tours. Pairs with "Flight time and detail
        during deep flights". Skip video export for now.
      Also a "flyover" (user idea 2026-10-14): a tour between Surprise-me
      places, or an ambient drift along the boundary.
- [ ] Home Screen quick actions, what is left: "last view" and "random
      colormap" (the Surprise Me action shipped, `0b27fc2`, see Done). Swift
      in the app/scene delegate plus a hook into the web app
- [ ] Toolbar touch targets at phone width (found 2026-11-08 on an iPhone 15
      with VoiceOver; the double-tap on "Choose fractal type" landed on the
      "detail" slider and the "Choose colors" button). Measured in headless
      Chromium at 393 x 852 pt: the fractal-type and colour buttons are 40 x
      44 pt (Apple's minimum is 44 pt), 3 pt apart (`#fractalControls`), and
      the "detail" slider's 44 pt-tall box (y 760 to 804) overlaps the
      triangle button's top-right corner (y 801 on). In landscape (852 x 393)
      the buttons are 44 pt and the gap is wider. Fix: 44 pt buttons at phone
      width, a wider gap, and a slider box that stops above the button row.
      Check on the phone with VoiceOver: double-tap each button; a layout
      change, so tier 2 with a patch bump. Related: the accessibility pass below.
      PARTLY DONE 2026-11-08 (shipped in 1.80.1, `5644480`): the buttons now sit above
      the slider's box (`.control-row .iconBtn { position: relative; z-index: 1 }`),
      so the overlap no longer takes taps. 44 pt buttons are not possible at
      393 pt: nine or ten of them do not fit one row, so they stay about 40 pt
      wide. Still open: whether the 40 pt width and 3 pt gap are enough with
      VoiceOver (check on the phone); wrapping the row or dropping a button is
      the only way to 44 pt.
- [ ] Accessibility pass, what is left after 1.80.5 (see Done: the canvas
      label, the landing announcements, the alert banner, the VoiceOver zoom
      and the sheet focus are built and specced). Open: run VoiceOver and
      Voice Control over the app on the phone (the user's; the six checks
      are in the 1.80.5 Done entry), then the items below
- [ ] One-finger alternatives: double-tap to zoom in, a one-finger way to
      zoom out, and a rotate control that doesn't need a twist. Box zoom is
      the only one-finger zoom today, so keep it until these exist.
      Idea (user, 2026-11-15): box zoom as a gesture on the picture instead of
      a toolbar button. A plain one-finger drag already pans, so it needs its
      own start: double-tap-and-hold then drag (Maps-style; up/down zooms
      continuously instead of drawing a box), or a long-press then drag to draw
      the box; on a Mac, Shift-drag (or Option-drag) draws it. Removing the
      button frees a toolbar slot. Needs the user's choice of gesture first.
      On hold (user, 2026-11-15: "hold on that for now").
- [ ] Website only: try dropping `user-scalable=no` and `maximum-scale=1` so
      visitors can enlarge the page; check on an iPhone that gestures still work.
- [ ] A release runs the same gate three times (user, 2026-12-01: "look
      into that"; to do after the 1.81.1 release, not started).
      `npm run test:release` is 2,448 tests, about ten minutes, and `/release`
      runs it before the bump, again after the stamp, and the pre-push hook
      runs it a third time on the `v*` tag, on the commit the second run
      just passed. Idea: have the wrapper record the commit (and the tree's
      state) of a run that passed, and let `.githooks/pre-push` skip the
      suite when the tagged commit is that one and the tree is clean; say so
      in the hook's output. Check first that nothing between the second run
      and the tag can change what is tested.
- [ ] An iPad setup in the visual suite (spiked 2026-12-01, not approved to
      build; the spike's branch, worktree and baselines were deleted
      2026-12-02, its whole change is below). Project `webkit-ipad13`:
      Playwright's iPad Pro 11 flags at 1032x1376 (the 13" store size at
      dpr 2), one line at the end of `projects` in `playwright.config.mjs`:
      `{ name: "webkit-ipad13", testIgnore: /sw\.spec/, use: { ...devices["iPad Pro 11"], viewport: { width: 1032, height: 1376 }, screen: { width: 1032, height: 1376 } } },`
      One full run: 1,196 of 1,203 passed, 2 skipped (the same two as the
      iPhone setups), 18 minutes, 276 baselines recorded (since deleted:
      record them again). Left to do:
      - `flight-blend.spec.mjs` dual overlay cover check: in `overlay()`,
        the `over:` test's `Math.abs(v) < 0.5` becomes `< 1` (a half-pixel
        pane height on the tall screen; rerun on the two WebKit phone and
        tablet setups only)
      - `penrose.spec.mjs` zoom test: 92,076 triangles against a budget of
        80,000 at zoom 1000. A test limit tuned for smaller canvases, or a
        real cost on a 13" iPad: not measured
      - `magnet.spec.mjs` Magnet I mirror symmetry: 2.33% of pixels differ
        against a 2% limit on the bigger canvas
      - `styles.spec.mjs` Paper cut took 1.7 minutes alone (the limit is
        90 s) and one Penrose `beforeEach` timed out under load
      - Look at the 276 new images (only 4 were looked at). First
        impressions to check: the Color and Places sheets stay about 373 pt
        wide on a 1032 pt screen, and the toolbar looks small and widely
        spaced
      - Then decide: the whole suite on a release (about 18 more minutes)
        or a layout subset, and whether a landscape setup is worth it
- [ ] iPad check: layout at Stage Manager window sizes and in split view
      (untested)
- [ ] Smooth (mirrored) palette option: escape-time colors wrap every 40
      iterations (`fract(n * 0.025)` in `escapeColor`), so sequential
      palettes (Inferno, Fire, Hot, Ember, Plasma, Viridis, Turbo, Glacier,
      Grayscale) snap from their bright end back to dark, drawing a hard seam
      at each band. A toggle (or per-palette flag) would mirror alternate
      cycles (dark to bright, then bright to dark) so no seam appears; the
      cyclic palettes (Classic, Twilight, Spectrum) are unaffected. Could be
      done by baking a forward+reverse LUT, no shader change. Keep the seam
      as the default: it suits Fire on the Burning Ship (2026-10-09)
- [ ] OKLCH palette work (user's pasted review notes, 2026-11-10; none
      approved). Checked in the source: `hueTurned` in `colormaps.js` already
      turns hue in OKLCH (the pattern modes use it), while `sampleColor`
      interpolates stops linearly in gamma-space sRGB, and Spectrum is a
      hand-set ring of saturated stops, not an even-lightness wheel (that
      last reading is from the stops, not yet measured in L*). In the order
      the notes rank them:
      1. The mirrored palette option above is the biggest visible upgrade;
         toggle, seam stays the default.
      2. Rebuild Spectrum as a constant-lightness OKLCH wheel, reusing the
         gamut fitting that `hueTurned` has. Palette names stay (share links
         store `cm=`), but the colors change for anyone who picked Spectrum:
         say so in the CHANGELOG. Tier 3 (pixels).
      3. OKLab interpolation in `sampleColor()` for the hand-tuned maps (Hot,
         Fire, Ember, Glacier, Classic, Spectrum) as an opt-in A/B; drop it
         if the difference can't be seen on a phone-sized render. Leave the
         matplotlib-derived palettes (Inferno, Plasma, Viridis, Turbo,
         Twilight) alone: they are already perceptual tables.
      4. A seeded "Shuffle colors" built on OKLCH (merged in 2026-11-10 from
         the XaoS-study item of the same name). XaoS makes a random palette
         from a seed as alternating dark and bright keyframe colors,
         interpolated, with the last color forced equal to the first so a
         cycle loops without a seam; a palette is just (type, seed, shift),
         tiny enough for a share-link field. Its cycling runs at steps per
         second (30 by default) and can reverse. Idea only (GPL source: write
         it from scratch). It fits Colormap animation below.
      Float accumulation for supersampling waits for its other reasons
      (Bird's Eye, margin rendering).
- [ ] Colormap animation (WebGL: a u_colorPhase uniform shifting the LUT
      lookup over time via requestAnimationFrame; Koch/Tree: cycle the
      colormap's stops, like kochAnimateBtn cycles depth; new toggle, not
      a repurposed "cycle colormap" button). The Color sheet's Shift
      control already offsets the palette (`u_offset` in `shaders.js`); the
      animation could drive that same uniform. (The old reference to a coloring "Style item"
      was stale: the Looks shipped in 1.40.0.)
- [ ] Tree "seasons" mode (user idea 2026-11-21; idea only, not approved to
      build): an animated cycle for the Pythagoras tree that blends its color
      through spring green, blossom pink, summer green, autumn gold and red,
      and a pale bare winter (depth eased down to about 7), with a slow sway
      (small rotation about the trunk). The trigger is the user's own: shake
      the tree and the leaves fall and the season changes (a shake of the
      phone, through the motion sensor and a `Platform` call like the
      haptics, plus a drag-wiggle on the web build; each shake advances one
      season, leaves or blossoms falling off the finest levels as it turns).
      Also (user idea 2026-11-21): the same cycle as a self-playing loop that
      is a Place ("Four Seasons" under the tree), so it works on the web too
      with no shake: landing on it starts the animation, a touch stops it.
      Places are static views today (`TELEPORT_DESTINATIONS` in `places.js`:
      fractal, center, scale, optional rotation and colormap), so this needs
      a new optional field on a place for an animation, played by the tree
      view.
      The app's tree already takes any solid
      color and a depth; what is missing is the blend between colors and the
      timing. Could share the Colormap animation toggle above. A Short, "Fractal
      Tree Through the Seasons", already shows the effect with extras (falling
      petals, leaves and snow, a sky glow, labels) drawn by `scripts/make-short.mjs`'s
      `tree` renderer, not by the app; those extras are not part of this item.
      PARTLY DONE (2026-12-07 tidy): the self-playing "Four Seasons" Place is
      built (`41678d3`, merged in `17ffde3`, 2026-11-21, 1.81.0: an animated
      place under the tree with a grow, a season cycle, a sway and falling
      petals, leaves and snow, stopped by a touch; `src/fractals/tree-seasons.js`,
      `src/ui/tree-seasons-player.js`; the leaf shapes and Koch-snowflake snow
      came with `96893a3`). Still open: the shake that advances one season
      (the motion sensor and the drag-wiggle on the web); no shake handling
      exists in those two files.
- [ ] Koch snowflake Easter egg (user idea 2026-10-17; not approved to
      build). Trigger: a full 360° twist in one gesture on the Koch view.
      The snowflake splits into its seven-piece self-tiling (one copy at
      1/√3 in the center, six at 1/3 around it; areas 1/3 + 6/9 = 1),
      each piece splits again, then the two-size plane tiling grows
      outward to fill the screen (Wikipedia, Koch snowflake: one size
      can't tile the plane, two sizes can). Reduce Motion: show the
      finished mosaic, no animation. Save/Share must capture it.
      ~100-150 lines; cap depth on small flakes (4 rounds = 2,401
      flakes, ~460k vertices at depth 3). Koch already has two-finger
      twist (`attachVectorViewInteraction`, checked 2026-10-17), but the
      twist angle is `atan2` minus the start angle, run through
      `normalizeAngle`, so it wraps at ±180°: detecting 360° needs an
      unwrapped running sum of per-frame angle deltas. A possible seasonal
      extra: snowfall on the Koch view
- [ ] Picker thumbnails that follow the current colormap (optional; the
      sharper 384 px set shipped in 1.80.4): store grayscale iteration maps
      and colorize them with the LUT when the picker opens. SVG thumbnails
      were considered and rejected: most escape-time renders have no vector
      form, and the fern is 1M points.
- [ ] Flight time and detail during deep flights (user idea 2026-10-22;
      tried in 1.40.2 and 1.40.3, reverted in 1.40.4 because it did not
      work: the owner reported it stuttered too much on the phone. Which
      of the two changes caused it was not separated; the likely cause is
      the 1.40.3 keyframes, each a blocking full-size render plus a
      reference orbit on the main thread, but 1.40.2's longer flights
      were never seen alone on a phone).
      The problem: a Surprise-me flight from a shallow view to a deep one
      goes by too fast to follow, and below `DEEP_ZOOM_THRESHOLD` (1e-3)
      it shows one stretched snapshot (a flat color by the end) because
      `renderAll` suppresses the accurate render during a gesture. Today:
      `teleportDurationMs` is 1 s to 2.5 s (every flight past distance
      ~34 takes 2.5 s); spiral dives are a fixed 7 s.
      Tried:
      - 1.40.2: duration = 250 ms per e-fold of zoom (`path.distance *
        Math.SQRT2`), 1 s floor, 7 s cap; spiral dives a 7 s floor then
        320 ms per e-fold up to 12 s; Reduce Motion kept the old formula.
        Timed in headless WebKit (a deep flight 6.99 s, was 1.8 s); not
        checked on a phone.
      - 1.40.3: during a flight below the threshold, a real render
        replaces the snapshot each time the preview is stretched 8×
        (isInteracting cleared for that one call, at most one per
        200 ms; 9 on the deepest flight), and flights over 10 e-folds
        used the steady ease. In headless WebKit the mid-flight frames
        showed real detail (the snapshot alone was flat); the cost of a
        keyframe on a phone was never measured.
      Not tried: a pinch or drag at depth still shows the single
      snapshot; precomputing keyframes along the known flight path before
      it starts; a lower-resolution keyframe; time scaling without the
      keyframes (or the reverse).
      UPDATE (2026-12-07 tidy): the flight half of this is solved by 1.86.0
      (`a6e63c1`, see Done): Full Motion flights take a steady 4 e-folds a
      second and draw real frames all the way down, by perturbation against
      reference orbits at the start and the destination. What is left here is
      the pinch or drag at depth (the single snapshot).

## Later — big bets
Flexible scope and timing. Chains: new types → formula editor → Fractint importer;
distance estimation → zoom-to-minibrot / AI discovery.

### iOS integrations
- [ ] "Fractal of the Day" widget (home or lock screen): a WidgetKit
      extension, so native work; it helps return visits rather than finding
      new places, so it is for later
- [ ] App Intents / Shortcuts: expose "Surprise me" and "Open last view" to
      Siri, Spotlight and Shortcuts
- Skipped for now (no fit without a favorites feature): Apple Pencil,
  SharePlay, App Clips, Live Activities, iCloud sync

### Creator tools
- [ ] Custom palette inside a share link: an optional `cp=` parameter carrying
      the whole colormap (about 16-33 evenly spaced colors as hex, roughly
      100-200 characters) so a link works for a palette the recipient's app
      version doesn't have. Only matters once users can make their own
      palettes (a colormap editor); built-ins already travel by name
      (`cm=Classic`, 1.18.1). Needs strict parsing like the other share
      fields (bounded length, hex only, bad value falls back to `cm`)
      (2026-10-09)
- [ ] Make-your-own-fractal formula editor (needs the building blocks
      Celtic/Buffalo/Lambda introduce before the abstraction is clear)
- [ ] Fractint PAR/FRM importer: paste a .par entry + its .frm formula and
      render it. Parse Fractint's formula language (init `:` iterate `,`
      bailout; note `|z|` there is modulus squared) into GLSL, map
      center-mag (center, mag = 1/half-height, x-aspect, rotation, skew),
      decode the `colors=` palette (3 chars/color, 6 bits/channel) and
      logmap/inside. A superset of the formula editor, so build after it
- [ ] Custom 3x3 keep/remove mask for Carpet (a preset of the L-system/
      mask idea, not standalone work)

### New and harder fractals
- [ ] More L-system curves as data (idea from the fractal-garden review,
      2026-11-02; Penrose P3 is DONE in 1.59.0, see Done; the rest is not
      approved and not started; the rules below are the review
      agent's reading of their preset files, so confirm each against a
      published source before building, not against their repo). The
      generic engine (`lsystem.js`, `dragon.js`) can take them, each needing
      a thumbnail, a `docs/learn-more-links.md` row and an `APP_SHELL` entry:
      Terdragon (axiom F, F -> F+F-F, angle 120); Twindragon (axiom FX+FX+,
      X -> X+YF, Y -> FX-Y, angle 90); Moore curve (a closed Hilbert loop;
      axiom LFL+F+LFL, L -> -RF+LFL+FR-, R -> +LF-RFR-FL+, angle 90); Peano
      (axiom X, X -> XFYFX+F+YFXFY-F-XFYFX, Y -> YFXFY-F-XFYFX+F+YFXFY, angle
      90); a Sierpinski curve (axiom F+XF+F+XF, X -> XF-F+F-XF+F+XF-F+F-X,
      angle 90); Penrose P3 via an L-system (angle 36). All small. Weigh them
      against the proposal to hold new fractal types back.
      Peano (the user's own idea, 2026-10-23, merged in here 2026-11-10): the
      3x3 space-filling curve, shaded by component with the colormaps, so each
      of the nine sub-squares takes its place along the colormap, like the
      depth gradient on the other line curves; check whether the existing
      color is per segment or per depth and how to color by position along
      the curve so the levels read as a gradient. Wikipedia "Peano curve"
      for the learn-more row.
      A second read-only agent rendered about 45 curves with a throwaway
      turtle and looked at each (2026-11-02; sheets are scratchpad images, not
      in the repo). What it found, with confidence marked:
      - Engine facts: `lsystem.js` (`expandLSystem`, `turtleInterpret`)
        already handles any angle, `[ ]`, several draw symbols and several
        polylines. The `LINE_CURVES` fast path (`makeLCurveSpec` and
        `curveAdaptive` in `dragon.js`) is narrower: the axiom must be one rule
        variable, rules may use only variables, draw symbols and `+`/`-`
        (brackets ignored), the angle must divide 360, one polyline, a uniform
        stroke width, and a "square" or "chord" frame. Depth caps are about
        200k segments.
      - All five rules in the list above came out right (they were checked
        against Bourke, Wikipedia and a second repo; Peano and Moore differ
        from other sources only by a mirror image). Moore needs one extra
        closing segment to show as a closed loop. Penrose's rules agree across
        three sources: axiom `[N]++[N]++[N]++[N]++[N]`, angle 36, `M ->
        OF++PF----NF[-OF----MF]++`, `N -> +OF--PF[---MF--NF]+`, `O ->
        -MF++NF[+++OF++PF]-`, `P -> --OF++++MF[+PF++++NF]--NF`, `F ->`
        (empty), and M, N, O and P draw nothing (depth 4 is 1,780 segments,
        depth 5 is 7,920).
      - More verified-by-picture curves (rules in the agent's report; each
        also needs checking against a published source): Terdragon (depth 11,
        177,147 segments) and its closed triangle tile (axiom `F+F+F`, `F ->
        F-F+F`, 120); Krishna anklets (`-X--X`, `X -> XFX--XFX`, 45);
        Pentigree (`F-F-F-F-F`, `F -> F-F++F+F-F-F`, 72, depth 5 is 38,880
        segments, cap about 6); a five-arm Pentadendrite (rule `F ->
        F+F-F--F+F+F`, 72; the five-arm axiom is the agent's own); a Lévy
        tapestry (four Lévy copies, 45; the name and axiom are the agent's
        own); Minkowski sausage; Board; Rings; Cross. Unverified: Cesàro torn
        square (85 degrees, from memory), the Koch island variant's book
        attribution, Plant E (standard Lindenmayer plant, no source found).
      - Suggested order: Terdragon, Peano, Moore (all small on the fast path),
        then Penrose P3 (large: needs brackets, several polylines, non-drawing
        letters and an F-to-empty rule, so it uses the plain `turtleInterpret`
        path), then Krishna anklets or the Sierpinski square curve (pick one,
        they look alike), then Pentigree. Bracketed plants would need a new
        polylines view with per-branch colour, because the fast path ignores
        brackets and 25.7 degrees doesn't divide 360. Rejected as redundant or
        ugly: both quadratic Gosper forms, the Koch anti-snowflake variants,
        Crystal, Tiles, the second Cross, the Sierpinski 45-degree curve and
        some bushes. Skipped because the engine can't draw them cleanly:
        golden dragon, Gosper island, Z-order, H-tree, ADH, Dekking, Hilbert II.
      - Plants: the user liked `plant_c` best (2026-11-02, from the plant
        sheet): axiom `F`, `F -> FF-[-F+F+F]+[+F-F-F]`, 22.5 degrees,
        starting upright, depth 4 in the render (a feathery, windswept bush;
        no source found for the rule, so confirm it against a published
        L-system before using it). If bracketed plants are ever added, start
        from this one; it needs the polylines view with per-branch colour
        mentioned above, which the Penrose mode's turtle path may provide.
- [ ] "Powers & Dominions" type (Jim Muth's Fractint MandAutoCritInZ):
      z <- a·z^b + d·z^f + c, defaults a=1, b=2.005, d=2, f=1 (b=2 is
      exactly Mandelbrot via w=z+1); z0 = critical point
      (-d·f/(a·b))^(1/(b-f)), principal branch (≈ -0.9975-0.0156i);
      Fractint bailout |z|² < 100. The principal-branch z^b jumps ~1.8°
      across the negative real axis -- those seams are the point. Ship
      the PAR's view as a preset/share link: center
      -1.721155413111899+0.0576078992724704i, mag 6295098 (scale ~1.59e-7,
      past the float32 wall), rotation -111.5° (check Fractint's rotation
      sign and 4:3 aspect). Import its `colors=` palette as a colormap and
      emulate logmap=125 banding, inside=0 black. Deep zoom: perturbation
      with dz' = Z^b·expm1(b·log1p(dz/Z)) + 2dz + dc (scaled by a/d),
      rebasing to the nonzero Z[0]; flag pixels where arg(Z)+arg(1+dz/Z)
      leaves (-π, π] (pixel on a different branch than the reference ->
      dz jumps to ~0.03 and float32 loses the ~3e-10 pixel offset) and
      recompute those on the CPU in float64 (Web Workers). This view sits
      on the antenna, where orbits run along the branch cut, so the
      fixup matters

### Tilted 3D terrain view
- [ ] Mandelbrot (and the other distance-estimate fractals) as a tiltable 3D
      relief terrain you can pan across, a "Tilt" view on the existing zoom
      fractals (user idea 2026-11-02; spike only, not approved to build). An
      evaluation (read-only agent, 2026-11-02) recommended: height from the
      exterior distance estimate shaped by a saturating falloff
      (Lorentzian, ridges at least ~3 texels wide, a few blur passes), not
      the iteration count; a view-local (floating-origin) clipmap of nested
      height textures drawn as a displaced mesh with a vertex texture fetch,
      so "zoom forever" survives; a short height-march for cast shadows; tilt
      as a new control; fits only the escape-time family (not Phoenix, Nova,
      the pattern modes). Estimate for a shippable version: 10 to 15 days
      (not measured). The throwaway spike is local-only in
      `scripts/relief-spike/` (git-excluded, never commit it; it serves its
      own folder with `node scripts/relief-spike/server.mjs` for a phone on
      the LAN). Measured on the owner's iPhone, 60 s runs, shallow views,
      1024x1024 height texture: dpr 1.5 averaged 17.1 ms (58 fps), worst
      frame 70 ms, 0 context losses, slowest height render 59 ms; dpr 2
      averaged 18.0 ms (56 fps), worst frame 111 ms, 0 context losses,
      slowest height render 86 ms; the phone stayed fine (user, no heat
      problem). NOT yet known: deep zoom (the spike has no perturbation path;
      the evaluation's worry is deep height passes of 0.2 to 1 s against a
      400 ms limit), the look against the flat Relief Look (user judgement),
      shimmer while panning, a 2-minute session, older phones. Next step if
      pursued: a second spike that feeds the app's deep-zoom path into the
      height pass.
- [ ] Terrain view: the ridgeline look as a feature (user 2026-12-06: "Plan
      it as a feature" after trying the spike on the phone, "That's pretty
      rad"; planned, build not yet started). Where it starts: the spike, two
      rounds on local branch `spike/terrain-view` (676a3d2, never pushed;
      `SPIKE_NOTES.md` there has the knobs and measurements). The spike
      draws the Mandelbrot escape time as a height map: about 110 thick
      rainbow lines with hidden-line removal (a depth pre-pass of the
      surface into its own FBO), a half-resolution glow, a low close
      perspective camera, one-finger orbit/tilt, pinch zoom. Turning it off
      gives a pixel-identical flat picture. The code is one module
      (`src/render/terrain.js`) plus small hooks in `render-layout.js`,
      `interaction.js`, `index.html`, `app.js`. Mac: 61 fps, 1.2 to 2.4 ms a
      draw; iPhone: runs (user saw it), fps not yet measured. Estimate 3 to 5
      days. Steps:
      1. Measure on the iPhone first (the spike's `#terrainfps` overlay,
         Copy button) at dpr 2 and 3. Add real off switches for the glow,
         grid and smoothing passes, and quality tiers by device if it falls
         under 50 fps.
      2. Look, toward the user's reference: the lines on the cliff walls
         run across the view (stacked stripes), not down it; the floor
         curves up into a bowl with concentric lines; a lusher layered glow;
         the interior plateau not a flat bright slab. Decide the default
         color: the spike's rainbow, or the current colormap (`color:mix`).
      3. Camera: auto-fit to the view, so deep views never put the camera
         inside the terrain, and the whole set fills a portrait screen.
      4. Placement: a Terrain row in the Looks sheet, not the spike's corner
         button (the More sheet has no opener on the zoom fractals). An
         accessibility label, and Reduce Motion stops the slow sway.
      5. Which fractals: Mandelbrot first, then the escape-time family that
         shares its height pass (Julia, Burning Ship, Tricorn, Celtic,
         Multibrot); not Newton, Nova, Phoenix or the pattern modes. Each
         added fractal needs the height pass checked with its own program.
      6. Depth: the spike hides Terrain deeper than half-height 2e-5
         (float32 heights). Later: feed the deep-zoom (perturbation) path
         into the height pass.
      7. Save, Share, 4K/8K export and dive video while Terrain is on:
         decide per path (save the 3D picture, or turn Terrain off first).
         Share links: no Terrain field at first.
      8. Test the packed RGBA8 height fallback and WebKit. Specs: on/off
         pixel-identical (the spike's), a refinement pass still completes
         after off, a Terrain screenshot, and `default-identity` at 0
         differing pixels with Terrain off.

### Discovery
- [ ] AI-curated "find something beautiful" auto-discovery
      (if it calls an AI service, that breaks the App Store "no external
      services" answer and the privacy label — needs a privacy.html/label
      update, or an on-device approach)

### Deep-zoom engine — only when someone actually hits these limits
- (The "arbitrary-precision reference orbit for zoom past ~1e13" item is
  done for the Mandelbrot family: the exact view center, the BigInt orbit
  and the zoom floor of about 1e-30 shipped in 1.62.4 to 1.64.2, see Done and
  the next item. What is left is "Exact center, what is left" and "Deeper
  than 1e-30" below. The 2026-10-20 research is in the git-ignored
  `docs/render-research-2026-10-20.md`: a BigInt orbit of 2000 iterations
  took 0.3 ms at 128 bits, 1.1 ms at 1024 bits and 10.8 ms at 4096 bits on
  an M3; the float64 center stopped following a drag below about 1e-15.)
- [ ] Exact center, what is left after 1.62.4 to 1.64.2 (see Done): (a) Newton
      still keeps a float64 / fixed-point center and stops at its zoom floor
      (the Apollonian is done, 1.64.0; Phoenix's floor was lowered by
      measurement to 1e-13 to 4e-13 in 1.64.2, and going past that needs an
      exact reference orbit plus a wider fixed point in the shader: several
      hours and a phone test, since the exact pixel path is the slow one);
      a place with a
      long decimal text now lands on its exact center (1.64.1, Golden Glide
      and Golden Dive, 160 digits), so a hand zoom on from it stays on the
      point; the other places still carry doubles, and a deeper place (a new
      Golden dive past 1e-12, or the Mandelbrot minibrots past 1e-13) needs
      its center computed to more digits and checked (a Newton search in
      BigInt for a nucleus; never guess digits), and Jacob's Ladder (a
      user's link, a view or two off the fixed point) stays as it is; (b) [done 2026-11-03: on the
      user's iPhone 15 the reference search plus orbit took 8 ms median and
      11 ms worst in the `#diag` report, first pass 28 ms GPU, refine passes
      20 ms; the Mac's worst case is 14 ms]; (c) the
      exact pair is dropped when a view zooms out past scale 1e-4 (a wide
      view needs no more than a double), so zooming far out and back in loses
      the sub-double position; Back keeps it; (d) a flight that lands on the
      same double as a stale pair leaves the pair in place (`flyTo` assigns
      the target with Object.assign); under a pixel for every shipped place;
      (e) [done 2026-11-03, user's iPhone 15, Release build 1.63.0: Mandelbrot
      at 1e-20, 1e-30 and 1e-33 all sharp (1e-33 clamped to the floor), drag
      and pinch followed the finger at 1e-20, no heat, Carpet and Gasket
      perfect past 1e15x]. Still unchecked on a phone: scales between 1e-30
      and the Mac's 1e-36 grain limit are never drawn (the floor stops
      them), so the denormal question only matters for the deeper-than-1e-30
      item below.
- [ ] Deep-zoom order (user's pasted review notes, 2026-11-10; none
      approved; each item exists in this file, this fixes their order):
      1. Multi-pass iteration, since the 2000-iteration cap bites before
         precision does (see the Bird's Eye item under Next, which now holds it).
      2. Newton's exact center, which can reuse the Apollonian and
         Carpet/Gasket exact-center work (see "Exact center, what is left").
      3. Extended-range deltas past 1e-30, only after step 1 (see "Deeper
         than 1e-30").
      4. For the float32-only types (Nova, Magnet, Spider, Sine): design a
         soft floor instead of chasing precision. Not written up anywhere
         yet; the Sine L-plane is the one exception: it got a perturbation
         path below its float32 floor (floor 1e-10, `51a4612`, see Done).
- [ ] Deeper than 1e-30 (user question 2026-11-03; not approved). The center
      (192 bits, about 1e-55) and the BigInt orbit are not the limit; the
      GPU's float32 deltas are (measured clean to 1e-33, grainy by 1e-36 on
      the Mac). Needs extended-range deltas in the perturbation shader:
      rescaled deltas (z = S*w with a CPU-tracked power-of-two S) or a
      floatexp (mantissa plus exponent), likely 150-300 lines and 2-3x
      slower per pass (unmeasured); a wider `EXACT_FRAC`; and past 2000
      iterations the multi-pass iteration under Bird's Eye (Next). Measure on the phone
      first with `#diag`. See `docs/render-research-2026-10-20.md` section 3.1.
- [ ] Infinite zoom for the other digit-addressed IFS modes (Carpet and
      Gasket are done, see Done 1.63.0): the same grown-fraction exact
      center (`state.ef`, `exactBitsFor`, `digitCellFrame`'s `exact`
      argument) may fit them; check which of them still stall at a float64
      center, and whether the HUD should show more than 17 decimals of the
      center at that depth (today the share link is the only way back to a
      very deep spot).
- [ ] 3D fractals as picker modes, from `../fractal-web-3d/` (a plan
      written 2026-10-27 from a read-only evaluation; not approved, not
      started; it conflicts with the "no new fractal types for about a
      month" item under Now and with the "Deferred indefinitely" entry
      below, so those two need a decision first; see STRATEGY.md).
      `fractal-web-3d` is about 72 KB of WebGL1 ray-marching source with no
      dependencies (Mandelbulb, Menger sponge, Sierpinski tetrahedron,
      fractal tree), lighting, orbit/pinch/twist and share links.
      Plan: (1) one-day phone spike first: serve its `?bench` mode over the
      LAN to an iPhone; median ms/frame per type, lit and unlit, at full,
      1/2 and 1/3 render scale, again after 60 s of orbiting (thermals);
      shader compile time; whether any WebGL context loss shows up in the
      app after switching to and from 2D modes (the context-loss handler
      covers only the main and Julia canvases today). Pass/fail bars are
      proposals until measured. (2) If it passes: Mandelbulb, Menger sponge
      and Sierpinski tetrahedron as a third picker section, placed last;
      leave the fractal tree out (it overlaps the Pythagoras tree). (3)
      Integration points: namespaced, never-renamed `f=` ids (its
      `sierpinski` and `tree` keys collide with existing mode keys); the
      `.glsl` source becomes a JS string, since `scripts/build-www.mjs`
      copies only root `.html`/`.js`/`.webmanifest`; save/share through
      `Platform`; add the new files to `APP_SHELL`; a render-scale governor
      (it has none and renders at 2x); fix the default framing, which crops
      the bulb on a 390x780 portrait viewport; thumbnails via
      `scripts/render_thumbs.mjs`; a `docs/learn-more-links.md` row each;
      the twist gesture; specs for the new modes (software-GL ray marching
      may be slow or flaky in the visual suite). Known limits to accept or
      work around: zoom stops at about 3,000x on the bulb (float32); one
      finger orbits instead of panning; no box zoom or named places.
      Estimate: spike 0.5-1 day, integration 4-6 days, release 1 day. If the
      spike fails, leave `fractal-web-3d` standalone (about half a day of
      tidying).

## Deferred indefinitely
- Menger Sponge / other 3D fractals (real 3D rendering project, not a
  slot-in). Proposal and spike plan: see "3D fractals as picker modes"
  under Later
- Real-time collaborative exploration
- Render past the screen edges at deep zoom, so a drag reveals image, not
  blank (user idea 2026-10-15). PARKED 2026-11-05, not building: the user
  tried the spike on an iPhone (the dev server on the LAN, `#margin=25`):
  the revealed strip was as sharp as the rest, but the gain is small,
  because moving or zooming out already fills the undrawn margins in very
  little time; the spike's cost (about 1.4-1.8x a visible frame's render
  time per deep view, 8-14 MB on iPhone) is not worth it: the spike proved
  it can be done, but the margin would need to be much bigger than 25% to
  matter, and the cost grows with the area drawn. The prototype branch
  `worktree-agent-a323f50456ab9e0ff` (`b74b631`, never merged) was deleted
  2026-11-30; a reopen starts from the notes below. Reopen only if blank
  edges become a reported problem. Where it matters: only deep zoom (scale
  < 1e-3, perturbation). Shallower views already re-render live every drag
  frame. At depth a drag moves a snapshot of the last frame
  (`renderPreview`), and anything outside it is flat gray (#111) until the
  gesture settles and re-renders. Approach (detail tops out at 2000 since
  the 8000 build was rolled back in 1.32.1):
  - Snapshot into an offscreen framebuffer bigger than the screen (a
    margin of ~25% per side), and have `renderPreview` sample it
    (`u_snapRes`/offset already handle a snapshot of a different
    size).
  - Fill the margin after the visible frame is done (after its 16
    supersample passes, one pass, in strips, cancelled by any new
    view), so it never delays what you see. A 25% margin is ~2.25×
    the pixels: rendering it up front would make every deep render
    ~2× slower.
  - Pinch-out reveals edges too; the margin covers small zoom-outs.
  - Costs: an extra framebuffer (~27 MB at iPhone dpr 2), more memory
    pressure (context loss); `chooseReference` must pick from the
    larger area, or margin pixels may glitch.
  - Size: ~80–120 lines in the renderer.
  - SPIKE DONE 2026-11-05 (opt-in flag `#margin=N`, off by default; the
    figures are the spike agent's report, run on a Mac GPU in headless
    Chromium, not re-run by me). Result: it works. After a deep view's
    last visible pass a 25% ring is drawn into an offscreen RGBA8
    texture, one strip per frame, cancelled by a new gesture, a new view
    or a hidden tab. A 22% drag then shows image (0% gray) and the
    revealed strip's error against a full re-render equals the
    snapshot's own error (Seahorse 4e-10: mean about 4, p99 about 49)
    when the ring has the visible frame's sample count; a 1-sample ring
    is grainy at the seam (mean 16, p99 161). The default output is
    pixel-identical (`default-identity.mjs`, 30 states) and so is a Save
    with it on. Cost: the ring is about 1.2-2.4 visible passes per
    sample, about 1.4-1.8x the visible frame's time at matched samples;
    the fill never ran before the last visible pass. Memory: one full
    1.5Wx1.5H texture is 8-14 MB on iPhone and about 51 MB on iPad.
    Before shipping: four strip textures (1.25x instead of 2.25x) or the
    snapshot as the ring's center; cap the ring on iPad; reuse the
    visible reference orbit or compute the larger one off the first
    frame (about 55-65 ms CPU in one frame); match sample counts (the
    cost and battery need a decision, 4 samples is the cheaper option);
    free the ring outside deep zoom; context loss; the Phoenix
    reference key. Real size is about 180-250 lines plus a spec, not
    80-120. NOT VERIFIED: phone GPU time, battery and memory, a real
    two-finger gesture, a real hidden tab, context loss, WebKit, and
    the full visual suite.

## Explicitly rejected
- Copy image in the share menu (DROPPED 2026-11-30, user). The preview
  branch `save/copy-image` (`9e8edd1`, never merged) was deleted.
- Saved places (bookmarks) in 1.x (DROPPED 2026-11-16, user; the text is
  history): save the current view by name inside the app
  and fly back to it later. Today we only have share links and
  per-fractal memory that resets on relaunch. Store the full-precision
  location and colors; decide whether iCloud sync is worth it or
  local-only is enough. Could reuse the share-link format as the stored
  view (2026-10-10). Design spike done 2026-10-21, see
  `docs/saved-places/design.md` (local, git-ignored). User said
  2026-10-22 they might build it as saved links (stored share links);
  not approved yet. Whatever it stores must go through the share-link
  writer, which never carries the `#diag` telemetry flag. A SPIKE existed
  (2026-11-10, branch `worktree-agent-a3886907b2360519d`, commit
  `e7d2344`, not merged, not stamped, deleted 2026-11-30): a "Saved"
  section at the top of
  the Places sheet (save under a name, rename, delete with a
  confirmation, tap to cut to it through the share-link path), stored as
  share-link strings in localStorage (`fractalAtlas.savedPlaces`, schema
  1, 200 places at most); 262 lines across `src/ui/saved-places.js`,
  `index.html`, `platform.js`, `places-sheet.js`, `app.js`, `sw.js` and a
  4-test spec; no thumbnails, no flight, no undo. Open design questions:
  the list in the Places sheet or a popover behind a new button;
  localStorage or IndexedDB and native files (thumbnails need them, and
  iOS can clear localStorage under storage pressure); fly or cut;
  whether opening keeps or replaces the user's colormap (share links
  replace it); the suggested-name rule; whether Saved sits above the
  fold. Not verified: a real phone, VoiceOver, the app's WebView.
- Opening the Mandelbrot family rotated 90° on portrait phones (2026-11-20,
  user): the set is wider than tall, so it sits small mid-screen with empty
  space above and below, but the user wants it to keep opening the way it
  does. Tighter framing was the fallback; not approved either.
- Toolbar rework (2026-10-04): moving the iter slider into the info card,
  folding Info/Box zoom/Reset into a "⋯" menu for full 44px buttons, and a
  gradient Surprise me button. Mocked up at 360px and declined: the slider
  is needed for some fractals, so it stays in the toolbar. The row no longer
  wraps (buttons flex down to ~36px wide, still 44px tall).
- Log-compressed coloring past ~100 iterations (to "de-noise" deep zooms):
  tried 2026-09-26, reverted before commit. Deep views sit in a narrow
  band of high iteration counts, so compression flattened Seahorse Valley
  at 4e-10 to a single purple; the linear mapping wasn't noisy there. If
  color density needs changing, make it a user control, not automatic.
- Gasket depth cap 22 → 23: don't. The 22 cap was deliberately chosen
  with one level of safety margin below the simulated-safe 23, to
  absorb real GPUs rounding differently than the simulation did.
  Bumping it spends that margin and reintroduces the aliasing this was
  built to prevent. Cell rebasing was the correct path to deeper Gasket
  zoom, and is now done (1.18.6); the cap now only limits per-pixel levels
  below the rebased cell.

## Done
- DONE 2026-12-17 (`c86bb81`, `d2c170c`, `8279bee`, `3edbcfa`, `a8f7b87`, tooling only): fastlane staging for captioned
  screenshots (`stage-screenshots.mjs --captioned`, one image folder per language) and a `previews` lane for the App
  Preview videos (`scripts/stage-previews.mjs`; deliver reads the device slot from an `IPHONE_67` token in the file
  name and needs `overwrite_preview_videos`; the lane retries the poster-frame step until processing finishes). Not
  run from here: the user ran it, and its outcome was not reported back.
- RELEASED 2026-12-12: 1.81.2 (tag `v1.81.2` on `df7630c`, build 767). It carries the Halo bulbs' steady glow and rim glow (`1361a4f`, `2dede34`, `7cf9e55`) and the Airplane Minibrot place reframed (`1f8e1e1`). The release gate ran twice: before the bump 2,459 of 2,466 passed, 3 skipped; the two Airplane Minibrot failures were baselines recorded before the reframe (re-recorded on all four setups after a look), and two timeouts (Paper cut, Hexaflake on webkit) passed alone, so they count as flakes. After the stamp 2,463 passed, 3 skipped, none failed. iPad was covered only by the simulator check and the screenshots.
- DONE 2026-12-06 (`207628e`, tooling only): the oracle gates' "seven failing views" (ship, armada, celtic, twinships, spider, spiderfans, lplane) were view x style pairs the app doesn't offer (Halo on the Ship family; Glow, Relief, Paper cut and Halo on Spider and the sine maps): the app draws Smooth there, and the script compared that with the oracle's style. Investigated by an agent: every offered pair on those views is within the gates; no oracle math, gate or shader change needed. `oracle-compare.mjs` now asks the page's `styleDrawn` and skips such pairs ("skip (not offered)"); `tests/README.md` says so.
- RELEASED 2026-12-01: 1.81.1 (tag `v1.81.1` on `c78d1d8`, build 753). It carries the entries below marked "unreleased": the interior skip, Save to Files, the sheets' close X, the Multibrot power slider and its place fix, the stuck-finger guard, the rating request waiting for the tour, and the info card's single style name. The release gate ran three times (2,444 or 2,445 of 2,448 passed each time, 3 skipped): one test failed in each of the first two runs and passed alone, so both count as flakes: the Places sheet's "chips jump to a group" measured 4 px against "less than 4" under load, and a Color sheet test hit a browser start-up error. iPad was covered only by the simulator check and the screenshots.
- PHONE CHECK 2026-12-01 (user, iPhone 15, a Release build of `main`, 1.81.0 build 750, installed with `devicectl`): "Everything works." Asked to check: Save to Files (the picker opens, saves, a cancel closes cleanly), the close X on the Color and Places sheets, and the interior skip (sharpening on Multibrot³, the Burning Ship, Phoenix and the Airplane Minibrot, no specks at the edge of the black). This closes the "not checked on a phone" notes in the three entries below, except: no timing was taken on the phone (the speed-ups are still the Mac's), VoiceOver on the close X was not confirmed, and battery and heat over a long session were not measured.
- DONE 2026-12-01 (merge `7ff18e3`, unreleased, no version bump; pushed to the live site): the interior skip (user idea 2026-10-14, spiked and approved 2026-12-01). After the first two samples a mask marks every pixel whose 7x7 neighbourhood is exactly black, and the remaining sharpening passes return black there (`INTERIOR_MASK_RADIUS`, `INTERIOR_MASK_SAMPLES` in `src/render/renderer.js`, an `INTERIOR_MASK` variant of the escape-time program). On for Mandelbrot, Julia, Multibrot, Burning Ship, Tricorn, Celtic and Phoenix in Smooth, Bands, Edge glow, Stripes and Relief, both dual panes, deep views included; off for Halo, Paper cut, Orbs and Rays (they color the inside) and every other type. `#interior=0` turns it off. Measured on an Apple M3 (ANGLE Metal, a 786x1518 buffer), sharpening passes: Multibrot³ 3.0x, Airplane Minibrot 2.9x, Phoenix 2.3x, Celtic 2.0x, Ship 1.7x, rabbit 1.5x, Tricorn 1.3x, the deep Rabbit Hole 4.4x; the whole Mandelbrot set and views with no interior up to about 10% slower. Not pixel-identical by design: at most 26 of 1.2 M pixels on a float32 view (66 on the deep Twin Ships), so 10 default-identity references were re-recorded after a look (1 to 19 pixels each at 800x700). Fire and Grayscale measured the same as Inferno; no palette changed. Brent periodicity checking was measured and dropped (faster on the rabbit, 15 to 50% slower on the Ship, the Tricorn and Elephant Valley). Spec `tests/visual/interior-skip.spec.mjs`; the float64 comparison passes for Smooth. NOT measured: any phone GPU, battery and heat, whether a changed pixel shows on a real screen, a first-use compile hitch for the mask programs (not in the idle warm-up). If specks ever show: a wider window or a third sample (three samples was exact on more views for about 15% less gain).
- DONE 2026-12-01: the Multibrot³ checks left stale by the power slider's row (1.81.0 + `d501840`). The 12 Multibrot³ screenshots re-recorded on all four setups and looked at (the open view, 8 places, 3 styles); the two default-identity references (`multibrot-open`, `multibrot-spiral-galaxy`) re-recorded; `scripts/oracle-compare.mjs` sizes its viewport again for a taller toolbar (`3837c68`), so the `multibrot` view is checked again (within the gates).
- DONE 2026-12-01 (`6366370`, unreleased, no version bump; pushed to the live site): the sheets close with an X (user idea 2026-11-29, asked for 2026-12-01). The Color and Places sheets' "Done" text button is a drawn X (`sheetCloseButton` in `src/ui/color-sheet.js`, the same code as the 2.0 branch): 44 pt square, `aria-label="Close"`, the last thing in each head. The first-run tour's last step still says "Done" (it ends a sequence, not a sheet). Specs updated; the three sheet screenshots re-recorded on all four setups and looked at. Not checked: a real iPhone, VoiceOver.
- DONE 2026-12-01 (`6366370`, unreleased, no version bump): Save to Files in the app's Share menu, after Save to Photos. A new app-local plugin, `SaveFile` (`ios/App/App/FractalBridgeViewController.swift`), writes the PNG to the temporary folder and shows iOS's export picker (`UIDocumentPickerViewController(forExporting:asCopy:)`), so the person picks the folder; no permission, no Info.plist change, `@capacitor/filesystem` not needed. `Platform.saveToFiles` and `Platform.canSaveToFiles`; the row is hidden on the web, where Save image already downloads. Specs cover the web side and the handler with the platform call replaced. The app compiles for the simulator. NOT checked: the picker itself on a simulator or a phone (that it opens, saves, and that a cancel or a swipe down closes cleanly).
- Marked done in the 2026-11-30 tidy (these shipped earlier but were still listed as open; hashes from `git log`, none re-verified in that tidy):
  - DONE 2026-11-21 (`997397b`, preview, not stamped, no version bump): accent color from the active colormap. Selected states (picker ring, active buttons, slider fill) take the colormap's bright end instead of a fixed iOS blue (UI review item).
  - DONE 2026-11-21 (`b975abb`, preview): haptics at key moments through `Platform.haptic`: a Surprise-me landing, the compass snapping upright, a palette pick, Reset, a twist through 0 degrees.
  - DONE 2026-11-20 (`4be8ade`): shake to roll the dice (user idea 2026-10-20). A shake rolls the Surprise-me die in the app; off by default, toggle in the die's menu.
  - DONE 2026-11-21 (`0b27fc2`): Home Screen quick action Surprise Me. A cold start skips the opening flight and rolls; a warm start acts as the die. "Last view" and "random colormap" stay open under Next.
  - CLOSED: the one-time first-launch gesture hint (UI review item). The first-run tour (1.82.0, `019057d`) teaches pinch, drag and the two-finger twist; it does not cover "tap to recenter in dual view".
- DONE 2026-11-25 (`be429f8`, unreleased, no version bump; pushed to the live site): Multibrot power slider, 2 to 6 (user idea and range 2026-11-25). A "power" slider on Multibrot³ shares the detail slider's row (half each, so the toolbar and the picture keep their size; a separate row changed the picture size in the identity check). Powers other than 2 and 3 draw with their own shader program (`FRACTIONAL_POWER`, an `#ifdef` with each old line in its `#else`; renderer.js program key `variant + 10`), so the default programs are unchanged: a first try that put the branch into the shared loop changed pixels in 10 default states. The view re-fits to the exponent while it is still the opening view (`powerViewBounds`); the exponent is in share links (`pw`, 2..6, lenient), the info card ("Multibrot, power 2.35") and the Julia pane; powers off 2 and 3 have no deep zoom (`isFractionalPower`, floor `FRACTIONAL_POWER_MIN_SCALE` 5e-5) and show a faint seam on the negative real axis (principal branch). Verified (tier 3): lint, stamp, `node scripts/default-identity.mjs check` (all states identical), a float64 comparison of the black interior at p = 2.5, 3.5, 4.5 and 6 (98.95% to 99.45% of 8946 sampled pixels agree; the rest sit on the boundary; a throwaway script, not in the repo, so the oracle gates in `tests/README.md` are not run for it), the new `multibrot-power.spec.mjs` (6 tests) plus `dual`, `share-menu`, `controls-fade`, `link-notice`: 105 passed on webkit-iphone15 and chromium-desktop; the pictures at p = 2, 2.5, 3, 4, 5.37 and 6 and the toolbar looked at. Not verified: a real iPhone (the slider's feel, cost and battery of the extra shader), iPad, VoiceOver, the Places flights at p != 3, a picker thumbnail or Learn-more change (the fractal is the same entry). Open: no deep zoom off 2 and 3; 1 to 2 was left out on purpose (the bailout would have to grow as p nears 1).
- DONE 2026-11-22 (`c91ae9e`, live site): the rating request no longer lands on top of the first-run tour: `reviewMaybeAsk` (`review-prompt.js`) returns false while
  the tour is up (`reviewTourUp`), so the next good moment after the tour asks. `review-prompt.spec.mjs` covers it; not verified in the app itself.
- DONE 2026-11-21 (`f35ad5f`, merged in `fce24a9`, 1.81.0): the "Learn more" link: a row at the bottom of the info card for 26 fractals and shapes (`wiki` field, `docs/learn-more-links.md`),
  opened through `Platform.openLink` (an in-app SFSafariViewController; a new tab on the web); privacy.html says so first (`cc56db9`, `bc1e4c4`). Not recorded as checked: the App Store privacy label.
- DONE 2026-11-10 and 2026-11-16 (`80d15c9` in 1.80.3; `222ad6b`, merged in `51a4612`): the Sine L-plane's settle and deep zoom: 12 passes plus the drag preview (`gesturePreviewEligible`), then a perturbation path under
  its float32 floor (float64 reference orbit, float32 offsets, half-angle shader, floor 1e-10). Not verified: phone cost, battery and heat, a live drag; no place is deeper than the old floor yet.
- DONE 2026-11-16 (1.86.0, `a6e63c1`; prototype 1.85.0 `a61f82f`, second reference `4051ee1`; live site): Full Motion flights are a steady 4 e-folds a second (1.5 to 12 s) with real frames all the way down,
  by perturbation against reference orbits at the start and the destination (Mandelbrot, its Julia sets, Multibrot³, Tricorn, Celtic); the "Slow dive" choice is gone. Not verified on the iPhone: long deep flights, battery.
- DONE 2026-11-16 (1.83.0 `8f5d2cf`, 1.84.0 `e896afe`; check `scripts/flash-check.mjs` `1bcb26b`; live site): flights no longer flash (WCAG 2.3.1): `src/render/flight-blend.js` blends frame to frame, Reduce Motion
  dissolves; 1.84.0 made it a Dive style (touch and hold the die: Full Motion, the default, or Blur). Known, accepted: Full Motion flights and the Carpet, Gasket and Apollonian spiral dives still flash. User checked build 648 ("looks good").
- DONE 2026-11-14 (1.82.0 `019057d`; 1.82.1 `5c102c9`, 1.82.2 `8062263`, 1.82.3 `1110162`, 1.82.4 `e08c5c5`; live site): the first-run tour in the app (`src/ui/first-run-tour.js`): seven coach marks (pinch and drag,
  twist, die, Colors, picker, Share, fading controls), shown once, blocks nothing. User checked build 637 ("it looks great"). Left: in landscape the gesture bubbles overlap the top of the picture; iPad, VoiceOver not verified.
- DONE 2026-11-14 (1.81.0, `bc83c05`; live site): controls fade when idle (`src/ui/controls-fade.js`): after 4 s the toolbar fades and a single fractal view grows into its space; a touch wakes it
  (and presses nothing); never while a sheet or menu is open. `controls-fade.spec.mjs`. Not verified: a real iPhone (touch feel, VoiceOver, rotation while grown).
- DONE 2026-11-10 (1.80.5, `3ed0816`; live site): the accessibility pass (`src/ui/canvas-a11y.js`): the canvas is an adjustable slider named for the place or fractal with its depth, landings are announced,
  `#errorBanner` is an alert, `a11y.spec.mjs`. The user ran VoiceOver and Voice Control on the iPhone 2026-11-20 and 21 (see Priorities, item 3); swipe zoom needed the hidden Zoom in/out buttons.
- DONE 2026-11-10 (1.80.4, `0ea4c70`): sharper picker thumbnails: `scripts/render_thumbs.mjs` `SIZE` 192 to 384, the 35 `icons/thumbs/*.webp` re-rendered; the script hides `#ruleChip`. Not verified on a phone.
- DONE 2026-11-10 (`acc6b35`): the two fixed "no run starts" waits in `tests/visual/dot-replay.spec.mjs` (700 and 800 ms) now wait six animation frames. The remaining real-clock tests are only candidates.
- DONE 2026-11-10 (1.80.1, `5644480`): the chaos-game progress ring around Play replaces the `#runChip` counter (fills by the run clock, takes the shape's colour, pulses at the end); the toolbar buttons also sit
  above the "detail" slider's touch area. Not verified: a real iPhone, VoiceOver's reading of `aria-description`.
- DONE 2026-11-10 (backlog grooming, user-approved): shipped items closed, the finished code-structure plan moved here, duplicates merged (Auto-dive and tours, Shuffle colors, interior skip, maxIter past 8000, Peano),
  and the compass and Phoenix fix versions corrected (they shipped in 1.80.0).
- DONE 2026-11-08 (1.80.0: work commit `5e9aedc`, release `52ec9a1`): Phoenix and Julia:Phoenix draw the moving last-frame preview at every zoom (`gesturePreviewEligible`, `phoenix-drag-preview.spec.mjs`), and
  `user-select: none` on the toolbar so a double-tap no longer selects the "detail" text. The user confirmed on the phone that the Phoenix lag is gone.
- DONE 2026-11-08 (1.80.0: `5e9aedc`, `52ec9a1`): compass reset race: `resetRotation()` stops on a pointer-down, a flight or any other cancel, and a press on a vector view cancels a flight or reset.
  Reproduced on the old code in headless Chromium. Not verified: a real two-finger twist on the phone.
- DONE 2026-11-05 (`de700d4`, 1.69.0): picker rows with a 64 px thumbnail, name and blurb (`PICKER_BLURBS` in `fractal-defs.js`), `aria-current` on the active row. Not verified on a real iPhone or with VoiceOver.
- DONE 2026-11-05 (`26293d1` merged in `13bedd4`, stamped `9c30123`, 1.70.0): the Sine L-plane (`FTYPE.SINE` with `juliaC: null`, z0 = pi/2 checked against float64), five places; the oracle within its gates.
  Open: the agent's Sine Julia blurb (`ddc86bc`, not merged); not verified on a real iPhone. Its deep path is in the 2026-11-16 entry above.
- DONE 2026-11-06 (code-structure plan from the ES-module conversion): `pattern-controls.js` (`702f1b0`), `vector-interaction.js` (`ff8a408`), `ifs.js` (`3fcad80`), `digit-fractals.js`/`apollonian.js` (`88359a3`),
  `toolbar-a11y.js` (`2c98194`), `fractal-picker.js` (`c8c0258`), `dragon.js`/`lcurves.js`/`curve-view.js` (`f5ba282`), the `src/` restructure (`2772e2f`, 1.70.5). Still open, low value: `// @ts-check` on leaf files. Not verified: the iOS build and the real iPhone for the next release.
- 1.65.0 release prepared (2026-11-03): tag `v1.65.0` on `527bf8a`, build 538, covers 1.55.6 to 1.65.0 (not uploaded). Lint, the full suite three times (only load flakes that pass alone), the simulator check on iPhone and iPad.
  Not verified: a Release build of 1.65.0 on a real iPhone.
- Phoenix zoom floor lowered by measurement (1.64.2, 2026-11-03): the floor is now the double-center formula with a minimum `PHOENIX_MIN_SCALE` = 1e-13 (was 7.1e-12), from `phoenixDeepProbe` and `phoenix-depth.spec.mjs`
  against a BigInt iteration. Not verified: a real iPhone; a hand zoom through the Phoenix places at the new floor.
- Longer-center places (1.64.1, 2026-11-03): `GOLDEN_RE`/`GOLDEN_IM` to 160 digits in `places.js`; `exactFromDecimal`/`exactFromPlace` in `view-math.js` read a place's text into the exact center and `flyTo` sets or clears the pair
  on landing; `long-centers.spec.mjs`. Not verified: a real iPhone; the spiral dive's frames run on doubles until the landing.
- Apollonian gasket from an exact center (1.64.0, 2026-11-03): `apolloFrameExact` runs the inversion chain with `w0` as a BigInt, with a rescale below 1e-15 (`u_apoRescale`); floor `APOLLO_MIN_SCALE` = 1e-100;
  `apollo-exact.spec.mjs`. Not verified: a real iPhone, a view on a tangency point (its chain stops early at any depth).
- Infinite zoom for Carpet and Gasket (1.63.0, 2026-11-03; merge `d65f9c8` from `651ddc5`): the exact BigInt center grows with the zoom (`state.ef`, `exactBitsFor`), floor `DIGIT_MIN_SCALE` = 1e-300; `digit-infinite.spec.mjs`.
  The user checked Carpet and Gasket perfect past 1e15x on the iPhone 15. Not verified: speed and battery in a long live drag at 1e-290.
- Exact view center and zoom floor (1.62.4 to 1.62.8, 2026-11-03; `ba9c60f`, `0df5b47`, `ade1e90`, `d3c6d10`, `21f8498`): deep views keep a BigInt center pair (`ex`/`ey`) through pan, pinch, links and Back, the reference orbit
  runs in BigInt below 1e-13, escape-time floor 1e-30. Float32 deltas measured clean to 1e-33, grainy by 1e-36 (Mac); checked sharp on the iPhone 15 at 1e-20 to 1e-33 (see "Exact center, what is left").
- Halo and Paper cut Looks (1.60.0, 2026-11-03; merge `fdaefb8`, version `b9bec8c`): both share Relief's compiled program (style codes `ha`, `pc`); Halo glows the interior from log(1+|D|), Paper cut layers the smooth count with a shadow.
  Not verified: iPhone cost and battery. Halo was later reworked (the bulbs' rim glow, 2026-12; released in 1.81.2).
- Coherence pass from the 2026-11-03 design review (1.61.1 `3253f7a`, 1.62.0 `b56ef24`, 1.62.1): the pattern shapes' color button opens the Color sheet's solid-color grid (`openSolidColorSheet`), the Reset button is four corner
  brackets named "Show whole shape", plus info-card and naming fixes. Left open, needs a decision: the fractal picker has no title or Done while the sheets do. Not verified: VoiceOver on the new sheet.
- Penrose tiling by deflation (1.61.0, 2026-11-03; merge `f6d5208`, version `af8e5e7`): finer tiles as you zoom to about 1e15 (`penrose.js` cuts Robinson triangles from the viewport, 128-bit fixed-point origin, links carry `pv=2`);
  `penrose.spec.mjs`. Not verified: raster speed and memory on an iPhone. Every tile edge is drawn twice (deduping needs the P3 edge-arrow rule, not derived).
- Penrose Tiling (1.59.0, 2026-11-03; merge `d72825f`, version `71c8750`): a `penrose` entry in `LINE_CURVES` from the three-source-verified L-system (depth 1 to 9), colored by distance from the center; `penrose.spec.mjs`.
  Replaced by the deflation version in 1.61.0. Not verified: iPhone performance at depth 9.
- 24 new places (1.58.0, 2026-11-03; merge `1694b25`, version `714621c`): across the Mandelbrot family, Julia, Carpet, Gasket, Apollonian, Newton, Celtic, Multibrot and Phoenix (107 to 131 places), each with a thumbnail.
  Open: the user will review Zipper (a Gasket view that is mostly flat purple; the reserve "Twin Lace" looked better); 16 reserve places were not added. Only "Feigenbaum Point" is an established name.
- Corner Rules (1.57.0, 2026-11-03; merge `4370fcc`, version `5913170`): one "Corner Rules" entry in the Chaos Games group deals one of seven restricted-corner rules per tap (`corner-rules.js`, link field `ru`),
  with an "Another rule" button and a zoom sampler; `corner-rules.spec.mjs`. Not verified: phone performance and the Play run on a real device.
- First-visit work (1.38.0) checked on real devices (user, 2026-11-02: "completed, it works"); the simulator check was 2026-10-20 and the cold-open flight on a phone 2026-10-23.
- Longer chaos-game demo (1.55.0, 2026-11-01; user 2026-11-02: "I think this is done"): Play on the dot shapes is a run of about 15 s with 100 jumps shown one at a time, a points-and-coverage counter and a six-digit seed
  in links that replays the same run. Polygon variants (hexagon, carpet) were not part of it.
- Rating prompt in the iOS app (1.56.0, 2026-11-02; `d320353`): asks iOS for its rating sheet once, after the app was opened on several days and a save or share completes (`RateAppPlugin`, `Platform.requestReview()`, `review-prompt.js`,
  `review-prompt.spec.mjs`). Not verified: the real sheet (only a Release or Debug build shows it).
- Places sorted by depth (1.55.6, 2026-11-02; `387eb4e`): `placeGroups()` in `places-sheet.js` orders each fractal's places shallowest to deepest, no control; the picker group "Dots that build up" became "Chaos Games".
  Not built: a flat list across fractals and a toggle between orders.
- ES-module conversion and the first file splits (2026-10-30 to 2026-11-01, 1.53.1 to 1.54.7): every app file is a module (`index.html` loads only `app.js`), setters for shared `let`s, `test-hooks.js`, `npm run stamp`,
  `scripts/check-test-globals.mjs` in lint; split out `view-math.js`, `hud-format.js`, `color-styles.js`, `share-menu.js`, `hud.js`.
- Fractal picker regrouped (1.44.1, 2026-10-24; `631eda8`): a display-only `PICKER_LAYOUT` in `fractal-defs.js` (sections "Zoom forever" and "Watch it grow", titled groups) replaces `FRACTAL_CATEGORIES`;
  share-link keys untouched; `app.spec.mjs` checks each entry appears once, in order. Looked at in headless Chromium, not on a phone.
- `app.js` split into plain scripts (2026-10-23, `b7fb4a4`): a pure move along the section headers (`places.js`, `deepzoom.js`, `renderer.js`, `render-layout.js`, ...). `deepzoom.js` has no DOM references,
  so it can move into a Web Worker once the reference-orbit callers are asynchronous.
- Curated palettes and an upright Burning Ship (1.44.0, 2026-10-24; `8033d0d`): a default palette per fractal (`defaultColormap`, `colormapPicked` in `state-colors.js`) and `state.flipY` mirroring the Ship's imaginary axis (link field `fl=1`,
  places moved to rotation 0); float64 oracle, `default-identity.mjs` and `palettes.spec.mjs`. The user confirmed on the iPhone 15 (2026-10-24, 2026-10-27). Left: the "Palette follow-ups" item.
- Hexaflake rebuilt as exact hexagons (1.43.0, 2026-10-24; `d14f6d1`): `hexaflake.js` draws a hexagon as seven at 1/3 scale level by level on its own canvas (depth slider 0-6, culling, twist, Back, Save/Share); `m=hexaflake` links from 1.42.0 still open.
  Not checked on a phone. Left: the Sierpinski triangle and Vicsek could move onto the same engine.
- Hexaflake (1.42.0, 2026-10-23; `d818399`): an IFS mode on the chaos-game engine (`fern.js`), seven maps at 1/3, link `m=hexaflake`; replaced by the exact-hexagon version in 1.43.0.
- Pythagoras tree shading (1.41.1, 2026-10-23; `667576b`): squares lit from the upper left by their lean, brighter from trunk to twigs; `TREE_SHADED` in `pythagoras.js` switches the flat look back. Checked by the user on a phone.
- Relief (1.41.0, 2026-10-23; `4b5fb4f`): a seventh color style and Look: Lambert shading of the escape potential's gradient, Edge glow's compiled variant with `u_style == 6`, link code `rl`; the oracle mirrors it (`oracle.py` `relief`).
  Not done: a gloss highlight, a light-direction control, a phone cost measurement.
- Flight changes of 1.40.2 and 1.40.3 reverted (1.40.4, 2026-10-22): the owner reported they did not work. `app.js` and the tests are identical to 1.40.1's; the CHANGELOG keeps both entries and adds 1.40.4. What was tried and what is still open is the item under Next, "Flight time and detail during deep flights" — `2ff4c0d`
- Color styles on for everyone (1.40.0, 2026-10-22; `70183b0`): the styles flag is gone; the Color sheet, Looks, Custom tab and the `st`/`cd`/`co` share-link fields are always on, after phone checks passed (results in the telemetry item).
- Color sheet fix pass (2026-10-22; `29febe2`, `799750c`), from a design review: the Looks are a grid with every tile on screen, a Default tile, plain names (Smooth, Bands, Edge glow, Stripes, Orbs, Rays), a palette-only sheet on Newton,
  Carpet, Gasket and Apollonian, Reset, roving focus; `default-identity.mjs` zero differing pixels.
- Coloring Style selector and Looks, built dark (2026-10-21; `acb3c1d`, `d37c39c`, `7592bdc`, `114a6f0`, `ce33ccb`, `0b9638a`, `45711eb`, `0677b34`): Smooth, Bands, Glow, Stripes and the Point and Cross traps as compiled variants of the
  escape-time shader, a Color sheet, link fields `st`/`cd`/`co`, a float64 oracle (`scripts/oracle/oracle.py`, `scripts/oracle-compare.mjs`; gates in `tests/README.md`).
- Viewport-adaptive Koch, tree and dragon (1.39.0; `3232da9`): the views build only what is on screen and add levels beyond the depth slider as you zoom (info card "(+N from zoom)"), with typed arrays and grouped strokes;
  `vector.spec.mjs` checks geometry. Left open: a lighter level of detail during a gesture (the dragon at depth 16, zoomed 4x, is the heaviest frame).
- First-visit experience on the web and link previews (1.38.0; `189e823`): a first web visit with no share link flies from the whole set to a showpiece Mandelbrot place with the info card open, a dismissible welcome card,
  `og:` and description tags, a centered toolbar column on wide windows (web only); `cold-open.spec.mjs`. Checked on real devices later (see the 2026-11-02 entry).
- 1.37.0 (build 245) submitted for App Review 2026-10-19 (the listing side: see STRATEGY.md). Screenshots and promo images now come from `scripts/store-screenshots.mjs` — `82cf394`
- Apollonian gasket (1.36.0, user idea 2026-10-17; `9e5abfe`): the (-1, 2, 2, 3) packing by iterated inversion, colored by inversion count, deep zoom through a float64 Möbius map (`apolloFrame`, sharp at 1.4e15x),
  six places including the spiral dive Golden Dive. Not checked on a phone at the time.
- Phoenix deep zoom (1.34.0; `362a355`): float32 perturbation against one float64 reference, glitched pixels continue in exact fixed point. Checked by the user on the iPhone 15 (website, 1.35.2): Phoenix and Newton both sharp at depth.
- Newton deep zoom (1.33.0; `732e5ca`): away from the origin, deep views render in exact 16.48 fixed point (WebGL2 uints), sharp to about 1e-11; the renderer asks for WebGL2 first.
- Surprise me on every zoom fractal (1.31.0, 2026-10-15; `7155a63`): 21 places on Celtic, Multibrot³, Phoenix and the Rabbit, Dragon and Spiral Julia sets, three of them spiral dives; auto detail follows the zoom in dives.
- 1.20.0 (build 174) live on the App Store 2026-10-14 (iTunes lookup API); user checked Carpet/Gasket deep zoom, the legend card and the colormap menu on a real phone 2026-10-15. Hold-and-slide depth speed (1.25.0) also checked on the phone ahead of the next release
- Play/pause for pattern depth (1.25.0, 2026-10-14; `1e732f6`): Koch, tree and the line curves get a play button bouncing the depth slider and a hold-and-slide speed button (1/4x to 4x); the IFS row has a points slider and is left out.
- Sierpinski carpet spiral dive (1.24.0, 2026-10-14; `809957b`): Surprise me on Carpet and Gasket flies a 7 s steady dive about 3^20 deep, turning 90 degrees per 3x, landing upright (Reduce Motion drops the spin); five Phoenix Julia places came with it.
- Starburst, the user's Mandelbrot Surprise-me spot (1.22.0): dendrite arms around a dense core, 1000× below Frond Thicket, landed at the user's −95° rotation. Same release: Tricorn places, auto detail on landing (a slider lock could land deep places black) and the Feather Valley/Double Spiral label swap — `71c8458`
- Map-legend info card (1.20.0, from the 2026-10-13 design review; `98d894f`, `4b89c24`): italic title, depth in words, a 1/2/5 x 10^n scale bar, the center point with enough digits, and the technical readout, on a frosted card.
- Cell rebasing for Carpet/Gasket deep zoom (1.18.6; `0910325`): `digitCellFrame` resolves the level-k cells exactly in float64 and the shader runs only the last about 10 levels, so both zoom to about 1e15x (later 1e-300, see 1.63.0).
- Brighter app icon (1.18.2): Seahorse Valley close-up in the Classic colormap instead of the near-black Mandelbrot, so it stands out in the dark search card; `scripts/render_icon.py` now writes every web/PWA size and the iOS AppIcon. Not in a shipped build yet — `1bf7461`
- Share links name the colormap (`cm=Classic`) instead of an index (1.18.1), so palettes can be reordered or added without changing what links show; unknown names open in the default — `974a54b`
- Colormap refresh (1.18.0; `fac1cbd`): added Classic and Fire, dropped Magma and HSV, renamed Gist Rainbow Spectrum, regenerated Inferno, Plasma, Viridis, Turbo and Twilight from the matplotlib tables.
- Each fractal remembers its view while the app is open (1.17.0; `09b7ac5`): `fractalMemory` stashes view, iteration setting, Back history and the Julia pane; Reset and share links start fresh. In memory only.
- Celtic Mandelbrot (1.16.0): z' = (|x²−y²|, 2xy) + c as FTYPE.CELTIC; deep zoom via a `diffabs` fold on the real part, Julia dual view, picker thumbnail. Checked against a float64 numpy render: deep views agree on the interior mask (98.8% at 1e-9). Not in a shipped build yet — ships with the next release — `cacbf8c`
- Follow the iOS Larger Text / Dynamic Type setting in the app (1.15.0): `FractalBridgeViewController` sets `--text-scale` from `UIFontMetrics` at document start/end and on content-size changes, uncapped through the accessibility sizes; the web build stays at 1. Not in a shipped build yet — ships with the next release — `aec6273`
- Code-review hardening (1.14.6): strict share-link parsing (real mode keys only, bounded x/y/s, normalized rotation), cold-start launch link applied once, view kept across a WebGL context-loss reload, Back history cleared when a link switches curve/pattern, box-zoom multi-touch reset, launch-screen fallback that can't be defeated — `1c686a7`
- Universal links no longer claim support.html and privacy.html (AASA exclusions, in the kmjohn1000.github.io repo) — `8225221`
- Koch fill toggle shows a half-filled depth-2 snowflake instead of a Stop-like square — `d8ea535`
- One background for every mode: pattern views and page body pure black like the fractals — `c6534a4`
- Info overlay in plain language (zoom, detail, rotation, Surprise-me place name) with the technical readout underneath; "Fractal Atlas" in the tab and home-screen names — `bd85de8`
- Fractal picker as a thumbnail grid with display names and a Julia sets group (scripts/render_thumbs.mjs) — `47096ad`
- Dual view: Julia follows the main pane's center; flashing center crosshair; tap glides to center — `8fe629e`
- Rotation compass: appears while rotating, fades when still, tap to reset rotation — `c17c2de`
- App Store release via Capacitor: app shell, Save to Photos, share sheet, icon, launch screen, privacy/support pages; 1.10.2 submitted for review 2026-09-26 — `3687e7e`
- Single-color picker for Koch/Tree/Dragon/Hilbert/Gosper/Arrowhead; bolder early-depth strokes (were too faint on iPad) — `73ea146`
- Watermark on exports: sentence-case "Fractal Atlas" pill (originally "Fractal Explorer", renamed with the app), bottom-right, always on — `d725a5e`
- Fractals centered above the toolbar (canvas ends at it; split view's lower pane no longer covered); shorter toolbar — `a015da0`
- Keyboard navigation: arrows pan, Shift+Left/Right rotate, +/- zoom, R reset — `c198500`
- Picker split into "Infinite Zoom" / "Beautiful Patterns" sections; zoom-only buttons gated on category — `53a45d1`
- Generic L-system engine; Koch/Dragon migrated; Hilbert, Gosper, Sierpinski Arrowhead added — `917b252`
- Sierpinski Triangle, Lévy C Curve and Vicsek Fractal as IFS modes on the fern engine — `442d805`
- "Surprise me" teleport to curated Mandelbrot locations — `f1fc7c7`
- Box-zoom (zoom selector) for Barnsley Fern — `8122f72`
- Show the last frame while dragging at deep zoom — `41abf50`
- UI consistency: canonical control order, fern palette icon, Back for vector views, HUD hidden by default with a toggle — `7b723c5`
- Every fractal and vector mode opens showing its whole shape — `6a55b3a`, `7fa164a`, `249e3d2`
- Canvas stays below the iOS status bar when the HUD is hidden — `74c6c86`
- Phoenix fractal (parameter-space + Julia:Phoenix) — `c92953f`
- Rotation cos/sin on the CPU — `e6c31b4`
- Auto maxIter from zoom (until the slider is touched) — `032c7d2`
- Colormap end color reachable (t = 1.0) + colormap name in the HUD — `092f6ea`
- Colormaps Viridis/Turbo/Glacier/Ember/Grayscale + HUD lines wrap on phones — `77c60ed`
- Share: save image, copy link, native share (Tier 1) — `fe699bf`
- Colormap picker popover (replaces cycling) + stale-LUT fix — `29195e0`
