# NEXT (session handoff, 2026-12-17)

This repo is public: private work (the next major version, videos, the store) is handed off in STRATEGY.md,
section "Session handoff 2026-12-17". Read that too.

## 1. Merged, pushed and installed
- Pushed to `main` (tooling only, no app change, no version bump): `c86bb81` (`stage-screenshots.mjs --captioned`,
  per-language image folders), `d2c170c`, `8279bee`, `3edbcfa`, `a8f7b87` (the fastlane `previews` lane and
  `scripts/stage-previews.mjs`, with the fixes found on first use). `main` is at `a8f7b87`.
- Committed locally on the private `v2-pro` branch only (`1147480`, not pushed): `scripts/store-screenshots.mjs`
  gained `--lang=fr|es|de`. `scripts/make-launch-video.mjs` there is still uncommitted.
- Nothing installed on a phone. The user ran the fastlane uploads in Terminal; I never ran them and cannot see
  App Store Connect, so the outcome is not confirmed from here.

## 2. Unmerged branches and worktrees
- `git worktree list` shows 10 worktrees: `debug-plus`, `nova-before` (detached), `nova-fix`, `shorts-app`
  (detached), `shorts-terrain`, `terrain-halo`, `v2-pro`, `v2-pro-es`, `v2-pro-fr`, plus the main checkout.
  Unmerged branches also include `v2`, `v2-pro-buddha`, `v2-pro-equalize`, `v2-pro-interior`, `v2-styleeval`,
  `spike/dive-cycle` and the older `fix/*` and `sprint/*` branches. Reasons are in the STRATEGY.md handoff.
  Nothing was deleted.

## 3. Decisions waiting on the user
- Commit `scripts/make-launch-video.mjs` to `v2-pro` (offered, not answered)? Push `v2-pro` to the private remote
  (never approved)?
- Which finished worktrees and branches can go (cleanup, nothing deleted without a yes).
- Private decisions: STRATEGY.md handoff.

## 4. Top 3 next tasks
1. Confirm the 2.0 listing state in App Store Connect (text, captioned screenshots, previews, Plus attached, build
   selected), then submit. Details in STRATEGY.md.
2. Real-phone and simulator check of the Spanish and French builds; re-run the i18n spec on merged `v2-pro`.
3. The real-iPhone check of 1.81.3 to 1.81.6 before the next release.
