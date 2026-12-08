# Task: Bump GitHub Actions versions

## Goal
Bump the GitHub Actions versions in `.github/workflows/` (`android.yml` and `deploy.yml`) to current releases, with no other functional changes.

## Done when
- [x] All GitHub Actions in `.github/workflows/android.yml` and `.github/workflows/deploy.yml` are checked against current releases and updated where newer major releases exist
- [x] Compatibility of updated action inputs/outputs verified
- [x] `npm run check` passes
- [x] `CHANGELOG.md` updated and changes committed on `task/bump-the-github-actions-versions-in`

## Progress
- [x] Read applab rules, project rules, job card, and workflow files
- [x] Created `TASK.md`
- [x] Checked current stable releases and breaking changes for all 6 GitHub Actions (`checkout@v7`, `setup-node@v7`, `setup-java@v6`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`)
- [x] Updated `.github/workflows/android.yml` and `.github/workflows/deploy.yml` (version tags only, no other changes)
- [x] Validated workflow YAML and ran `npm run check` (tsc clean, 135/135 tests pass)
- [x] Updated `CHANGELOG.md` and ticked `Done when`

## Open questions
(none)
