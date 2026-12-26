# Task: five small bugs (G1–G5)

Brief: `homelab-audit/ideas/BRIEF-forge-small-bugs.md` (Office Manager, 2026-12-26). Branch `task/brief-forge-small-bugs` from `main` (0cb783b).

## Goal
- G1 bike readings slower than 1/s: hold the last reading over gaps up to 5 s; longer gaps stay gaps.
- G2 "Hit the target at X lb" only for a weight where the target number of sets was done.
- G3 paused time never counts as rest or work.
- G4 editing a set keeps the fields the edit screen doesn't show (distance, heart rate).
- G5 last week's undecided watch workouts keep their card until end of Tuesday, marked "last week"; count for their own week.

## Done when
- [ ] A test per bug that fails on 0cb783b and passes now; `npm run check` passes (135 before)
- [ ] Saved sessions open unchanged; backup / restore still work
- [ ] Version bump, DECISIONS, CHANGELOG with rollback

## Progress
- [x] Read code, all five look real

## Open questions
(none)
