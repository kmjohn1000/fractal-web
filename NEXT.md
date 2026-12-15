# NEXT (session handoff, 2026-12-14)

This repo is public: private work (the next major version, videos, the store) is handed off in STRATEGY.md,
section "Session handoff 2026-12-13". Read that too.

## 1. Merged, pushed and installed
- Nothing was merged to `main`, pushed or installed on a phone this session. `main` is at `6cb97ef` (1.81.6 plus
  docs and TODO commits), clean.
- The session's app work was on the private 2.0 line: Spanish and French interface builds on `v2-pro-es` and
  `v2-pro-fr` (French merged into `v2-pro` at `004c663`). Nothing was pushed to the public origin, and pushing
  `v2-pro` to the private remote was not approved.
- The rest of the session was music sketches in the separate music folder, not this repo.

## 2. Unmerged branches and worktrees
- `git worktree list` shows 7 worktrees: `shorts-app` (detached), `shorts-terrain`, `terrain-halo`, `v2-pro`,
  `v2-pro-es`, `v2-pro-fr`. Unmerged branches also include `v2`, `v2-pro-buddha`, `v2-pro-equalize`,
  `v2-pro-interior`, `v2-styleeval`, `spike/dive-cycle`, and the older `fix/*` and `sprint/*` branches. Their reasons
  are in the STRATEGY.md handoff. Nothing was deleted.

## 3. Decisions waiting on the user
- Whether to push `v2-pro` to the private remote (not approved).
- Which finished worktrees and branches can go (a cleanup pass, nothing deleted without a yes).
- Spanish: not yet checked on a phone or the simulator; French listing and app naming mismatch not reconciled.
- Private decisions: STRATEGY.md handoff.

## 4. Top 3 next tasks
1. Real-phone and simulator check of the Spanish and French builds, then re-run the i18n spec on merged `v2-pro`.
2. The real-iPhone check of 1.81.3 to 1.81.6 before the next release.
3. The private items in the STRATEGY.md handoff (review and post the long video).
