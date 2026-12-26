# Task: five small bugs (G1–G5)

Brief: `homelab-audit/ideas/BRIEF-forge-small-bugs.md` (Office Manager, 2026-12-26). Branch `task/brief-forge-small-bugs` from `main` (0cb783b).

## Goal
- G1 bike readings slower than 1/s: hold the last reading over gaps up to 5 s; longer gaps stay gaps.
- G2 "Hit the target at X lb" only for a weight where the target number of sets was done.
- G3 paused time never counts as rest or work.
- G4 editing a set keeps the fields the edit screen doesn't show (distance, heart rate).
- G5 last week's undecided watch workouts keep their card until end of Tuesday, marked "last week"; count for their own week.

## Done when
- [x] A test per bug that fails on 0cb783b and passes now; `npm run check` passes (135 before)
- [x] Saved sessions open unchanged; backup / restore still work
- [x] Version bump, DECISIONS, CHANGELOG with rollback

## Progress
- [x] Read code, all five look real
- [x] G1–G3 fixed with tests (a86cf68)
- [x] G4 reproduced in a UI test, then fixed (aa55fec)
- [x] G5 fixed with tests (ae2b7e1)
- [x] forge-v23, DECISIONS D64–D67, CHANGELOG, PASSDOWN; 143 tests pass

## Open questions
(none)
