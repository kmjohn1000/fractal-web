# Roadmap

Now / Next / Later. Adding an item here isn't approval to build it (see CLAUDE.md).
Codebase work only; product and strategy notes are kept in a local,
git-ignored file.

## Priorities (re-ranked 2026-11-10 in the backlog grooming; not approved)

Ranked by what reaches App Store users first, then cost and risk. The
2026-10-23 "no new fractal types" pause is still the rule for new modes
(it was not kept 1.66 to 1.70, when Spider, Magnet and the sine family
shipped): each one changes the listing count, so fixes and polish come first.

Open, in rank order (the numbers are the 2026-11-10 ranks):

5. The mirrored palette option, the first step of the OKLCH palette item
   (the biggest visible color upgrade; toggle, seam stays the default).
9. Surprise-me additions: rare "golden" places, place of the day (small).
10. Places captions and themed groups (small; uses the sheet that exists).
11. Learn-more links (medium; needs an in-app browser through `platform.js`
    and a privacy wording check) or the Minimap (medium; helps keep bearings
    on deep zooms).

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
Newton polynomials, higher Multibrot, the L-curves (Terdragon, Peano,
Moore), then Lyapunov (larger; one listing count each). Big bets, not
scheduled: WebGPU renderer, native tvOS, 3D fractals
(first resolve the conflict with Deferred), deeper than 1e-30, tilted 3D
terrain, Sine L-plane step 3 (the perturbation deep path), auto-dive. Held:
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

- [ ] Sine L-plane: a shorter settle, then a deeper zoom (plan stored
      2026-11-10; not approved to build; the user wants to run it later the
      same day, starting with step 0). Why: zoomed in, the L-plane is slow
      on a Mac (a settled Golden Shells view is 16 passes of about 80 ms at
      1080x1920, 1270 iterations) and its zoom floor (`minScaleFor`,
      about 1.2e-4 near |L| 1) comes from float32: the pixel is the
      parameter L, so pixels narrower than a float32 step of the center
      repeat the same L.
      Measured 2026-11-10 (headless Chromium on a Mac GPU, an Apple M3; not a
      phone; the throwaway code is local-only in `store-assets/perturb-spike/`,
      git-ignored, never commit it):
      - Time per pass follows the iteration count (auto iter climbs from 380
        at the whole plane to about 1270 near the floor); inside the black
        body is no slower than the filament zones.
      - RULED OUT: two-stage render (a low-iteration pass, then only the
        unresolved pixels): 111-161% of one-stage time on Golden Shells and
        Dusty Edge, on a quiet machine too, because 63-71% of their pixels
        stay unresolved at 300 iterations and every 16x16 tile holds one.
        RULED OUT: Brent cycle detection in the shader: 2.8x faster deep in
        the black body, about 50% slower on filament views (reverted).
      - Perturbation (a float64 reference orbit on the CPU with sinZ and
        cosZ precomputed; per pixel the offset d in float32; rebase when
        |d|^2 > TH |z|^2 with TH 1 to 4, or before the reference runs out):
        on reliable pixels (those float64 itself does not flip under a
        one-ulp move of L) the error against float64 at half-height 1e-10 is
        0.09-2.9% on four centers, 1e-12 0.5-3.9%, 1e-8 1.8-11%; the GPU
        matches the JS float32 emulation within 0.2 points. Today's shader
        is 91-100% wrong from 1e-8 down. A pass costs 2.4-2.7x today's;
        about 2x with a half-angle variant (one shared sin/cos/cosh/sinh of
        d/2 gives sin d and cos d - 1). Used only below today's floor, so no
        view that works today gets slower.
      STATUS 2026-11-10: steps 0, 1 and 2 are DONE. Step 0 (the pass-cap
      study, crops and numbers in the git-ignored
      `store-assets/sine-pass-study/`): 12 passes are indistinguishable from
      16; 8 is visibly grainier on the speckle-heavy views (Golden Shells,
      Dusty Edge: 6.6% to 15.8% of pixels more than 20/255 off), about the
      same on the smooth ones; the whole plane always draws 16 (not "heavy").
      The user chose 12 as the compromise, which 1.80.3 already ships, along
      with the drag preview (step 2). Step 3 (perturbation deep path) is
      BUILT 2026-11-16 (1.87.0, merge `ea99e04`): switch-over below the old
      float32 floor, floor 1e-10, rebase threshold 2, half-angle shader,
      12 passes; oracle share of reliable pixels wrong 1.7-9% at 1e-8 and
      0.05-2.7% at 1e-10 (gate 11%). Not verified: phone cost, battery and
      thermal (iteration auto-cap of 2000 is the slow case), a real
      iPhone, a live drag. No Places entries deeper than the old floor yet.
      Steps, each its own commit, version bump and CHANGELOG entry, in this
      order:
      0. Visual study for the pass cap (no code): settle the Sine L-plane's
         views at 16, 12, 8 and 4 passes (`#passes=<n>` overrides it; see
         `Diag.passesOverride` in `render-layout.js`) at Golden Shells,
         Dusty Edge, Rim Bulb, Yellow Fans, Touching Discs, the zoomed disc
         and the whole plane, on a phone-sized and a desktop canvas. Show
         them as 100% crops side by side with the 16-pass picture, plus the
         numbers (mean error, p99, share of pixels more than 20 of 255 off,
         the filament zones separately). The user decides from the crops
         whether 8 passes is acceptable; the DEEP_PASSES rule already uses 8
         for deep views (8 looked the same as 16 on an iPhone 15 at three
         views, 2026-10-22).
      1. If approved: stop at 8 passes for the sine family when its pass is
         expensive (the rule can follow the iteration count and the scale),
         via `refinePassCount` in `render-layout.js`; Save and Share still
         finish all 16 (`finishRefinement`).
      2. Drag preview: add the Sine L-plane (when its iteration count is
         high) to `gesturePreviewEligible` in `deepzoom.js`, as Phoenix is
         since 1.80.3, so a drag shows the moving last-frame preview.
      3. Perturbation deep path, about 400-500 lines plus tests:
         `renderSineLPlanePerturbation` in `shaders.js` (about 120-150
         lines of GLSL, reusing `cSin` and `sineSmoothCount`); a float64
         reference-orbit builder and cache in `deepzoom.js` (about 60
         lines); a 2-row RGBA32F reference texture in `renderer.js`
         reusing the `refOrbitTex` plumbing (about 40); the switch-over rule
         at today's floor and the reference re-pick when panning (60-80);
         stripes and orbit-trap looks need z = Z + d each step (about 40);
         `minScaleFor` gets a deep floor for the L-plane (1e-10 is the safe
         value; 1e-12 is the edge of a float64 center, below it needs an
         exact center like the escape family's); the info-card text and the
         zoom-floor comments.
         Open design points: the switch-over scale, the rebase threshold,
         what the dual view's Julia pane does (it is a different map and
         stays float32), and a deep-zoom visual spec plus an oracle
         comparison that counts only reliable pixels (a plain pixel diff
         fails in the speckled zones by nature).
      Verification: tier 3 for steps 1 to 3 (they change pixels):
      `npm run lint`, `npm run stamp`, `test:quick` on the specs that cover
      it, `node scripts/default-identity.mjs check` (the default output stays
      at zero differing pixels), the oracle comparison for the new path, a
      look at every new or re-recorded image. Cost and battery on a phone are
      never verified from the Mac: list them as not verified.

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
        baselines. Subsumes "Skip the black interior" step 1 above.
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
      branch in `glowStep`. Any addition changes the fractal count in the
      store listing. Candidate formulas (mostly unconfirmed: check each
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
        second source, so build the Ship first. Multibrot to the 4th and 5th
        power answers the "powers 8, 9, 10" requests without a slider, but the
        power is hard-coded to 2 or 3 in the shader (`u_power > 2.5` in
        `shaders.js`, `logBase`, the glow derivative, `stepOrbit` in
        `deepzoom.js`), so it needs a repeated-multiply loop and a binomial
        perturbation step (medium); deep zoom looks feasible, unverified.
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
      user was unsure about. Each new entry changes the fractal count in the
      store listing.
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
      Multicorn and Multibrot³ is n = 3 today. The power is hard-coded to 2 or
      3 in the shader, so this needs the repeated-multiply loop and the
      binomial perturbation step already described in "More escape-time
      formulas" above (Multibrot to the 4th and 5th power); Multicorn is the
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
      flat blobs); Phoenix has no perturbation, so ~1e-4 is its floor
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
        - A secret place after 7 quick taps. Must be mentioned in the
          listing (guideline 2.3.1).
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
- [x] DONE 2026-12-01 (`9b3f3e2`, see Done; step 1 built with a 7x7 window
      over two samples, step 2 measured and not built; the notes below are
      the history). Skip the black interior, and periodicity checking (one item; user
      idea 2026-10-14: don't calculate the black regions; the separate
      Brent-style periodicity item under Later is merged in here). Evaluated
      2026-10-14, not approved to build. Where it helps: Julia, Ship, Tricorn,
      Multibrot³, Phoenix and minibrot interiors, where the cardioid/bulb
      skip doesn't apply; eps must scale with zoom; the GPU gain is capped by
      warp divergence, so benchmark on a phone before keeping it. A related
      2026-11-10 measurement on the Sine L-plane is under Now: Brent in that
      shader was 2.8x faster deep in the black body but about 50% slower on
      filament views, and was reverted.
      - Step 1 (~40 lines): during supersample refinement, skip passes 1–15
        for pixels whose 3×3 neighborhood was black in sample 0. Measured
        ~0.3–0.6× refinement cost on interior-heavy views. Needs the Fire
        and Grayscale colormaps to start at ≥1/255 so "black" means interior
        only
      - Step 2 (~30 lines): Brent periodicity checking in the fast shader,
        switched on per view by a CPU probe for interior. Rabbit renders at
        0.20× the cost, but views with no interior get ~1.5× slower, hence
        the probe; not for the deep-zoom (perturbation) path
      - Rejected: derivative-based interior test, GPU Mariani–Silver
        rectangle fill, lowering maxIter
      - The October timings above were headless (SwiftShader)
      - SPIKE 2026-12-01 on a real GPU (Apple M3 through ANGLE Metal, a
        phone-sized 786x1518 buffer; branch
        `worktree-agent-a0bcf4a0c477f9e9d`, commit `2e0d48f`, not merged;
        flags `#interior=N`, off by default, default-identity clean):
        - Step 1 as a shader early return from a mask texture
          (`#interior=4`): refinement passes 2 to 16 run 1.6x to 4.2x
          faster on views with a real interior (Tricorn 1.6x, Ship 2.2x,
          rabbit 2.4x, Phoenix 2.9x, Airplane Minibrot 4.1x, Multibrot³
          4.2x), about 1.1x on the whole Mandelbrot set (the cardioid
          shortcut already covers it), 1.2x on a perturbation minibrot, no
          change on filament and deep views; the first pass costs 0.3 to
          1.5 ms more. As a stencil test (`#interior=1`) it saved nothing
          on this GPU
        - Step 1 is not pixel-clean: the 3x3 rule leaves specks where a
          later sample would have colored a pixel (up to 687 of 1.2 M
          pixels, on the Ship; largest channel difference about 120 of
          255)
        - Stricter rules, tried the same day (commit `ecd46fe`, knobs
          `#interiorr=R` for the window radius and `#interiorn=N` for how
          many first samples must be black). A 7x7 window over the first
          two samples (`#interior=4&interiorr=3&interiorn=2`) leaves at
          most 24 of 1.2 M pixels (Multibrot³, at the points where bulbs
          touch; 6 on the Ship, none on the Tricorn, the rabbit or the
          Airplane Minibrot; largest difference 33 of 255) and keeps most
          of the gain in passes 2 to 16: Airplane 2.9x, Multibrot³ 2.9x,
          Phoenix 2.1x, Ship 1.6x, rabbit 1.5x, Tricorn 1.2x. Cheap
          no-interior views pay 5 to 9%. Three samples is exact on more
          views for about 15% less gain; 7x7 over one sample keeps nearly
          all the gain but leaves up to 27 pixels. Holds at desktop size
          (differing pixels only; not timed there)
        - Step 2 (Brent, `#interior=2`): 2.6x to 2.8x on the rabbit, 1.3x
          on Multibrot³, but 15 to 50% slower on the Ship, the Tricorn and
          Elephant Valley, and the probe turned it on there (wrong on 3 of
          8 interior views at phone size, 5 of 8 at desktop size). The
          spike's advice: don't build step 2
        - Not measured: a phone GPU (a landing page for it:
          `python3 interior_spike_server.py` in the spike's worktree, port
          8811), battery and heat, dual view's Julia pane, palettes that
          start at pure black (they still need the 1/255 floor), whether
          the specks show to the eye
        - Found on the way: the local default-identity references for
          `multibrot-open` and `multibrot-spiral-galaxy` are stale on
          `main` (they fail on an unchanged checkout); re-record them
          before the next release check
