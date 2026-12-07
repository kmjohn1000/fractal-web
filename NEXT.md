# NEXT (session handoff, 2026-12-07)

This repo is public: private work (the next major version, videos, the store) is handed off in STRATEGY.md,
section "Session handoff 2026-12-07". Read that too.

## 1. Merged and pushed this session (main, live on the website; no version bump, per the hold)
- Halo: steady glow inside the Mandelbrot family's bulbs, lit by the attracting cycle's multiplier, brightest at
  each rim (merges `a7fd514`, `77b0d74`; the Ship and Celtic folds dropped, `7cf9e55`). CHANGELOG "Unreleased".
- `scripts/oracle-compare.mjs` skips view and style pairs the app doesn't offer (`207628e`): the seven "failing"
  views were pairs the app draws as Smooth.
- Airplane Minibrot place reframed for a portrait phone (`1f8e1e1`), in "Unreleased".
- TODO.md tidied (`895b0fa`), four pre-rewrite commit hashes fixed (`216430e`), listing matters moved out of
  the public file (`d18d1d6`).
- Nothing was installed on a phone and no App Store build was made from main.

## 2. Unmerged branches and worktrees
- `spike/terrain-view` (worktree `.claude/worktrees/spike-terrain`): a throwaway spike; the user's rule is no merge
  and no push without asking. It is the only branch with no remote copy.
- Other private branches and worktrees: STRATEGY.md handoff.

## 3. Decisions waiting on the user
- Back up `spike/terrain-view` to the private remote?
- When to release the "Unreleased" 1.x changes (the Halo fixes and the Airplane place).

## 4. Top 3 next tasks
1. The real-iPhone checks listed in the STRATEGY.md handoff.
2. A 1.x release of the "Unreleased" entries, when the user says (`/release`).
3. TODO.md "Now": visual tests with the picture and the toolbar apart.
