# NEXT (session handoff, 2026-12-17, second session of the day)

This repo is public: private work (the next major version, videos, the store) is handed off in STRATEGY.md,
section "Session handoff 2026-12-17". Read that too.

## 1. Merged, pushed and installed
- This session changed no app code and made no merges, pushes or installs. It was a design discussion about dive
  videos: a render server for users, and on-device speed-ups.
- Findings (read from `v2-pro`, nothing run): dive video export already exists there (`src/render/dive-video.js`):
  offline frame-by-frame draw, WebCodecs `VideoEncoder` (H.264) with backpressure, a small MP4 writer, keyframe zooms,
  2 supersampling passes (4 for the Burning Ship), resume through IndexedDB. The draw dominates, not the encoder.
  `main` has none of it (grep of `src` found no `VideoEncoder` or `MediaRecorder`).
- Recorded: a `TODO.md` item under "Next" (measure the per-frame draw on a real iPhone, audit keyframe fallbacks, try
  fewer passes) and a `STRATEGY.md` Ideas inbox entry (the render server: design, costs, risks). Neither is approved.
- State found at wrap-up: `main` is at `a8f7b87` plus this commit. `v2-pro` is at `9248922`, which is also the tip of
  `private/v2-pro`, so `make-launch-video.mjs` is committed and pushed (the earlier handoff said uncommitted; it is not).
  Left alone and not mine: an uncommitted change to `ios/App/CapApp-SPM/Package.swift`, and untracked `.venv` and
  `ios/App/CapApp-SPM/Package.resolved`.
- Nothing installed on a phone. The earlier fastlane uploads were run by the user in Terminal; the App Store Connect
  outcome is not confirmed from here.

## 2. Unmerged branches and worktrees
- `git worktree list` shows 10 worktrees: `debug-plus`, `nova-before` (detached), `nova-fix`, `shorts-app`
  (detached), `shorts-terrain`, `terrain-halo`, `v2-pro`, `v2-pro-es`, `v2-pro-fr`, plus the main checkout.
  Unmerged branches also include `v2`, `v2-pro-buddha`, `v2-pro-equalize`, `v2-pro-interior`, `v2-styleeval`,
  `spike/dive-cycle` and the older `fix/*` and `sprint/*` branches. Reasons are in the STRATEGY.md handoff.
  Nothing was deleted.

## 3. Decisions waiting on the user
- Which finished worktrees and branches can go (cleanup; nothing deleted without a yes).
- Whether to look into dive-video speed (the new `TODO.md` item) before or after 2.0; the render server only after
  the on-phone timings exist.
- The `Package.swift` change: keep or revert (not made this session).
- Private decisions: STRATEGY.md handoff.

## 4. Top 3 next tasks
1. Confirm the 2.0 listing state in App Store Connect (text, captioned screenshots, previews, Plus attached, build
   selected), then submit. Details in STRATEGY.md.
2. Real-phone and simulator check of the Spanish and French builds; re-run the i18n spec on merged `v2-pro`.
3. The real-iPhone check of 1.81.3 to 1.81.6 before the next release, and (if wanted) one timed dive on the iPhone.