- [ ] "Learn more" link to each fractal's Wikipedia article, e.g. in the
      info card next to the blurb above (user idea 2026-10-13). A `wiki`
      field per FRACTAL_CONFIGS/EXTRA_MODES entry, taken from
      `docs/learn-more-links.md` (local, not in the repo; verified table, 35 rows:
      26 with links, 8 of them to a section of an article, and 9 with none; open
      table choices listed there). In the app,
      open it through `platform.js`, not a
      plain link that would navigate the WebView away from the app. It's a
      user-tapped outbound link, so the "no external services" privacy
      answer should still hold, but re-check privacy.html wording
      DECIDED 2026-11-21 (user; not approved to build yet; design, mock-ups
      and a MathWorld catalog are in a session scratchpad): the link opens in
      an in-app view (`SFSafariViewController` through a small app-local
      Swift plugin like SavePhoto, registered in `platform.js`, https
      `en.wikipedia.org` only; no new dependency; the web build opens a new
      tab with `rel="noopener"`). The row goes at the bottom of the info card,
      is hidden for the nine fractals with no article, and
      links to the right section of the article where one fits. Wikipedia is
      the source if it is what we end up using; MathWorld as a second link is
      undecided. Label "Learn more about X on Wikipedia", hint "Opens in a
      web view" (app) or "Opens in a new tab" (web); 44 pt row, grows with
      Larger Text; one line, checked at the biggest text size.
      Privacy first: privacy.html says its page is updated before a change
      ships, so this wording goes live (push the site) before the app update
      that adds the link. Draft: in the opening paragraph, replace "and no
      network requests from the app to any server" with "and the app makes no
      network requests of its own. The one exception is a link you choose to
      open (see Learn more links below)." New section after "Sharing a view":
      "Learn more links. Some fractals show a Learn more link to an article on
      Wikipedia. It opens only when you tap it, in a web view inside the app
      that iOS provides. The page is loaded from Wikipedia's servers, so
      Wikipedia, like any website, can see that your device requested it. The
      app sends nothing about how you use it, and it cannot see what you do in
      that view. Wikipedia's own privacy policy applies to that page." Then
      bump "Last updated". The App Store privacy label should stay "Data Not
      Collected"; check that in App Store Connect before shipping.
