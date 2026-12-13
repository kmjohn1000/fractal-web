# NEXT (session handoff, 2026-12-13)

This repo is public: private work (the next major version, videos, the store) is handed off in STRATEGY.md,
section "Session handoff 2026-12-13". Read that too.

## 1. Merged, pushed and installed
- **1.81.2 released**: tag `v1.81.2` on `df7630c`, build 767 (Halo flicker fix, Halo rim glow, Airplane Minibrot
  place reframed). TODO.md updated in `d2e853e`.
- Also on main since the release: 1.81.3 to 1.81.6 (frame timing in diagnostics, `[hitch]` lines, tapping the Look
  already on screen) and `22bd307` (check-test-globals skips a folder under `scripts/` that is its own git
  repository). Not all of these were made in this session's own thread.
- Nothing was installed on a phone this session.

## 2. Unmerged branches and worktrees
- Unchanged this session: the 2.0 branches (`v2-pro` and its `v2-pro-*` work branches), the terrain spikes and demos
  (`spike/terrain-view`, `terrain-*`, `shorts-terrain`), and older sprint and fix branches. Their reasons are in the
  STRATEGY.md handoff. `git worktree list` shows 16 worktrees; pruning the finished ones is worth a pass.

## 3. Decisions waiting on the user
- Which finished worktrees and branches can go (a cleanup pass, nothing deleted without a yes).
- Private decisions: STRATEGY.md handoff.

## 4. Top 3 next tasks
1. The private items in the STRATEGY.md handoff (review and post the long video built tonight).
2. The real-iPhone check of 1.81.3 to 1.81.6 before the next release.
3. TODO.md "Now": visual tests with the picture and the toolbar apart.