- [ ] More Looks (user, 2026-10-22; none of the open ones is approved to
      build). Nine Looks are shipped: Default, Edge glow, Stripes, Bands,
      Orbs, Rays (1.40.0), Relief (1.41.0), Halo and Paper cut (1.60.0); the
      orbit traps work at any depth (auto-range, `99712fc`). Open candidates:
      Ink / Blueprint, Glow plus Stripes, Angle / Hue, Binary decomposition,
      Triangle-inequality average, interior by cycle length, colorway recipes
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
- [ ] Store uploads through Apple's App Asset Library (found 2026-12-01,
      user: "check it out"; not approved to build). App Store Connect API
      4.5.1 added an asset library: an image is reserved
      (`POST /v1/appAssetLibraryImages`), its bytes sent to the returned
      upload operations, then committed (`PATCH ... {"uploaded": true}`), and
      a placement (`POST /v1/appAssetLibraryPlacements`) puts it on a slot
      for one localization. Two reasons to care:
      - The product-page header and the search-results image could be
        uploaded by a script instead of by hand. Apple's overview names the
        placement type `PRODUCT_PAGE_HEADER_ASSET`; the search one is not
        named there (a third-party write-up says
        `APP_STORE_SEARCH_RESULTS_ASSET`). `GET /v1/appAssetLibraryRefData`
        lists the real types and the exact sizes: read it first. fastlane
        2.242.0 has no support, so this would be a small script of its own
        with the same key variables as the lanes
      - The same release notes mark App Screenshots, App Screenshot Sets, App
        Previews and App Preview Sets as deprecated in favour of the
        library. The `listing` lane's `screenshots:true` goes through
        those. They still work and no removal date is given; check fastlane's
        releases for asset-library support before writing a replacement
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
         yet; Sine's L-plane has its own plan under Now (step 3 there is the
         one exception: a perturbation path below its float32 floor).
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
- DONE 2026-12-06 (`207628e`, tooling only): the oracle gates' "seven failing views" (ship, armada, celtic, twinships, spider, spiderfans, lplane) were view x style pairs the app doesn't offer (Halo on the Ship family; Glow, Relief, Paper cut and Halo on Spider and the sine maps): the app draws Smooth there, and the script compared that with the oracle's style. Investigated by an agent: every offered pair on those views is within the gates; no oracle math, gate or shader change needed. `oracle-compare.mjs` now asks the page's `styleDrawn` and skips such pairs ("skip (not offered)"); `tests/README.md` says so.
- RELEASED 2026-12-01: 1.81.1 (tag `v1.81.1` on `c78d1d8`, build 753). It carries the entries below marked "unreleased": the interior skip, Save to Files, the sheets' close X, the Multibrot power slider and its place fix, the stuck-finger guard, the rating request waiting for the tour, and the info card's single style name. The release gate ran three times (2,444 or 2,445 of 2,448 passed each time, 3 skipped): one test failed in each of the first two runs and passed alone, so both count as flakes: the Places sheet's "chips jump to a group" measured 4 px against "less than 4" under load, and a Color sheet test hit a browser start-up error. iPad was covered only by the simulator check and the screenshots.
- PHONE CHECK 2026-12-01 (user, iPhone 15, a Release build of `main`, 1.81.0 build 750, installed with `devicectl`): "Everything works." Asked to check: Save to Files (the picker opens, saves, a cancel closes cleanly), the close X on the Color and Places sheets, and the interior skip (sharpening on Multibrot³, the Burning Ship, Phoenix and the Airplane Minibrot, no specks at the edge of the black). This closes the "not checked on a phone" notes in the three entries below, except: no timing was taken on the phone (the speed-ups are still the Mac's), VoiceOver on the close X was not confirmed, and battery and heat over a long session were not measured.
- DONE 2026-12-01 (merge `9b3f3e2`, unreleased, no version bump; pushed to the live site): the interior skip (user idea 2026-10-14, spiked and approved 2026-12-01). After the first two samples a mask marks every pixel whose 7x7 neighbourhood is exactly black, and the remaining sharpening passes return black there (`INTERIOR_MASK_RADIUS`, `INTERIOR_MASK_SAMPLES` in `src/render/renderer.js`, an `INTERIOR_MASK` variant of the escape-time program). On for Mandelbrot, Julia, Multibrot, Burning Ship, Tricorn, Celtic and Phoenix in Smooth, Bands, Edge glow, Stripes and Relief, both dual panes, deep views included; off for Halo, Paper cut, Orbs and Rays (they color the inside) and every other type. `#interior=0` turns it off. Measured on an Apple M3 (ANGLE Metal, a 786x1518 buffer), sharpening passes: Multibrot³ 3.0x, Airplane Minibrot 2.9x, Phoenix 2.3x, Celtic 2.0x, Ship 1.7x, rabbit 1.5x, Tricorn 1.3x, the deep Rabbit Hole 4.4x; the whole Mandelbrot set and views with no interior up to about 10% slower. Not pixel-identical by design: at most 26 of 1.2 M pixels on a float32 view (66 on the deep Twin Ships), so 10 default-identity references were re-recorded after a look (1 to 19 pixels each at 800x700). Fire and Grayscale measured the same as Inferno; no palette changed. Brent periodicity checking was measured and dropped (faster on the rabbit, 15 to 50% slower on the Ship, the Tricorn and Elephant Valley). Spec `tests/visual/interior-skip.spec.mjs`; the float64 comparison passes for Smooth. NOT measured: any phone GPU, battery and heat, whether a changed pixel shows on a real screen, a first-use compile hitch for the mask programs (not in the idle warm-up). If specks ever show: a wider window or a third sample (three samples was exact on more views for about 15% less gain).
- DONE 2026-12-01: the Multibrot³ checks left stale by the power slider's row (1.81.0 + `d501840`). The 12 Multibrot³ screenshots re-recorded on all four setups and looked at (the open view, 8 places, 3 styles); the two default-identity references (`multibrot-open`, `multibrot-spiral-galaxy`) re-recorded; `scripts/oracle-compare.mjs` sizes its viewport again for a taller toolbar (`3837c68`), so the `multibrot` view is checked again (within the gates).
- DONE 2026-12-01 (`6366370`, unreleased, no version bump; pushed to the live site): the sheets close with an X (user idea 2026-11-29, asked for 2026-12-01). The Color and Places sheets' "Done" text button is a drawn X (`sheetCloseButton` in `src/ui/color-sheet.js`, the same code as the 2.0 branch): 44 pt square, `aria-label="Close"`, the last thing in each head. The first-run tour's last step still says "Done" (it ends a sequence, not a sheet). Specs updated; the three sheet screenshots re-recorded on all four setups and looked at. Not checked: a real iPhone, VoiceOver.
- DONE 2026-12-01 (`6366370`, unreleased, no version bump): Save to Files in the app's Share menu, after Save to Photos. A new app-local plugin, `SaveFile` (`ios/App/App/FractalBridgeViewController.swift`), writes the PNG to the temporary folder and shows iOS's export picker (`UIDocumentPickerViewController(forExporting:asCopy:)`), so the person picks the folder; no permission, no Info.plist change, `@capacitor/filesystem` not needed. `Platform.saveToFiles` and `Platform.canSaveToFiles`; the row is hidden on the web, where Save image already downloads. Specs cover the web side and the handler with the platform call replaced. The app compiles for the simulator. NOT checked: the picker itself on a simulator or a phone (that it opens, saves, and that a cancel or a swipe down closes cleanly).
- Marked done in the 2026-11-30 tidy (these shipped earlier but were still listed as open; hashes from `git log`, none re-verified in that tidy):
  - DONE 2026-11-21 (`997397b`, preview, not stamped, no version bump): accent color from the active colormap. Selected states (picker ring, active buttons, slider fill) take the colormap's bright end instead of a fixed iOS blue (UI review item).
  - DONE 2026-11-21 (`b975abb`, preview): haptics at key moments through `Platform.haptic`: a Surprise-me landing, the compass snapping upright, a palette pick, Reset, a twist through 0 degrees.
  - DONE 2026-11-20 (`4be8ade`): shake to roll the dice (user idea 2026-10-20). A shake rolls the Surprise-me die in the app; off by default, toggle in the die's menu.
  - DONE 2026-11-21 (`0b27fc2`): Home Screen quick action Surprise Me. A cold start skips the opening flight and rolls; a warm start acts as the die. "Last view" and "random colormap" stay open under Next.
  - CLOSED: the one-time first-launch gesture hint (UI review item). The first-run tour (1.82.0, `019057d`) teaches pinch, drag and the two-finger twist; it does not cover "tap to recenter in dual view".
- DONE 2026-11-25 (`9440dd5`, unreleased, no version bump; pushed to the live site): Multibrot power slider, 2 to 6 (user idea and range 2026-11-25). A "power" slider on Multibrot³ shares the detail slider's row (half each, so the toolbar and the picture keep their size; a separate row changed the picture size in the identity check). Powers other than 2 and 3 draw with their own shader program (`FRACTIONAL_POWER`, an `#ifdef` with each old line in its `#else`; renderer.js program key `variant + 10`), so the default programs are unchanged: a first try that put the branch into the shared loop changed pixels in 10 default states. The view re-fits to the exponent while it is still the opening view (`powerViewBounds`); the exponent is in share links (`pw`, 2..6, lenient), the info card ("Multibrot, power 2.35") and the Julia pane; powers off 2 and 3 have no deep zoom (`isFractionalPower`, floor `FRACTIONAL_POWER_MIN_SCALE` 5e-5) and show a faint seam on the negative real axis (principal branch). Verified (tier 3): lint, stamp, `node scripts/default-identity.mjs check` (all states identical), a float64 comparison of the black interior at p = 2.5, 3.5, 4.5 and 6 (98.95% to 99.45% of 8946 sampled pixels agree; the rest sit on the boundary; a throwaway script, not in the repo, so the oracle gates in `tests/README.md` are not run for it), the new `multibrot-power.spec.mjs` (6 tests) plus `dual`, `share-menu`, `controls-fade`, `link-notice`: 105 passed on webkit-iphone15 and chromium-desktop; the pictures at p = 2, 2.5, 3, 4, 5.37 and 6 and the toolbar looked at. Not verified: a real iPhone (the slider's feel, cost and battery of the extra shader), iPad, VoiceOver, the Places flights at p != 3, a picker thumbnail or Learn-more change (the fractal is the same entry). Open: no deep zoom off 2 and 3; 1 to 2 was left out on purpose (the bailout would have to grow as p nears 1).
- DONE 2026-11-22 (`c91ae9e`, unreleased, no version bump; pushed to the live site): the rating request no longer lands on top of the first-run tour (seen in the 1.81.0 release's simulator check at Seahorse Valley: two opened days, a view deeper than `REVIEW_DEEP_SCALE` left for 4 s, so `reviewNoteDeep` asked while bubble 1 of 7 was up; the uploaded 1.81.0 build has it). `reviewMaybeAsk` (`review-prompt.js`) now returns false while the tour is on screen (`reviewTourUp`, read from the page because first-run-tour.js's imports lead back to render-layout.js), checked when its delay ends and before anything is written down, so the next good moment after the tour still asks; the same guard covers the ask after a save or share made during the tour. Verified (tier 2): lint, stamp, `review-prompt.spec.mjs` (new case: no ask and nothing stored during the tour, an ask after it) with `first-run-tour` and `share-menu`: 40 passed on webkit-iphone15 and chromium-desktop. Not verified: the app itself (the tour and the rating sheet only show natively).
- DECIDED 2026-11-22 (user): the store screenshots' place count stays as it is. The `5-burning-ship` promo caption counts `TELEPORT_DESTINATIONS` (162) and the picker's Places row uses `placeCount()` (163, with the animated Four Seasons); the caption keeps 162 because the animation isn't really a place. Nothing changed in `scripts/store-screenshots.mjs`; the picker's row still says 163.
- DONE 2026-11-16 (1.86.0, `2947972`; pushed to the live site): slower Full Motion flights with real frames all the way down (user idea 2026-11-16). Before, a plain flight took 1 to 2.5 s (`teleportDurationMs`, cubic ease) and below DEEP_ZOOM_THRESHOLD (1e-3) showed only the last live frame stretched, which went to a flat color (about 75% of the zoom on Mini Mandelbrot). Prototype 1.85.0 (`a61f82f`) as a third dive style, "Slow dive (test)": a steady 4 e-folds a second, 1.5 to 12 s (`slowDiveMs`, `steadyEase`), deep frames drawn live by perturbation against a reference orbit computed at the destination before takeoff (`setFlightReference`, `flightDeepLive` in renderer.js) for the Mandelbrot set, its Julia sets, Multibrot³, Tricorn and Celtic; the Burning Ship keeps the stretched frame (one reference drew streaks a third of the way down). Flash check (`store-assets/flash-check-slow/`): 2 to 12 transitions a second, no better than the quick flights, because the deep part now moves with real detail. The user liked it on the iPhone (build 651) and found the way out of a deep start still stretched; 1.85.1 (`4051ee1`) adds a second reference at the start view, and `flightRefFor` takes the nearer one in reach (Mini Mandelbrot to Seahorse Valley: every deep frame live both ways; way-out frames matched settled renders of the same views). 1.86.0 (user: "Replace full motion with slow dive. Call it full motion."): Full Motion flies this way, the menu is back to Full Motion and Blur, a stored "slow" reads as "full", Blur keeps the quick cubic flight, spiral dives are unchanged. Verified: lint, stamp, default identity zero, `flight-blend` (with new specs for the way out, the two-style menu and Blur's pace) plus `live-res`, `a11y`, `palettes`, `long-centers`, `first-run-tour`: 112 passed on webkit-iphone15 and chromium-desktop. Not verified: 1.86.0 on the user's iPhone (frame rate on long deep flights, battery), iPad, VoiceOver.
- DONE 2026-11-16 (1.83.0, `8f5d2cf`; pushed to the live site): flights no longer flash (WCAG 2.3.1). The check (`scripts/flash-check.mjs`, `1bcb26b`: the app's own flyToPlace on a fake clock at iPhone 15 size, 16 ms frames; a transition is a 0.1 swing in the mean luminance of a 140 pt square, a quarter of a 10-degree field at 30 cm, or WCAG's red measure; more than 6 in any second fails) found flights flashing in every style, not only Bands and Stripes: in 1.82.4 the default Smooth failed 8 of 15 flights, Bands 8x 12 of 15 (worst 19 a second), Stripes 9 of 13; the flashing is in the fast float32 middle of a 1 to 2.5 s flight, and the website's cold open (Seahorse Valley, Sunburst Fan) was among the fails. Fix, options 1 and 3 (user's pick): `src/render/flight-blend.js`, an overlay canvas over the main canvas that follows the picture through two 100 ms exponential stages during a flight and fades out 0.5 s after the landing's redraw (a touch cancels it at once); with Reduce Motion a flight is a crossfade (the view jumps, the old picture dissolves in 0.5 s). Blend time picked from 50/70/100 ms runs: 70 left Magnet I's Deep Foam at 6 (red, the limit itself). Verified: all 86 flights (15 flights x Smooth, Smooth Turbo, Bands 1x/8x, Stripes 1x/8x) now 1 to 5 transitions a second (median 2, output `store-assets/flash-check-1.83.0-tau100/`); Reduce Motion's crossfade 1 to 2 on all 58 1x runs; default identity zero; lint; `flight-blend.spec.mjs` (4 tests) plus `a11y`, `live-res`, `places-sheet`, `cold-open`, `controls-fade`: 117 passed on webkit-iphone15 and chromium-desktop. Not verified: a real iPhone (look, cost and battery of the overlay's copies, frame drops), iPad, 120 Hz, VoiceOver. The flight now reads as a motion-blurred zoom into a blur, then a dissolve into the place: less of the zoom's detail shows. 1.84.0 (`e896afe`, user 2026-11-16: the blur loses the feel of the spiral dives, so it should be an option): touch and hold (or right-click) Surprise me for a Dive style menu (`src/ui/dive-style.js`), Full Motion (the default, the flights as before 1.83.0) or Blur (this blend), kept in `fractalAtlas.diveStyle`; the website's first-visit flight always blurs (user's pick); Reduce Motion still dissolves. Known, accepted by the user: in Full Motion the flights flash as measured above, and so do the Carpet, Gasket and Apollonian spiral dives (8 to 11 transitions a second, 12 to 14 on the red measure, unblurred). Verified: lint, stamp, default identity zero, `flight-blend.spec.mjs` 10 tests (20 on the two quick setups) plus `cold-open`, `places-sheet`; the menu looked at in an iPhone-size screenshot. The user checked build 648 on their iPhone 15 the same day: "looks good". Not verified: VoiceOver (the die now reads as a popup button; holding is VoiceOver's double-tap-and-hold), iPad.
- DONE 2026-11-14 (1.82.0, `019057d`; pushed to the live site): first-run tour in the app (user idea and design 2026-11-14). `src/ui/first-run-tour.js`: six coach marks, one bubble at a time: pinch and drag, twist (both over the picture), then a ring round the die, Colors, the fractal picker (its first row is Places) and Share, with the bubble above the control. A tap anywhere or Next goes on, Skip on each but the last ("Done"), Escape ends it; a modal dialog whose bubble takes focus each step, Tab cycles Skip and Next, keys never reach the app's shortcuts. A step whose control is hidden in the current mode is left out. Shown once (`Platform.tour`, `fractalAtlas.tourDone`), app only (the website keeps its welcome card), 1.2 s after load; existing users see it once too (1.82.1, `5c102c9`, user 2026-11-14; 1.82.0 had skipped anyone who opened the app on an earlier day). `controlsBusy` keeps the toolbar shown while it is up. Cannot trip the rating prompt (that needs two opened days) or the cold open (website only). Verified: lint, stamp, `first-run-tour.spec.mjs` (7 tests) plus `controls-fade`, `cold-open`, `a11y`, `review-prompt`, `sw`: 102 passed on webkit-iphone15 and chromium-desktop; an iPhone 15 screenshot of each step looked at. Not verified: the app itself (the simulator or a real iPhone: the tour only starts natively), VoiceOver, an iPad layout. 1.82.2 (`8062263`, 2026-11-15, user said build it) adds a seventh, last step over the picture: the controls fade when the screen is left alone, touch anywhere brings them back; `first-run-tour.spec.mjs` 14 passed on the two quick setups. 1.82.3 (`1110162`, user 2026-11-15: "it blocks you from pinching"): the tour blocks nothing; only the bubble takes taps, gesture steps go on once the gesture changed the view, a tap on the ringed control does its job and goes on, an open sheet hides the tour until it closes; no longer aria-modal. Tour + controls-fade specs: 61 passed on the two quick setups. 1.82.4 (`e08c5c5`, design review): gesture bubbles near the top, control bubbles above the whole toolbar (not over the detail slider), shorter copy, arrow removed; 61 passed again; build 637 on the user's iPhone 15, where the user checked it: "it looks great" (2026-11-15). Left from the review: in landscape the gesture bubbles still overlap the top of the picture.
- DONE 2026-11-14 (1.81.0, `bc83c05`, merged from branch `worktree-agent-a9848635f47ce2ca5`; pushed to the live site): controls fade when idle (user idea 2026-11-14, chosen over moving the detail slider into the info card). `src/ui/controls-fade.js`: the whole `#controls` fades after 4 s with no touch, pointer, key or focus (0.5 s, instant with reduced motion), and any touch wakes it; while faded it takes no taps, so the waking touch presses nothing, and canvas gestures still run. It never fades with a sheet or menu open, a slider held, keyboard focus in it, or the welcome card up. A single fractal view then grows into the toolbar's space (user's choice): top-anchored, same pixel size (`resizeView` in `view-math.js`, exact centers kept), the toolbar returns as an overlay without a re-render, and a resize, mode switch or dual view puts it back in the flow. Share links, Back history, the info card and the canvas label read the shown geometry (`shownGeometry` in `state.js`). Off under automation; `setControlsFade` turns it on in `tests/visual/controls-fade.spec.mjs` (24 tests). Verified: lint, default identity zero, 123 tests on `webkit-iphone15` and `chromium-desktop`. Not verified: a real iPhone (touch feel, VoiceOver, rotation while grown).- DONE 2026-11-10 (1.80.5, `3ed0816`, merged from branch `worktree-agent-a0ce34fddbca0a161`; pushed to the live site the same day): the accessibility pass. `src/ui/canvas-a11y.js`: the main canvas is an adjustable element (`role="slider"`) whose label is the landed place's name, else the fractal's, with the depth in `aria-valuetext` ("40 times deeper"), written 350 ms after the view stops; VoiceOver's increment and decrement arrive as arrow keys and zoom by 2x (the canvas has no `tabindex`, so desktop arrow-key panning is unchanged; WebGL zoom fractals only, the pattern canvases are labelled images); `flyTo` announces "<place>, <fractal>" through the polite live region when a flight lands; `#errorBanner` is `role="alert"` (so "graphics turned off" is announced); `landedPlaceName()` in `hud.js` is shared with the info card. The Color and Places sheets already moved focus in and back (`toolbar-a11y.js`); the new `a11y.spec.mjs` (9 tests) confirms it. Checks: lint; `a11y`, `info-card`, `run-announce`, `sw`, `vector`, `color-sheet`, `app` and the places and dual specs on webkit-iphone15 and chromium-desktop. NOT verified: VoiceOver itself (that iOS WebKit sends arrow keys on increment and decrement is the agent's belief, only synthesized in specs; if not, the fallback is hidden zoom buttons), a real iPhone, the app's WebView, and whether the alert is spoken when the hidden banner appears. To try with VoiceOver: touch the canvas (name, depth, "adjustable"); swipe up and down to zoom; Surprise me says the place; the Color and Places sheets take and return focus; the focus box is not stuck top left; with VoiceOver off, pinch and drag still work.
- DONE 2026-11-10 (1.80.4, `0ea4c70`): sharper picker thumbnails. `scripts/render_thumbs.mjs` `SIZE` 192 to 384, the 35 `icons/thumbs/*.webp` re-rendered (316 KB to 732 KB, quality 82, about 400 KB more in the offline cache); the script now hides `#ruleChip` so the Corner Rules label stays out of its tile. Checked: a before and after contact sheet, lint, 14 picker specs. NOT verified: how they look on a phone.
- DONE 2026-11-10 (`acc6b35`): the two fixed waits in `tests/visual/dot-replay.spec.mjs` that asserted that no run starts (700 and 800 ms) now wait six animation frames (a link's run starts after two); the whole spec passed twice over (564 runs) on webkit-iphone15 and chromium-desktop first. The 1.55.5 failure's tests were never named, so the remaining real-clock tests are only candidates.
- DONE 2026-11-10 (1.80.1, `5644480`): the chaos-game progress ring around the Play button, replacing the `#runChip` counter: it fills by the run schedule's clock (not coverage, which is about 97% a few seconds in), stays when paused, closes and pulses at the end, holds 2.5 s, takes the shape's picked colour (`--run-ring`); the percent is on `aria-description` and `data-pct` (the label stays "Play replay" and "Pause replay"); the toolbar buttons also sit above the "detail" slider's touch area. 864 specs passed on webkit-iphone15 and chromium-desktop. NOT verified: a real iPhone and VoiceOver's reading of `aria-description`. The mock is local: `docs/mocks/chaos-run-ring-mock.html`.
- DONE 2026-11-10 (the backlog grooming, user-approved edits): shipped items closed (ring, thumbnails, blurbs, the accessibility sub-items, Spider, Magnet and sine), the finished code-structure plan removed from Now (its Done entry below stays), duplicates merged (Auto-dive and ambient zoom and tours; Shuffle colors into the OKLCH item; Skip the black interior with periodicity checking; maxIter past 8000 into Bird's Eye; Peano into the L-system curves), the `fractal-web-3d` path fixed, competitor names removed from this file, and the version and hash of the compass and Phoenix fixes corrected below (they shipped in 1.80.0; the 1.80.1 to 1.80.3 numbers were reused on 2026-11-10 for other changes).
- DONE 2026-11-08 (shipped in 1.80.0: work commit `5e9aedc`, whose CHANGELOG then numbered these fixes 1.80.1 to 1.80.3; they were folded into the one 1.80.0 entry in release commit `52ec9a1`, and those numbers were reused on 2026-11-10 for other changes; with the 1.80.2 text-selection fix and the Phoenix drag preview below): Phoenix and Julia:Phoenix draw the moving last-frame preview during a drag or pinch at every zoom, not only below 1e-4 (`gesturePreviewEligible` in `deepzoom.js`; the dual Julia pane still renders live); new `tests/visual/phoenix-drag-preview.spec.mjs` (the four Phoenix tests fail with the change reverted); 506 specs passed on webkit-iphone15 and chromium-desktop and default-identity showed 0 differing pixels. Also 1.80.2: `user-select: none` on the toolbar's buttons, labels and rows, so a double-tap no longer selects the "detail" text. Verified on the phone (user, 2026-11-08): the Phoenix lag near the zoom floor is gone. Not verified: whether the other controls stay responsive during a drag, and that VoiceOver's double-tap now opens the picker.
- DONE 2026-11-08 (shipped in 1.80.0: work commit `5e9aedc`, release commit `52ec9a1`; see the entry above for the renumbering): compass reset race. `resetRotation()` stops on a pointer-down, a flight or any other cancel, and a press on a vector view now cancels a flight or reset too. Reproduced on the old code in headless Chromium (a write during the reset was overwritten within one frame); on the fixed build a press then a write held, the no-press control finished at 0, and a flight froze the reset. Specs `app`, `vector`, `dual`: 590 passed on webkit-iphone15 and chromium-desktop. Not verified: a real two-finger twist on the phone.
- DONE 2026-11-05 (`de700d4`, 1.69.0): picker rows with a 64 px thumbnail, name and blurb (`PICKER_BLURBS` in `fractal-defs.js`, one column, two from 640 px), `aria-current` on the active row, the button's name is its label with the blurb as its description, and `ariaLabel: "Phoenix Julia set"` on Julia:Phoenix. Open: re-render the store "2-picker" shot at the next listing refresh; not verified on a real iPhone or with VoiceOver.
- DONE 2026-11-05 (`26293d1` merged in `13bedd4`, stamped `9c30123`, 1.70.0): the Sine L-plane (key `Sine L plane`, label `Sine L-plane`), a Mandelbrot-family tile after Sine plane. z0 = pi/2 checked against a float64 reference. No new ftype: `FTYPE.SINE` with `juliaC: null`; Sine Julia is its `dualParent` preset. Float32 only, five places; default-identity 0 differing pixels; the oracle within its gates. Open: the agent's Sine Julia blurb (`ddc86bc`, branch `worktree-agent-a11df06c397ca5a39`, not merged; it would replace the user's wording); `docs/learn-more-links.md` has a row for the L-plane saying "None" (checked 2026-11-08), and no rows for Spider, Magnet I and II, Sine Julia or Sine plane; "Sine L-plane" label is final (user, 2026-11-05); not verified on a real iPhone.
- DONE 2026-11-06 (the code-structure plan from the ES-module conversion, moved here by the 2026-11-08 backlog grooming): every step is done. Splits: `pattern-controls.js` (1.55.3, `702f1b0`), `vector-interaction.js` (1.55.4, `ff8a408`), `ifs.js` (1.55.5, `3fcad80`), then `digit-fractals.js` and `apollonian.js` (`88359a3`), `toolbar-a11y.js` (`2c98194`), `fractal-picker.js` (`c8c0258`), `dragon.js`/`lcurves.js`/`curve-view.js` (`f5ba282`), and the folder restructure into `src/` (`2772e2f`, 1.70.5). Safety nets: `check-duplicate-exports.mjs` in lint, `npm run smoke:scripts`, and the test-visual process-kill fix (`9c9fdf0`). Still open, low value: `// @ts-check` on the leaf files. Not recommended: a bundler, one session state object, regrouping `kochState`/`vectorColors`. Not verified: the iOS build and the real iPhone for the next release.
- 1.65.0 release prepared (2026-11-03, `/release`): tag `v1.65.0` on `527bf8a`, build 538, IPA `store-assets/1.65.0/ipa/App.ipa` (not uploaded; the upload and App Store Connect fields are the user's). Covers 1.55.6 to 1.65.0. Verified: lint; the full four-setup suite three times: before the release commit 3736 passed and 5 failed (two Jacob's Ladder first-run baselines, looked at and fine; two load flakes that pass alone, the pinch round trip and Paper cut on `webkit-desktop`; and the edge spec's control-bar ratio, recalibrated from 10x to 4x in `4f41f88`), after the stamp 3739 passed and 2 failed (`dot-replay` "fern, 100x" and Paper cut on `webkit-desktop`, both load flakes that pass alone; Paper cut takes 49 s alone against a 90 s timeout, so it is close to the limit under load), and the pre-push suite on the tag, 3741 passed and 2 skipped, none failed, the simulator real-build check (iPhone 17 Pro, iPad Pro 13", four shots each), every store screenshot looked at. Fixed in the release: the store script's hardcoded "Seven Looks." caption (now nine, `527bf8a`). Not verified: a Release build of 1.65.0 tapped through on a real iPhone (the phone has 1.64.2).
- Phoenix zoom floor lowered by measurement (1.64.2, 2026-11-03, user asked to change it, then to run the measurement): `renderer.js` `phoenixDeepProbe` (a test hook: the deep shader's iteration counts for an n x n probe) and `tests/visual/phoenix-depth.spec.mjs` compare the probe with an independent BigInt iteration of each pixel at a boundary point (found by bisection), by scale. Parameter space agreed at 100% from 1e-9 to 1e-15; Julia (two usable start points of four) agreed at 89-100% to 1e-13, 73-87% at 1e-14, 14-71% at 1e-15. The floor was `FLOOR_STEPS` of the 2^-48 fixed-point grid, 7.1e-12; the view's center is a double (the reference orbit and the pixel offsets come from it; the grid only places the exact fallback for glitched pixels), so it is now the double-center formula with a minimum of `PHOENIX_MIN_SCALE` = 1e-13: 2.2e-13 at |c| = 0.5, about 30 to 70x deeper than before. Verified: lint; `phoenix-depth` and `zoom-floor` specs on both projects; `default-identity.mjs` zero differing pixels; 586 specs (app, dual, info-card, places-sheet, styles). Not verified: a real iPhone; a hand zoom through the Phoenix places at the new floor (the measurement is of the shader's counts, not of a drawn picture); other Phoenix boundary points beyond the three measured.
- Longer-center places (1.64.1, 2026-11-03, user approved after the explanation): `places.js` `GOLDEN_RE`/`GOLDEN_IM` are 1/sqrt5 and 2/sqrt5 to 160 digits (integers; 2*re = im exactly, 5*re^2 within 1e-160 of 1), used by Golden Glide and Golden Dive; `view-math.js` `exactFromDecimal`, `decimalDigits`, `exactFromPlace` read a place's text into the exact center (fraction length from its digits and its scale, 576 bits for 160 digits; a place with 18 or more significant digits qualifies, so Spiral Cluster's 19-digit text now lands exact too, harmless at 1e-3); `teleport.js` `flyTo` sets the pair on landing and clears any stale pair on every other landing (fixes the "flight lands on the same double as a stale pair" leftover); `tests/cases.mjs` reads the two constants. Verified: lint; `long-centers.spec.mjs` (5) on both projects, including a 1e-60 zoom on from Golden Dive that matches the integer-computed point (the doubles alone give a flat view); `default-identity.mjs` zero differing pixels; 524 specs on both projects (long-centers, apollo-exact, exact-center, zoom-floor, app, dual, share-menu, info-card, places-sheet, cold-open). Not verified: a real iPhone; the spiral dive's frames still run on doubles until the landing snaps to the exact center.
- Apollonian gasket from an exact center (1.64.0, 2026-11-03, user asked after a measurement): `apolloFrameExact` runs the chain of inversions with `w0` as a BigInt at `exactBitsFor(scale)` bits (K, L and the choice of dual disk stay doubles; `apolloFrame` takes an optional `exact`), used whenever the view has an exact pair or scale is below `exactRender.apollo` (1e-13); below `exactRender.apolloRescale` (1e-15) the shader gets K*scale and L*scale and applies them to uv*2 (`u_apoRescale`), so nothing overflows float32; the floor is `APOLLO_MIN_SCALE` = 1e-100 (a choice, not a limit). Measured first (scratch script): at Golden Dive's exact point the chain takes 27 steps at 2.8e-12, 46 at 1e-20, 118 at 1e-50, 370 at 1e-200 (cap 100000), 0.03 to 0.1 ms per frame at 192 bits, and w0 is right to the last double with about log2(1/scale) plus a few dozen bits; today's double chain is wrong (error 1.3) from about 1e-20. Verified: lint; `apollo-exact.spec.mjs` (11) on both projects; a view moved 60 px equals the original 60 px over at 1e-20, 1e-50, 1e-100 (mean 0.004 to 0.006, over16 0; the code before the change draws one flat color there); the exact chain matches the float64 chain at four shallow views; Golden Dive, Jacob's Ladder and Triangle Dive draw the same through the exact+rescaled path (mean 0.0002 to 0.03); `default-identity.mjs` zero differing pixels; 608 specs on both projects (apollo-exact, zoom-floor, exact-center, digit-infinite, deep-exact, app, dual, share-menu, info-card, places-sheet); a contact sheet of the five depths (1e-3 to 1e-100) looked sharp. Not verified: a real iPhone, a view that sits on a tangency point (its chain stops early at any depth, as before).
- Infinite zoom for Carpet and Gasket (1.63.0, 2026-11-03, user asked for it; built by an agent in a worktree, merged in `d65f9c8` from `651ddc5`): the exact BigInt center now grows with the zoom (`state.ef` fraction bits, `exactBitsFor(scale)`, 192 bits as before until scale 2.9e-39, then 64-bit steps), `digitCellFrame` reads the cell address and holes from its digits (Gasket from the bit strings, Carpet from base-3 digits), no level cap, and the floor is `DIGIT_MIN_SCALE = 1e-300` (levels 628 Carpet, 997 Gasket); links carry `ex`/`ey` at a length set by the link's own `s` (scales above 2.9e-39 are identical to 1.62.x links; older builds open deeper links at the double), Back keeps `ef`. Verified: lint; `digit-infinite.spec.mjs` (28) and `zoom-floor.spec.mjs` updated; a view moved 60 px equals the original 60 px over at 1e-20, 1e-40, 1e-100, 1e-200, 1e-290 (mean 0 to 0.0013; the pre-change code fails at 1e-20 and is flat from 1e-40); the 11 Carpet and Gasket places draw identically through the exact and float64 paths; `default-identity.mjs` zero differing pixels; on main after the merge 611 specs passed (digit-infinite, exact-center, deep-exact, deep-exact-edges, zoom-floor, app, dual, share-menu, info-card, places-sheet) on both projects; on the user's iPhone 15 (Release build, 2026-11-03) Carpet and Gasket were perfect past 1e15x and the phone stayed cool. CPU cost of the frame: 0.005 to 0.045 ms at 1e-290 on the Mac. Not verified: speed and battery during a long live drag at 1e-290 on a phone; `webkit-desktop` and `chromium-iphone15` projects; the whole visual suite.
- Exact view center and zoom floor (1.62.4 to 1.62.8, 2026-11-03, user chose the expensive fix, Mandelbrot family first): deep views keep their center as a BigInt pair (`ex`/`ey`, 2^-192 units) beside the doubles, moved by offsets in pan, pinch, wheel, box zoom, keys and Back (`ba9c60f`, 1.62.4); share links carry `ex`/`ey` only when the doubles aren't the center, old links open at their doubles, bad pairs are ignored (`0df5b47`, 1.62.5); below scale 1e-13 the reference orbit and the 8x8 reference search run in BigInt (`ade1e90`, 1.62.6); a zoom floor through `limitScale`: escape-time family 1e-30, Apollonian/Newton/Phoenix two last-digit steps, Nova as before, Carpet and Gasket none yet (`d3c6d10`, 1.62.7); the dual button carries the exact center (`21f8498`, 1.62.8). Verified: lint; new specs `exact-center` (14), `deep-exact` (22), `deep-exact-edges` (13), `zoom-floor` (5) on `webkit-iphone15` and `chromium-desktop`; a view moved N pixels equals the original N pixels over (mean 0.002 at 1e-16 to 1e-33, 9.4 with the exact path off), `default-identity.mjs` zero differing pixels; every place above its floor. Float32 deltas were measured clean to 1e-33, grainy by 1e-36 (Mac). Not verified: a real iPhone (speed, heat, denormals), the float64 oracle below 1e-13 (it cannot go that deep), the whole visual suite.
- Halo and Paper cut Looks (1.60.0, 2026-11-03, user approved after seeing mock-ups and the build's screenshots; branch merged in `fdaefb8`, version in `b9bec8c`): both share Relief's compiled program (style codes `ha` and `pc`; no new program, `warmColorVariants` unchanged); Halo glows the interior from log(1+|D|) over the palette (the cardioid and bulb shortcut is skipped for this style only), with a different formula for Julia sets (D decays and underflows in float32, so the glow comes from the iteration where |D| falls below 1e-3), and is greyed on the Burning Ship and Celtic (their non-escaping regions saturate D and draw flat white); Paper cut layers every 2 iterations of the smooth count, mixed with cream, with a shadow from the gradient of the count gated against the upper-left light. New Looks: Halo on Inferno, Paper cut on Twilight. The Color sheet's Looks grid is 5 plus 4 on phones and the Custom tab's style row wraps to two rows, so the sheet is taller (354 px, 41.5% of an 852 pt screen, up from about 324 px); a sheet-height guard went from 40 to 35 percent. Verified: lint; `default-identity.mjs` zero differing pixels in every state, on the branch and on main; the float64 oracle within its gates on calm views (higher on chaotic and deep views; Halo "fails" on Ship, Celtic and Armada because it draws Smooth there by design); 480 specs passed on main on all four setups after re-recording the two Color sheet baselines (looked at them) and writing the eight new style baselines. Not verified: iPhone cost and battery. Halo's cost: about 99 ms against Relief's 21 ms at the Mandelbrot opening view (the cardioid and bulbs now run to `maxIter`) and about 1,191 ms against 938 ms at deep Seahorse, measured at heavy machine load, so rough. Halo at the deep Rabbit Hole place (1e-3) is one flat orange fill.
- Coherence pass from the 2026-11-03 design review (1.61.1 `3253f7a`, 1.62.0 `b56ef24`; user asked for the recommendations to be implemented): the pattern shapes' color button opens the same Color sheet as the fractals (`color-sheet.js`: `openSolidColorSheet`, a five-by-two grid of the ten flat colors with Done), so `#colormapMenu` and its code, CSS and element are gone; the sheet's arrow keys no longer pan the view behind it (`rovingRadios` stops propagation, which also fixes the fractals' palette grid); the pattern shapes' info cards no longer show "Browse places" (they have no places), which also lets a description fit on the landscape phones; the info card's technical line breaks between readings instead of inside one; sentence-case "Chaos games" and "Corner rules"; the Places row says "named places to dive into"; the info and dual buttons are named "Info card" and "Dual view"; the palette-only fractals' color button says "Choose palette". Verified: lint; on `webkit-iphone15` and `chromium-desktop`, 552 specs after 1.61.1 and 1103 after 1.62.0 (plus the color specs on the way), the old menu's tests rewritten for the sheet. Looked at the new sheet on a 393 px phone next to the palette-only sheet. Not verified: real iPhone, VoiceOver on the new sheet, landscape by eye (the specs check fit on 852x393 and 667x375). Then 1.62.1 (user chose the corner-brackets icon, option A of seven mocked in the real toolbar, and a rename): the Reset button is now four corner brackets named "Show whole shape" (it was a house named "Reset view"), in all six toolbar rows; 551 specs on two setups. Left open, needs a decision: the fractal picker has no title or Done while the sheets do.
- Penrose tiling by deflation (1.61.0, 2026-11-03, user approved the merge after seeing the screenshots; merged in `f6d5208`, version in `af8e5e7`): finer tiles as you zoom, down to about 1e15, instead of one fixed patch. `penrose.js` is rewritten to cut Robinson triangles from the viewport (the L-system walker `PENROSE_TILING` is gone from `lsystem.js`); the level follows the depth slider (now 1 to 8, default 5) plus the zoom, levels cross-fade (Play fades from level to level; reduced motion snaps); the exact view center is kept as a 128-bit fixed-point origin plus a small double offset, so deep views stay exact (`ox`/`oy` in the view, `ex`/`ey` in links); deep views color thick and thin rhombs by tile type. Links: new ones carry `pv=2`; 1.59.0 links open framed on the whole star with depth 9 read as 8. The info card says "Each level cuts every tile into smaller ones, so the tiles get finer as you zoom in." and shows "(+N from zoom)". Verified: lint; `penrose.spec.mjs` (29 tests, including drawn edges against an independent 256-bit reference at 8 places from 1e5 to 1e15, worst error under 0.02 px); on main after the merge 382 specs passed on `webkit-iphone15` and `chromium-desktop` (penrose, vector, info-card, share-menu, solid-colors); `default-identity.mjs` zero differing pixels; the `mode-penrose` baseline re-recorded on all four setups after looking at it. Not verified: raster speed and memory on a real iPhone (headless software canvas: a full depth-5 frame zoomed 180 to 525 ms, a gesture frame 30 to 55 ms; dropping the glow above about 20k triangles is the fallback), real multi-touch, real Safari. Every tile edge is drawn twice (once per rhomb); deduping would roughly halve the segments but needs the P3 edge-arrow rule, not derived. A frame caught mid-fade can look fuzzy.
- Penrose Tiling (1.59.0, 2026-11-03, user chose it after seeing the L-system picture; merged in `d72825f`, version in `71c8750`): a `penrose` entry in `LINE_CURVES` (new `penrose.js`, `PENROSE_TILING` in `lsystem.js`), depth 1 to 9, in "Build level by level"; the L-system is the three-source-verified one (1,780 segments at depth 4, 7,920 at depth 5; 995 distinct edges at depth 5, which is what is drawn), colored by distance from the star's center (by angle left a hard seam, by edge direction gave five near-identical colors). Verified: lint, the new `penrose.spec.mjs` (68 of 68 on the branch) and 747 specs on main on two setups. Known limitation: the L-system grows a patch outward with same-size tiles, so zooming only magnifies the same rhombs and never adds finer tiles; a deflation-based prototype (a throwaway page in the git-excluded `scripts/penrose-deflation-spike/`) was started 2026-11-03 to see whether finer tiles at zoom are worth integrating. Not verified: iPhone performance at depth 9 (up to about 50k edges).
- 24 new places (1.58.0, 2026-11-03, user approved the top 24 of a research agent's 40; branch merged in `1694b25`, version in `714621c`): Mandelbrot 18 to 24, Burning Ship 9 to 11, Tricorn 10 to 11, Julia Rabbit 2 to 5, Carpet 5 to 7, Gasket 4 to 5, Apollonian 6 to 9, Newton 4 to 6, Celtic 7 to 8, Multibrot 7 to 8, Phoenix 6 to 7, Julia Spiral 5 to 6 (total 107 to 131, so the picker's Places row reads 131), each with a thumbnail; coordinates were found by the research agent's CPU renders and each place was flown to in the real app at 390x844 and matches (Triangle Dive's spiral flight works, 7.7 s, lands upright). Only "Feigenbaum Point" is an established name; "Starfish" is from memory of Wikipedia's gallery, unverified. The user will review Zipper (a Gasket view that is mostly flat purple); the research agent's reserve "Twin Lace" (0.5, 0.5, scale 0.35, rotation 0.5236) looked better. 16 reserve places were not added. Not verified: phone performance and the float32 deep views on a real device. See STRATEGY.md for the store-listing follow-up.
- Corner Rules, restricted-corner chaos games with zoom (1.57.0, 2026-11-03, user idea and approval 2026-11-02; branch merged in `4370fcc`, version and changelog in `5913170`): one "Corner Rules" entry, last in the Chaos Games picker group, deals a rule on each tap from a shuffled list (the first deal in a session is always the diamond, so the thumbnail is stable; it never repeats the rule on screen), with an "Another rule" button beside Play; seven rules (square: never the same corner twice, never the next clockwise, never the opposite, after a repeat no neighbour; hexagon never the opposite; pentagon never the same twice, never the next). New `corner-rules.js` holds the rules as small finite-state machines and a graph-directed zoom sampler (a node is a map plus a state), so zooming keeps the true shape at any depth, overlapping copies included; hooks in `ifs.js`, `fern.js`, `modes.js`, `share.js` (`ru` field), `chaos-run.js`, `hud.js`, `compass-ui.js`, `index.html`, `state.js`, `vector-interaction.js`, `fractal-defs.js`, `sw.js`, `app.js`; the rule name shows in a chip and on the info card; Play shows barred corners as faint rings. Verified: lint; the agent's `corner-rules.spec.mjs` on all four setups (it broke the sampler on purpose twice and the checks caught both); the sampler against the real game by total-variation distance and reachable support to 16,384x; and on main after the merge 1,085 specs passed on `webkit-iphone15` and `chromium-desktop` (corner-rules, app, vector, places-sheet, share-menu, info-card, dot-replay, dot-colors, shape-finish, solid-colors, sw, review-prompt). The `mode-corners` picker baseline was recorded on all four setups after looking at it. Not verified: phone performance and the Play run on a real device; the full suite has not run. The Wikipedia link row is in the local `docs/learn-more-links.md`.
- First-visit work (1.38.0) checked on real devices (user, 2026-11-02: "completed, it works"). Earlier checks: the app side in the simulator 2026-10-20 (iPhone 17 Pro and iPad Pro 13", build 258: whole set, no flight, no card, iPad toolbar unchanged, no crash); the cold-open flight on a phone 2026-10-23. The welcome card's placement, Back on a share link and the link preview in Messages and Slack, which were listed open on 2026-10-23, are covered by this sign-off.
- Longer chaos-game demo (user, 2026-11-02: "I think this is done"; shipped in 1.55.0, 2026-11-01): Play on the dot shapes is a run of about 15 s with 100 jumps shown one at a time and the path behind the dot, then it builds the picture and hands over to the normal render; panning, zooming or turning no longer ends a run; a points-and-coverage counter shows during a run and on the info card; each run has a six-digit seed on the info card and in links made after a run, which replay the same run (not under reduced motion). The spec's last step, polygon variants (hexagon, carpet), was not part of 1.55.0 (the pentagon came in 1.54.0); more polygon and restricted-corner shapes are under the Chaos Games items under Next.
- Rating prompt in the iOS app (1.56.0, 2026-11-02, user approved the build and the trigger the same day): the app asks iOS to show its rating sheet once, after the app was opened on 3 different days and the person saves an image to Photos or completes a share (a dismissed share sheet doesn't count). Pieces: `RateAppPlugin` (Swift, in `FractalBridgeViewController.swift`; `AppStore.requestReview` on iOS 18+, `SKStoreReviewController` before), `Platform.requestReview()` and a boolean result from `Platform.share()` in `platform.js`, the decision logic and its few dates in localStorage in `review-prompt.js` (3 days, at least 120 days between asks, asks 2 s after the save, never on the web), the hook in `share-menu.js`, `review-prompt.spec.mjs` (decision, storage, web no-op, the app flow with stand-ins). Verified: lint, the quick tier (29 passed across the new spec, `share-menu` and `sw`), and an Xcode simulator build (compiles). NOT verified: the real sheet (iOS only shows it from the App Store build or a Debug build; TestFlight never shows it), so check it on a Release or Debug build on the phone; the whole suite has not run — `d320353`
- Places sorted by depth (1.55.6, 2026-11-02, user idea and request the same day): `placeGroups()` in `places-sheet.js` orders each fractal's places shallowest to deepest by view scale (a larger scale is shallower; stable for ties), with no control, since the user asked for the sort itself. `places-sheet.spec.mjs` checks the order, and the sheet's baseline was re-recorded after looking at the new image (all four setups). The same commit renamed the picker group "Dots that build up" to "Chaos Games" (a label in `PICKER_LAYOUT` only). Not built: a flat list across fractals and a toggle between orders. Verified with lint and the quick tier (452 passed); the other two setups' baselines for the places-sheet image were re-recorded but the full suite has not run — `387eb4e`
- ES-module conversion and the first file splits (2026-10-30 to 2026-11-01, from the "why not just do the whole conversion?" discussion): every app file is a module (1.53.1 to 1.53.11; `index.html` loads only `app.js`), shared `let`s are written only through setters in the declaring file, `test-hooks.js` exposes every export to the tests when `navigator.webdriver` or `localStorage["fractalAtlas.test"]` is set, `npm run stamp` versions the imports, and `scripts/check-test-globals.mjs` (in lint) checks it all. Then splits: `view-math.js` and `hud-format.js` (1.53.14, 1.53.15), `color-styles.js` with the renderer no longer importing `state.js` (1.54.1), the box-zoom flags into `interaction.js` (1.54.2), `hudVisible` into `compass-ui.js` with `showHud()` (1.54.3), the settle timer with `cancelSettle()` (1.54.4), `paneState`/`paneHistory`/`paneRenderer`/`shownPane` (1.54.5), `share-menu.js` (1.54.6, with `share-menu.spec.mjs` first), `hud.js` and `deepZoomEligible` into `deepzoom.js` (1.54.7). Also: picker thumbnails precached for offline use (1.53.12) and `render_thumbs.mjs` fixed for the test flag.
- Fractal picker regrouped (1.44.1, 2026-10-24, approved the same day): a display-only `PICKER_LAYOUT` in `fractal-defs.js` (sections "Zoom forever" and "Watch it grow", each with titled groups) replaces `FRACTAL_CATEGORIES`, and the loop in `compass-ui.js` builds the picker from it. Zoom forever = Mandelbrot family (Mandelbrot, Burning Ship, Tricorn, Celtic, Multibrot³, Phoenix), Julia sets (Spiral, Rabbit, Dragon, Phoenix; no longer below the fold), More to zoom into (Newton, Apollonian, carpet, gasket); Watch it grow = Build level by level (Koch, tree, Hexaflake, dragon, Hilbert, Gosper, arrowhead) and Dots that build up (fern, Sierpinski triangle, Lévy, Vicsek). The Hexaflake went under "level by level" instead of "dots" as first proposed, since 1.43.0 draws it as exact hexagons by level like the tree. `category`, `FRACTAL_CONFIGS` order and every share-link key are untouched; no label tweaks. The new `app.spec.mjs` test checks every fractal and mode appears exactly once, in `PICKER_LAYOUT` order, on all four projects. Looked at on a 390 px viewport in headless Chromium, not on a phone. The Places sheet's sections should follow this order — `631eda8`
- `app.js` split into plain scripts (2026-10-23, from step 2 of the proposed order of work): a pure move along the section headers into plain scripts (the commit says 10; among them `places.js`, `deepzoom.js`, `renderer.js`, `state-colors.js`, `render-layout.js`, `modes.js`, `interaction.js`, `compass-ui.js`, `teleport.js`, `colormap-picker.js`, `color-sheet.js`, `share.js`), section order kept; `app.js` is now 158 lines. `deepzoom.js` has no DOM references and needs only `FTYPE` and `PHOENIX_P` from `configs.js` (checked 2026-10-24), so it can move into a Web Worker once the reference-orbit callers are made asynchronous — `b7fb4a4`
- Curated palettes and an upright Burning Ship (1.44.0, 2026-10-24, from the "Curated palettes" and "Burning Ship looks like a ship" items): (1) a default palette per fractal, `defaultColormap` in `FRACTAL_CONFIGS` (Burning Ship Fire, Tricorn Classic, Multibrot³ Viridis, Phoenix and its Julia set Hot, Carpet Glacier, Gasket Plasma; the rest stay Inferno), chosen from contact sheets of every fractal's opening view and places in each palette; and an optional `colormap` per Surprise-me place. `colormapPicked` in `state-colors.js` (in memory only, like `fractalMemory`, which keeps views and not palettes) is set by a palette pick in the Color sheet, a Look other than Default, or a share link naming a palette other than the fractal's own default; until then `applyDefaultColormap` (from `selectFractal` and `flyTo`) follows the fractal or place, and the Default Look and Reset (`releaseColormapPick`) put the defaults back. The Default Look's palette is the default of what's on screen (`lookPalette`). Links keep the palette they name (a link without `cm=` is Inferno, as before). (2) The Ship's classic upright picture: `state.flipY` (from `config.flipY`) mirrors the view's imaginary axis last, after the rotation, in `main()` of the escape-time shader (`u_flipY`), `screenToComplex`/`centerForAnchor`, the perturbation reference grid (`chooseReference`) and the deep-zoom gesture preview; the iteration is untouched and `cx`/`cy` stay real coordinates, so Back history carries the flag and links are unchanged except `fl=1`, written only when on and read only for a fractal that has it (old links open exactly as before: `scripts/default-identity.mjs` proves the old path pixel-identical). The places moved from a half turn to rotation 0 (Stingray to `Math.PI - 2.5`) and now look like the classic picture, mirrored left to right from before; Surprise me from an old-link view takes the upright picture at takeoff. The Julia pane is symmetric top to bottom and takes no flag. Checked against the float64 oracle with `oracle-compare.mjs --flip 1` (ship, armada and deep twinships in six styles, within the gates and equal to the old orientation's numbers), 29 identity states with the 26 earlier ones at zero differing pixels, `palettes.spec.mjs` (new) and the covering specs on all four projects. Baselines re-recorded for the Ship, Tricorn, Multibrot³, Phoenix, Julia Phoenix, Carpet and Gasket (and their places) and the Ship's style baselines; the style specs now pin Inferno. Not checked on a phone. What's left is the "Palette follow-ups" item under Next — `8033d0d`
- Hexaflake rebuilt as exact hexagons (1.43.0, 2026-10-24, user idea): `hexaflake.js` draws a hexagon as seven at 1/3 scale (middle plus six at 2/3 out, 60° steps) level by level, the way `pythagoras.js` does squares, on its own canvas and control row (`hexaflakeCanvas`, `createHexaflakeView`, `hexaflakeAdaptive`, plain reference `hexaflakeHexagons`): depth slider 0-6 (default 4) with the play and hold-and-slide buttons, only the hexagons on screen at any zoom (disc culling, ~1 canvas px leaf limit, 40,000-hexagon budget, a 3 px pass during drag and pinch, levels added past the slider by zoom), flat shade per level drawn back to front (hue turned 18° and brighter each level, so the gaps show the parent), levels hidden behind a hexagon that covers the canvas are skipped and hexagons over 4,000 px are clipped to the canvas (Canvas2D is float32). Twist, Back, Reset, info card, Save/Share and the color picker work as for the tree. `m=hexaflake` links keep working: 1.42.0 links (points value `n`, no depth) open on the same part of the shape and the depth `dp` is written only when it isn't the default; the chaos-game entry is gone from `fern.js`. Tests: the four IFS hexaflake tests in `vector.spec.mjs` replaced by seven for the new geometry, plus hexaflake cases in the shared adaptive, culling, zoom, twist, pinch and extreme-view loops; `mode-hexaflake` baseline re-recorded. Not checked on a phone. Left from the old item: the Sierpinski triangle (3 maps) and Vicsek (5) could move onto the same engine — `d14f6d1`
- Hexaflake (1.42.0, 2026-10-23, user idea): an IFS mode on the chaos-game engine (`fern.js`), seven maps at scale 1/3 (one in the middle, six around it); points slider, share links (`m=hexaflake`), twist and zoom as for Vicsek; picker thumbnail, learn-more row, four tests in `vector.spec.mjs`. Also fixed `render_thumbs.mjs` (`Page.enable`), which let the welcome card into thumbnails. Not checked on a phone yet — `d818399`
- Pythagoras tree shading (1.41.1, 2026-10-23, user idea): squares lit from the upper left by their lean, brighter from trunk to twigs, every other level's hue turned 45°; the light stays fixed on screen under a twist. `TREE_SHADED` in `pythagoras.js` switches back to the flat look. About 10% more frame time at depth 12. Checked by the user on a phone — `667576b`
- Relief (1.41.0, 2026-10-23, user request): a seventh color style and Look (Classic palette), the fractal lit as an embossed surface. Lambert shading (height factor 1.5) of the unit gradient of the escape potential, `J^T z` from the derivative Edge glow tracks, times the smooth palette color; the light is fixed at the upper left of the screen (the gradient is turned by `u_rotCos`/`u_rotSin`). It is Edge glow's compiled variant (`COLOR_VARIANT 1`) with `u_style == 6`, so the default program is untouched (`scripts/default-identity.mjs`: 26 states, zero differing pixels), the same fractal types (no Phoenix), share-link code `rl`. Oracle (`oracle.py` `relief`): blurred difference 0.16-1.29 over the twelve gate views. Known look, from the prototype review: bland on shallow views, striking at mid and deep zoom; the Ship and Celtic show creases where their folds are (the potential's gradient really is discontinuous there). Not done: a gloss highlight, a light-direction control, a phone cost measurement (it should cost about what Edge glow does). The sheet's style row went to 11 px so seven fit at 360 pt, and the sheet's width cap from 460 to 540 px so seven Looks share a row on an iPad. `default-identity.mjs` now pins 16 passes (its reference predates the 8-pass default and it failed on clean HEAD) — `4b5fb4f`
- Flight changes of 1.40.2 and 1.40.3 reverted (1.40.4, 2026-10-22): the owner reported they did not work. `app.js` and the tests are identical to 1.40.1's; the CHANGELOG keeps both entries and adds 1.40.4. What was tried and what is still open is the item under Next, "Flight time and detail during deep flights" — `2ff4c0d`
- Color styles on for everyone (1.40.0, 2026-10-22): the styles flag is gone (`stylesEnabled`, its reload helpers, the flag-off tests and the diag panel's Styles button); the Color sheet, Looks, Custom tab and the `st`/`cd`/`co` share-link fields are always on. The `## Unreleased` notes became the 1.40.0 entry. Phone checks passed first (flags on in Safari and in the app: costs per style at the opening view and at depth, drags, flights, VoiceOver); results are in the telemetry item above. Not yet in an App Store build — `70183b0`
- Color sheet fix pass, behind the styles flag (2026-10-22), from an independent design review and the owner's answers: the Looks are a grid with every tile on screen (four across on a phone, one row on an iPad) and both tabs are the same height, so the tab bar never moves; Classic and Inferno are palettes, so the Looks start with a Default tile (Smooth on Inferno); one set of plain names everywhere (Smooth, Bands, Edge glow, Stripes, Orbs, Rays) with the slider renamed Repeat, display names only (the `st` ids and share links are unchanged); a plain tap on the fractal closes the sheet while a drag or pinch leaves it open, and the closing tap doesn't also glide in dual view; on Newton, Carpet, Gasket and Apollonian the color button opens the same sheet with only the palette grid; Phoenix shows the style it draws; Reset, slider values on screen, roving focus in the radio groups, Done named "Done", the scroll position kept on a rebuild, the color button's name includes the Look; a 360 pt phone, landscape, 1.5x and 2x text and a centered iPad sheet; thumbnails re-rendered for the six Looks (94 KB). The Looks are about 38% of an 852 pt screen, both tabs, up from the 20% and 30% of the first rework, because Reset's 44 pt row and the grid's two rows share one height. `scripts/default-identity.mjs`: 26 states, zero differing pixels — `29febe2`, `799750c`
- Coloring Style selector and Looks, built but dark (2026-10-21): behind `localStorage["fractalAtlas.styles"] = "1"` (or load the page with `#styles`; `#styles=0` turns it off), so the live output is unchanged (`scripts/default-identity.mjs`: 26 states, zero differing pixels). Six styles on the escape-time fractals: Smooth, Bands, Glow (exterior distance estimate, `dz/dc` as a 2x2 matrix for the folded maps, saturated at 1e30 for float32), Stripes (windowed stripe average, frequency 4 from x and y with no trig) and the Point and Cross orbit traps (offered up to ~1,000x deep, they color the interior); each costly style is a compiled variant of the escape-time shader, so the default program's code is untouched. Phoenix has Smooth and Bands; Newton, Carpet, Gasket and Apollonian keep their own schemes. A Color sheet on the color button (Looks tab: Classic, Inferno, Edge glow, Iteration bands, Stripes, Orbit trap, Cross trap with `icons/looks/` thumbnails from `scripts/render_look_thumbs.mjs`; Custom tab: style, palette, bands and shift), share-link fields `st`/`cd`/`co` (lenient, written only when not the default) and info card lines. Checked against a float64 oracle (`scripts/oracle/oracle.py`, `scripts/oracle-compare.mjs`; gates in `tests/README.md`) including the perturbation path, and by `styles.spec.mjs` and `color-sheet.spec.mjs`. Phone checks and flag removal are the item under Next — `acb3c1d`, `d37c39c`, `7592bdc`, `114a6f0`, `ce33ccb`, `0b9638a`, `45711eb`, `0677b34`
- Viewport-adaptive Koch, tree and dragon, with the vector-mode speedups (1.39.0): the three views build only what's on screen each frame (a piece wholly off screen stays a chord or is skipped; pieces under a pixel stay straight; a vertex budget bounds the frame), and add levels beyond the depth slider as you zoom, so detail no longer runs out at ~13× / 2× / 1×; the info card shows "(+N from zoom)". The dragon is drawn from its two-map form (matches the L-system curve to 4e-15 at depths 0-16); Koch/dragon/other line curves use typed arrays and stroke in groups of 256 segments, the tree fills in groups of 32 squares (Canvas2D cost per path grows faster than its size). Hilbert, Gosper and arrowhead share the faster stroke path. `tests/visual/vector.spec.mjs` checks geometry against the old generators, that culling changes no pixel, zoom detail, twist at depth and nonsense views. Left open: a lighter level of detail while a gesture is in progress (the dragon at depth 16, zoomed 4×, is the heaviest frame measured) — `3232da9`
- First-visit experience on the web and link previews (1.38.0): a first web visit with no share link flies from the whole set to one of five showpiece Mandelbrot places (Seahorse Valley, Mini Mandelbrot, Elephant Valley, Double Spiral, Sunburst Fan) with the info card open; a dismissible welcome card (name, one line, App Store link, Privacy · Support; shown every web visit until closed, never in the app); `<meta name="description">` plus `og:` and `twitter:card` tags with `icons/og-image.jpg`; the opening view reads "The whole shape"; on website windows 900px and wider the toolbar rows sit in a centered 760px column (web only, `html.web`, so the iPad app is unchanged). Visit state lives in `Platform.welcome` (`platform.js`); `tests/visual/cold-open.spec.mjs` covers the three paths, and the visual suite, store-screenshots and thumbnail scripts pre-set the storage keys. App checked in the iPhone and iPad simulators (no flight, no card, iPad toolbar unchanged); the phone checks and the info card's new line on screen in the app are still open (see Now) — `189e823`
- 1.37.0 (build 245) submitted for App Review 2026-10-19 with the listing copy updated to 24 fractals and 98 places in English and French (`listing/copy/listing-1.37.0.md`), Spanish added (`copy/listing-es.md`), What's New covering 1.30.1–1.37.0, the new `2-picker` screenshots (iPhone 6.3", iPad 13") and the app preview videos. Screenshots and promo images now come from `scripts/store-screenshots.mjs` — `82cf394`
- Apollonian gasket (1.36.0, user idea 2026-10-17): the (−1, 2, 2, 3) packing by iterated inversion in its four dual circles, colored by inversion count (mirrored cycle of 24, offset 6 so Inferno's big disks are purple, not black; capped at 500 per pixel, capped pixels get the colormap's average). Deep zoom composes the inversions the whole view shares into one Möbius map in float64 (`apolloFrame`); checked sharp at 1.4e15× in headless Chrome. Info card shows the integer curvature of the circle under the center when it's visible. Six Surprise-me places, five of them repelling fixed points of three-inversion words (they repeat every φ⁶ ≈ 17.94×), including the 4.7e-12 spiral dive Golden Dive. Not yet checked on a phone. The listing's "23 fractals" is now 24 — `9e5abfe`
- Phoenix deep zoom (1.34.0): float32 perturbation against one float64 reference, and a pixel that glitches continues in exact fixed point from Z[m] + d. 100% agreement with float64 at 1e-9 and ~0.3 s full screen on an iPhone 15 in the spike (`scripts/precision-spike.html`, not committed); all-fixed-point was 2–4 s and its long draws lost the phone's WebGL context. Exact steps capped at 600 per pixel, 4 refinement samples, self-test on first use. Checked by the user on their iPhone 15 (website, 1.35.2): Phoenix and Newton (incl. near the central star, 1.35.1) both sharp at depth — `362a355`
- Newton deep zoom (1.33.0), in place of the "Newton perturbation" item: away from the origin, deep views render in exact 16.48 fixed point (WebGL2 uints) and stay sharp to ~1e-11 (float32 blurred past ~1e-4). ~0.2 s per full-screen pass on an iPhone 15; self-tested on first use, float32 fallback. The renderer now asks for WebGL2 first — `732e5ca`
- Surprise me on every zoom fractal (1.31.0): 21 places from the 2026-10-15 research on Celtic, Multibrot³, Phoenix and the Rabbit, Dragon and Spiral Julia sets. Three of them are spiral dives (Rabbit Hole, Into the Eye, Into the Galaxy) that land at 1e-3, so the whole flight renders live. Auto detail now follows the zoom during spiral dives. Earlier the same day: Pole Star on Newton (1.30.1) and spiral-out on fractals with one place (1.30.2) — `7155a63`
- New App Store screenshots for 1.25.0 (2026-10-15): six captioned shots per device in git-ignored `listing/1.25.0/` (iPhone 6.5" 1284x2778, iPad 13" 2064x2752), rendered from the web app in headless Chrome: Mini Mandelbrot with the legend card, the picker, Spiral Julia in dual view, Lace Tricorn, Armada, Pythagoras tree with play. Sierpinski deep zoom was tried and dropped: flat-looking at depth. Re-rendered 2026-10-15 for the 1.30.0 toolbar in `listing/1.30.0/`. What's New and a copy review are in `listing/copy/whats-new-1.30.0.md`; the full paste-ready English and French listing is `copy/listing-1.30.0.md`. Upload with the 1.30.0 release
- 1.20.0 (build 174) live on the App Store 2026-10-14 (iTunes lookup API); user checked Carpet/Gasket deep zoom, the legend card and the colormap menu on a real phone 2026-10-15. Hold-and-slide depth speed (1.25.0) also checked on the phone ahead of the next release
- Play/pause for pattern depth (1.25.0, user idea 2026-10-14): Koch, tree and the line curves get a play button that bounces the depth slider min↔max (700 ms per step at 1×) and a hold-and-slide speed button (¼×–4×, 28 px per step; arrow keys too), replacing Koch's one-way animate button. The IFS row (fern, Sierpinski triangle, Lévy C, Vicsek) has a points slider, not depth, so it's left out — `1e732f6`
- Sierpinski carpet spiral dive (1.24.0, user idea 2026-10-14): Surprise me on Carpet (Spiral Dive at (1/4, 1/4), Lattice Dive at (1/8, 3/8)) and Gasket (Triangle Spiral at (1/7, 2/7)) flies a 7 s steady dive ~3^20 deep, turning 90° per 3× of zoom and landing upright; points with repeating digits so every level looks alike. Reduce Motion drops the spin. Same release: five Phoenix Julia places — `809957b`
- Starburst, the user's Mandelbrot Surprise-me spot (1.22.0): dendrite arms around a dense core, 1000× below Frond Thicket, landed at the user's −95° rotation. Same release: Tricorn places, auto detail on landing (a slider lock could land deep places black) and the Feather Valley/Double Spiral label swap — `71c8458`
- Map-legend info card (1.20.0, from the 2026-10-13 design review): place or fractal as an italic title, "1.8 trillion times deeper", a 1/2/5 × 10ⁿ scale bar, the center point with enough digits to find the spot again (`4b89c24`), and the technical readout underneath, on a darker frosted card that clears the compass. Patterns get the card with a scale bar; dual view labels the Julia pane; the iter slider reads "detail". Shipped in 1.20.0 — `98d894f`
- Cell rebasing for Carpet/Gasket deep zoom (1.18.6), after user feedback that the gasket wasn't infinite zoom: `digitCellFrame` resolves the 3x3 level-k cells around the view exactly in float64 and the shader runs only the last ~10 levels in cell-local float32, so both now zoom to ~1e15× (the float64 view-center limit; going further would need a BigInt center app-wide). Colors cycle mirrored past the old depth cap. Not in a shipped build yet — `0910325`
- Brighter app icon (1.18.2): Seahorse Valley close-up in the Classic colormap instead of the near-black Mandelbrot, so it stands out in the dark search card; `scripts/render_icon.py` now writes every web/PWA size and the iOS AppIcon. Not in a shipped build yet — `1bf7461`
- Share links name the colormap (`cm=Classic`) instead of an index (1.18.1), so palettes can be reordered or added without changing what links show; unknown names open in the default — `974a54b`
- Colormap refresh (1.18.0): added Classic and Fire, dropped Magma and HSV, Gist Rainbow renamed Spectrum, reordered the picker; Inferno/Plasma/Viridis/Turbo/Twilight regenerated from the real matplotlib tables (33 stops). Share links' `cm=` indices shifted (fine this early). Burning Ship's fire default is still open above, but Fire now exists. Not in a shipped build yet — `fac1cbd`
- Each fractal remembers its view while the app is open (1.17.0): `fractalMemory` stashes a fractal's view, iteration setting, Back history and Julia pane when you leave it and restores them on return; Reset (that fractal) and share links start fresh, picking the current fractal no longer resets it, and the colormap stays global. In memory only, so a relaunch starts from the defaults. Dual view stays one app-wide toggle, so a detour through a fractal without dual (Newton, Carpet, Gasket) turns it off. Not in a shipped build yet — `09b7ac5`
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
