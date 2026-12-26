# Changelog

## 2026-10-14 — Add CLAUDE.md and CHANGELOG.md
- Branch: `chore/claude-md`
- Added project rules for Claude Code (branch-only commits, merge to main only on request, log changes here).
- Rollback: `git revert <commit>` (or delete the branch if not merged: `git branch -D chore/claude-md`)

## 2026-10-14 — Make Forge build and run locally (branch `fix/local-dev`)
- `22ce1ca` Restore `/src/main.tsx` entry in `index.html` (upload had replaced it with built-asset links, breaking dev/build). Rollback: `git revert 22ce1ca`
- `7f4f27f` Server port reads `PORT` env (default 3000; use e.g. `PORT=3010` here since Karakeep owns 3000). Rollback: `git revert 7f4f27f`
- `926c72f` Gemini calls (workout generator + AI Coach advice) moved to server routes `/api/ai/workout` and `/api/ai/advice`; key no longer bundled into browser JS. Rollback: `git revert 926c72f`
- Host change (not in git): installed Debian `nodejs` 20.19 + `npm` 9.2 on LXC 100. Rollback: `apt remove nodejs npm`

## 2026-10-14 — Prepare Cloud Run deploy (branch `feat/cloud-run`)
- `8519b6c` Add `Dockerfile`, `.dockerignore`, `.gcloudignore`; service worker now network-first (cache `forge-cache-v2`, old caches deleted) so updates reach the phone. Tested locally: built image, ran on port 3010, removed image afterwards. Rollback: `git revert 8519b6c`

## 2026-10-14 — Switch to GitHub Pages deploy (branch `feat/github-pages`, from `feat/cloud-run`)
- `fb996f2` Static Vite app published by GitHub Actions to https://jestgr.github.io/Forge/ on merge to `main`. Google Fit and AI Coach switched off (`FIT_ENABLED`/`AI_ENABLED` in `src/App.tsx`); `server.ts`, Dockerfile and server deps removed (still on `feat/cloud-run`). Manifest/SW paths made relative for the `/Forge/` sub-path. `.env.example` removed. Tested: lint + build pass; built site served under `/Forge/` returns 200 for page, SW, manifest, JS, CSS. Not yet tested in a phone browser. Rollback: `git revert fb996f2`
- Cloud Run plan dropped in favour of GitHub Pages; `feat/cloud-run` kept for reference.

## 2026-10-14 — Merge to main and first GitHub Pages deploy
- Merge commit `40bf60e` brought `chore/claude-md`, `fix/local-dev`, `feat/cloud-run`, `feat/github-pages` into `main` (Jeff approved). Repo made public and Pages (source: GitHub Actions) enabled by Jeff; old Google OAuth client deleted by Jeff first.
- Actions run 38627750635 succeeded; https://jestgr.github.io/Forge/ serves page, SW, manifest, JS, CSS (all 200). Not yet confirmed on phone.
- Rollback: `git revert -m 1 40bf60e` then push `main` (redeploys the previous version).

## 2026-10-16 — Rework phase 0: brief, plan, decisions (branch `rework`)
- Added `docs/REWORK.md` (Jeff's brief, watch corrected to Garmin Venu 2), `docs/PLAN.md` (review of current app, conflicts, architecture, data model, migration, phases, tests), `docs/DECISIONS.md`.
- `.gitignore`: also ignore `forge-backup*.json` and `*backup*.json` (personal data).
- Docs only; no app change, no SW bump needed.
- Rollback: `git revert <this commit>` (or, before merge, `git branch -D rework`)

## 2026-10-16 — Rework phase 1: plain-JS app shell + preview deploy (branch `rework`)
- Removed the React/Vite/Tailwind app (`src/`, `public/`, `index.html`, `vite.config.ts`, `metadata.json`) and its packages; dev tools left: TypeScript (type-check only) + `node --test`.
- New `app/` folder (published as-is): dark theme, bottom nav (Today / Library / History / Settings), IndexedDB layer (`forge`, or `forge-preview` for the test copy), in-memory store, offline-first service worker with "Update ready" banner (takes over from the old app's worker on first open), own icons, manifest keeps the old install id.
- Deploy workflow now publishes `main` at `/Forge/` and `rework` at `/Forge/preview/` (preview has its own install name "Forge Preview").
- README and CLAUDE.md updated for the new setup. SW cache: `forge-v4`.
- Tested: `npm run check` (lint + 3 tests) pass; workflow assemble step simulated locally on a clone (old main builds as before, preview copied + renamed); all preview files served with correct types. Not yet opened in a phone browser.
- Phone check: open https://jestgr.github.io/Forge/preview/ → PREVIEW ribbon, 4 tabs, Settings shows version `forge-v4`; install it; turn on airplane mode and reopen → still works.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 2: data model, migration, Backup/Restore (branch `rework`)
- `core/migrate.js`: old Forge data → schema 2 (built-in ids kept, edits/deletions, custom exercises, sessions + sets, steps/sleep/heart points, plan state, unfinished session; sessions left running > 4 h get a repaired end time, original kept). `core/backup.js`: v2 backup files (everything), old backups accepted (merge by id, never duplicates). `core/goals.js`: credit rules (D15–D17, D20). `core/plans.js`: plans as data + plan-file import.
- First launch copies data from the old app's storage (read-only, never deleted); fresh installs get the built-in library + 12-week plan.
- Settings: Back up now, Restore from file, plans (start/stop/start date/import), step goal, reset built-ins, bring over old data again.
- Tests: 29 pass (migration, backup round-trip, goals incl. week edges, plans, service worker). `tools/check-migration.mjs` on Jeff's real backup (14 Oct): 26/26 sessions, 179/179 entries, 259/259 sets, reps, weight volume and seconds identical, 66/66 custom exercises — "nothing lost". SW cache `forge-v5`.
- Phone check (preview): Settings shows your sessions count; Back up now downloads a file; Restore that file → same counts.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 3: exercise library (branch `rework`)
- Library tab: search, filter by category / split / equipment, "Show hidden"; rows show categories, splits and targets. New / edit sheet with multi-select category, split (none = any; Upper = both upper-body days), equipment, logged fields; target sets / reps ("10" or "8-12") / rest / duration; notes; demo link. Built-ins: edit (marked "edited"), revert, hide / unhide; your own: delete (past sessions keep their records).
- Same list is the picker used later by Switch / +ADD (filters preset, removable).
- Tests: 29 pass; lint clean. SW cache `forge-v6`.
- Phone check (preview): search "squat"; filter Lower + Minimal gym; add an exercise, edit it, delete it; hide a built-in, find it under Show hidden, unhide.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 4: Begin Next Session, logging, session timer (branch `rework`)
- `core/generator.js`: sections filled by estimated time (Mobility ~10, Posture ~5, Resistance 25–45 unless Pure Cardio, Cardio 20–30 if chosen), not-done-recently first, split + equipment respected, active plan's cardio first. `core/progress.js`: last-10 summary + progression suggestion. `core/clock.js`: total / work / rest / pause from timestamps.
- Start sheet (split, cardio, equipment — remembered / suggested). Session screen: sections with +ADD, Re-roll (resistance), each exercise Switch / Remove / big "Log set"; tap for targets, notes, demo, last 10 times, suggestion. Set logging with big ± steppers pre-filled from last time (+ suggested weight); tap a logged set to edit / delete. Finish shows total / work / rest and what the session earns; Discard.
- Session bar on every tab: total time, WORK / REST countdown, Skip rest, pause / start.
- Tests: 48 pass (generator windows for every split, equipment, Pure Cardio, recency, trimming, determinism; progress; clock). SW cache `forge-v7`. UI not yet run in a browser.
- Phone check (preview): Begin next session → Lower + cardio + Full gym; check sections and times; Switch and +ADD; log 2 sets (rest countdown starts); tap an exercise (history from your migrated data); Finish → toast says what it counted as.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 5: 4×4 + fallback runners, cues, screen stays on (branch `rework`)
- Full-screen interval runner (`ui/runner.js`, `core/timeline.js`): huge countdown, auto-advance, 3-2-1 beeps, long beep + buzz on every change, pause / skip / stop; state is saved, so it survives the app being closed (reopen from the "running — open" button).
- Every cardio exercise: "Begin 4×4 protocol" (3' warm-up, 4 × 4' hard / 3' active rest); completion is saved on the exercise (→ HIIT + Zone 2); optional 3' cool-down; restart. Finishing a session settles a still-running 4×4.
- Dashboard: "6-minute fallback" (45 s / 15 s × squats, push-ups, lunges R, lunges L, inchworm, plank), repeat circuit, saved as a Fallback session (counts toward nothing); stopping early saves the moves done.
- Session rest: 3-2-1 beeps and a cue when rest ends. Screen kept on (Wake Lock) during a session or runner. Settings: sound / vibration switches + Test cue.
- Tests: 62 pass, incl. new UI smoke test (boots the real app in a fake browser with old-Forge data, builds a workout, logs / edits sets, switch / add / remove / re-roll, 4×4, finish, fallback, every tab). SW cache `forge-v8`.
- Phone check (preview): Settings → Test cue (sound + buzz); start a session, log a set → 3-2-1 beeps at the end of rest; Begin 4×4 → screen stays on, skip through segments; Dashboard → 6-minute fallback.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 6: dashboard goals, history, health data (branch `rework`)
- Today: "This week" (Sun–Sat) tiles Heavy x/2, Zone 2 x/2, HIIT x/1, Steps today (goal 8,000 + days met); split tracker (Lower, Chest/Shoulders, Back/Biceps, Core); fallback count; active plan week; backup reminder after 14 days; recent sessions. Steps & sleep entry (today / yesterday / any day from History).
- History: simple month calendar (dots per session, blue = fallback; tap a day for its sessions + steps/sleep) and session list ("Show more"). Session detail: time, work/rest, exercises + sets, 4×4 result, what it counts as (automatic, or changed by hand + back to automatic), delete.
- `platform/health.js`: health-source interface + manual source. `docs/HEALTH-DATA.md`: Garmin Venu 2 options (recommended next: homelab job → file → Forge import), file format, HR-based activity detection. No source implemented (per brief).
- Tests: 64 pass (smoke test now also covers week tiles, split tracker, steps entry, history detail + credit override). SW cache `forge-v9`.
- Phone check (preview): Today shows your migrated week; tap Steps → enter today's steps; History → older months show your April–September sessions; open one → change "counts as", then back to automatic.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Rework phase 7: polish + real-data run (branch `rework`)
- Phone Back button: always closes the top sheet, also when one sheet closes and another opens right after (e.g. confirm → picker); test added.
- Log-set form never opens empty (falls back to 10 reps / 60 s); default rest for resistance exercises without a target 90 s (D28, D29).
- Real-data run (local only, nothing committed): booted the app with Jeff's real old-Forge backup as old-app storage → 26 sessions, 66 custom exercises brought over; every screen and all 26 session details render; built, logged and saved a workout for every split × a different equipment mode; no errors. `tools/check-migration.mjs` on the same backup: RESULT OK — nothing lost (26/26 sessions, 179/179 entries, 259/259 sets, totals identical).
- Tests: 66 pass. SW cache `forge-v10`.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Fix: commit synthetic test fixture (branch `rework`)
- `.gitignore` rule `*backup*.json` also hid `tests/fixtures/old-backup.json` (made-up data), so GitHub's tests failed. Added `!tests/fixtures/*.json`; fixture committed. No app change.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Session timing per Jeff (branch `rework`)
- Session ≈ 45 min before cardio: Mobility ~10, Posture ~5, Resistance ~30 (25–35; was 25–45). Per exercise: target sets × (duration or ~20 s per untimed set) + rest between sets (exercise's, else 90 s) + 2 min to move to the next exercise. Exercises are only added if they bring a section closer to its aim. Rest timer between sets uses the same 90 s default. (D30)
- Checked: built-ins 46–48 min per split; Jeff's real library (20 tries per split) 41–48 min before cardio; real-data run of every split still error-free. Tests: 67 pass (new: session ≈ 45 min for every split). SW cache `forge-v11`.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Mobility / posture default rest 15 s (branch `rework`)
- Mobility and posture exercises without a rest use 15 s between sets (resistance stays 90 s) (D31). Jeff's real library: 3 mobility + 2 posture + ~5 resistance, 42–50 min before cardio; real-data run of every split error-free. Tests: 67 pass. SW cache `forge-v12`.
- Rollback: `git revert <this commit>`

## 2026-10-16 — One-tap demo videos (branch `rework`)
- Jeff: saved exercise video links weren't easy to open. Now a ▶ video button sits on every Library row and every exercise card in a workout (opens Instagram / YouTube / browser; tapping it doesn't open the card), plus "Watch demo" at the top of the edit sheet and in the exercise sheet. Only http(s) links open; "youtube.com/…" without https:// still works.
- Tests: 68 pass (new: link safety; smoke test taps a library video button). SW cache `forge-v13`.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Garmin Venu 2 plan (branch `rework`, docs only)
- `docs/HEALTH-DATA.md` rewritten as a concrete plan: homelab job (`/root/projects/garmin-sync`, unofficial `python-garminconnect`) → daily JSON file → Forge import; heart-rate activity detection; file format; phases G1–G5 + Health Connect plan B; 5 open decisions. Sources checked 2026-10-16. Nothing built. No app change.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Garmin plan v2 (branch `rework`, docs only)
- Per Jeff: no unofficial Garmin login; Android-side approach. `docs/HEALTH-DATA.md` v2: read Health Connect (Garmin writes there; Google Fit reads there; Google Fit APIs close end of 2026); recommend wrapping Forge as a native APK (Capacitor, built on GitHub Actions) instead of a throw-away helper; steps N1–N4; 4 questions. Nothing built.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Android app prep (N1 part 1) (branch `rework`)
- App code ready for the Capacitor shell: `platform/native.js` (detects the Android app, reaches native plugins); in the app, Backup writes the file and opens the Share sheet (Files / Drive), screen-awake uses the KeepAwake plugin, vibration uses Haptics, no service worker. The web app behaves exactly as before.
- **Host change (outside this repo):** created the APK signing key (PKCS12, alias `forge`, RSA 4096, valid to 2056) and stored it only in `/etc/homelab/secrets.yaml` as `forge_android_key_alias`, `forge_android_keystore_password`, `forge_android_keystore_b64`. Backup of the previous file: `/etc/homelab/secrets.yaml.bak-<timestamp>`. Rollback: restore that backup (`cp -p /etc/homelab/secrets.yaml.bak-<timestamp> /etc/homelab/secrets.yaml`) — only before any APK was signed with the key.
- Tests: 71 pass (new: native paths). SW cache `forge-v14`.
- Rollback (code): `git revert <this commit>`

## 2026-10-16 — Android app build (N1 part 2) (branch `rework`)
- Capacitor 8 Android project (`android/`, app id `com.jestgr.forge`) around `app/`, with plugins: App (Back button), KeepAwake, Haptics, Filesystem, Share. Forge icon + dark splash (`tools/make-android-icons.py`). Release signing + version from environment (`android/app/build.gradle`).
- New workflow `.github/workflows/android.yml`: checks + tests, `cap sync`, signed release APK, signature check, publish to GitHub Release `android-preview` (rework) / `android-latest` (main) as `forge.apk`. Pages workflow now uses Node 22.
- **Host changes (outside this repo):** Node 22.23.3 (official tarball, SHA-256 verified) in `/opt/node22` + wrapper `/usr/local/bin/with-node22`; system Node 20 untouched. Rollback: `rm -rf /opt/node22 /usr/local/bin/with-node22`. GitHub repo secrets `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` set from `secrets.yaml` (values never shown). Rollback: `gh secret delete <name>`.
- Tests: 71 pass. Rollback (code): `git revert <this commit>`; delete the release: `gh release delete android-preview --cleanup-tag`.

## 2026-10-16 — Fix: test command for Node 22 (branch `rework`)
- `npm test` now lists the test files (`tests/*.test.js`); Node 22 no longer accepts a folder there, which failed the GitHub builds. 71 pass on Node 20 and 22.
- Rollback: `git revert <this commit>`

## 2026-10-16 — Fix: Android version number in Gradle (branch `rework`)
- `versionCode` / `versionName` written as assignments (Groovy read the old line as a method call → "Value is null").
- Rollback: `git revert <this commit>`

## 2026-10-16 — Fix: APK signature check (branch `rework`)
- Signature check now uses `keytool -printcert -jarfile` and compares the certificate's SHA-256 fingerprint with the Forge key's (public value, in the workflow).
- Rollback: `git revert <this commit>`

## 2026-10-16 — First Android APK published (branch `rework`)
- Signature check uses `apksigner` (APKs are v2-signed; `keytool -jarfile` only sees old v1 signatures) and compares the certificate SHA-256 with the Forge key's.
- GitHub Release `android-preview`: "Forge Android v14.5 (rework)", `forge.apk` 3.2 MB, signed with the Forge key (RSA 4096, CN=Forge Android). Link: https://github.com/jestgr/Forge/releases/download/android-preview/forge.apk
- Not yet installed on a phone.
- Rollback: `git revert <this commit>`; `gh release delete android-preview --cleanup-tag`

## 2026-10-18 — Android N2: watch data from Health Connect (branch `rework`)
- Added `@capgo/capacitor-health` (Health Connect plugin). Forge **reads only**: the plugin's write permissions are removed in `android/app/src/main/AndroidManifest.xml`; asks for 30-day history access too. minSdk 24 → 26. `app/privacypolicy.html` (shown by Health Connect's "privacy policy" link).
- `core/metrics.js`: list of watch data types (steps, sleep, active/total calories, distance, heart rate, resting HR, HRV, weight, body fat; workouts permission for N3) and how readings become one value per day. `platform/healthconnect.js`: connect, read (30 days first, then last 7 days on open/return, max every 15 min), saved in `daily[date].watch`.
- Settings → **Watch data** card (Connect / Read now / Health Connect settings / Stop reading). Today: steps tile uses watch steps unless typed; "From your watch today" card. Steps & sleep sheet shows watch values as hints (typed numbers win). History day sheet lists watch values.
- Decisions D35–D40. Tests: 84 pass (new: metric folding, fake-plugin reading). Version `forge-v15`.
- Not available yet: elevation gained (plugin lacks it).
- Follow-up fix: remove the VO2-max write permission too (name was cut short).
- Rollback: `git revert <this commit>`

## 2026-10-19 — Android N3: watch workouts on Today; calendar marks; sync on Today (branch `rework`)
- `core/watch.js`: workouts from Health Connect (with average/max heart rate during them) → cards on Today ("Watch workouts — what do they count as?") with Zone 2 / HIIT / Heavy / Ignore, suggested one highlighted; a choice saves a watch session that counts toward the week (changeable in History). Workouts during a Forge session suggest Ignore.
- History calendar: small coloured dots per day for Heavy, Zone 2, HIIT, Cardio, Step goal, Sleep goal, Fallback, plus a legend (`dayMarks` in `core/goals.js`).
- New sleep goal (default 7 h) in Settings → Goals.
- "From your watch today" card: sync button (reads Health Connect now), shows last read time; visible whenever connected.
- Decisions D41–D45. Tests: 93 pass (new: workouts, calendar marks, Today/History UI in the Android app). Version `forge-v16`.
- Rollback: `git revert <this commit>`

## 2026-10-19 — Android N4: effort without a workout; calendar "Other workout" dot (branch `rework`)
- `core/effort.js`: finds 20+ min of raised heart rate (dips ≤ 6 min allowed) in the last 8 days of all-day readings; threshold 60 % of heart-rate reserve, or set by hand. Cards on Today ("Elevated heart rate") with Zone 2 / HIIT / Heavy / Ignore; hidden when inside a session, watch workout or ignored stretch.
- Settings → Watch data: "Effort without a workout" — shows the threshold, optional max heart rate and threshold.
- Calendar: white "Other workout" dot for sessions that earned nothing else (checked on Jeff's real backup: every session day now has a dot; layout holds all 8 marks).
- Decisions D46–D47. Tests: 100 pass. Version `forge-v17`.
- Rollback: `git revert <this commit>`

## 2026-10-19 — Merge `rework` into `main` (Jeff: "merge")
- Before merge: `tools/check-migration.mjs` on Jeff's real backup (14 Oct) → nothing lost (26/26 sessions, 179/179 entries, 259/259 sets, 66/66 custom exercises); `npm run check` 100 tests pass. Old `chore/log-merge` changelog entry folded in.
- Effect: https://jestgr.github.io/Forge/ becomes the new app (forge-v17; first open copies the old app's data read-only into database `forge`); the Android workflow publishes release `android-latest` (`forge.apk`). The preview (/Forge/preview/, `android-preview`) keeps following `rework`.
- Rollback: `git revert -m 1 <merge commit>` on `main` (find it with `git log main --merges -1`), then push `main` — Pages redeploys the old React app.

## 2026-10-28 — Share a weekly summary with Preflight (branch `task/preflight-link`)
- `cc12ec9` Android app keeps a small summary (this week's Heavy / Zone 2 / HIIT and step days against goals, today's steps and active calories) up to date after every change and serves it read-only at `content://com.jestgr.forge.summary/summary`, behind the permission `com.jestgr.forge.permission.READ_SUMMARY`. Preflight shows it on its Start page. Browser version unchanged. forge-v18.
- Files: `app/js/core/share.js` (summary, tested), `app/js/platform/preflight.js` (publish, debounced), `android/.../PreflightSharePlugin.java`, `SummaryProvider.java`, `MainActivity.java` (registers the plugin), `AndroidManifest.xml`.
- Rollback: `git revert cc12ec9`

## 2026-10-28 — Merge task/preflight-link into main
- Fast-forward (Jeff tested on the phone: Preflight shows the strip). Publishes forge-v18 to Pages and android-latest.
- Rollback: Jeff moves main back to b5c8a06-era head (`4c62bea`) and pushes; or `git revert cc12ec9` on a branch.

## 2026-11-02 — Sleep in the Preflight summary (branch `feat/preflight-sleep`)
- `c339fad` `core/share.js`: the summary Preflight reads now carries `sleepMin` (last night, stored on the wake-up day;
  typed hours win over the watch; null when unknown) and `sleepGoal` (hours, Settings → Goals). Test added. forge-v19.
- Rollback: `git revert c339fad`
- 2026-11-02: merged `feat/preflight-sleep` into `main` (fast-forward, Jeff's OK). Rollback: move main back to `82953aa`.

## 2026-11-11 — Echelon bike: data decoder (branch `task/echelon-bike-connection`)
- `ad936b6` `core/bike.js` (+ tests): decodes the bike's Bluetooth data (Echelon's own protocol and standard FTMS
  Indoor Bike Data) and summarises a ride into a cardio set (time, miles, mph, avg HR). Not wired into the UI yet. forge-v20.
- Rollback: `git revert ad936b6`
- `f5e09fc` Android: app-local `EchelonBike` plugin (Bluetooth LE: finds a bike named "ECH…", subscribes, writes what JS
  sends). Bluetooth permissions added to the manifest. Bike counters now count only what was gained after connecting.
  Rollback: `git revert f5e09fc`
- `d94db1f` Cardio card (Android app only): **Connect Echelon bike** → live time / miles / rpm / resistance; **Stop & save
  ride** adds a set (time, miles, mph) and keeps avg/max rpm + avg resistance on the exercise. Finishing the session
  saves a running ride first; ride time counts toward Zone 2 like any cardio set. UI test with a fake bike.
  Rollback: `git revert d94db1f`
- 2026-11-12 `59b4e70` Echelon ride, full version (Jeff's answers): bike button only on bike exercises (Stationary Bike or
  library tag "Echelon bike"); Pure Cardio → full-screen ride view, cardio add-on → small live panel in the card;
  rpm / estimated watts / resistance big, time / miles / mph / kcal small; dropout → retries every 5 s for 2 min, ride
  kept, then Reconnect; Stop → chart of every second (touch for values) → Log set pre-filled to check; saved: summary +
  small chart picture (no per-second data); calories from watts, compared with the watch in History; Settings → Bike
  simulator (works in the browser too). Docs: `docs/ECHELON-TEST.md` (on-bike checklist). forge-v20.
  Rollback: `git revert 59b4e70`
- 2026-11-12: pushed `task/echelon-bike-connection` (Jeff's OK); Android run 43220192459 → APK on release `android-preview` (commit `0ca081d`). Rollback: re-run the workflow on `rework` to restore the previous preview APK.
- 2026-11-12: `docs/PASSDOWN.md` — state of the Echelon work and how to pick it up. Rollback: git revert <this commit>
- 2026-11-23 (task/improve-bike-connection) `6dc916f` Core: heart-rate decoding + zones, best 1/5/20-min watts, 5-min splits, work (kJ). forge-v21. Rollback: `git revert 6dc916f`
- 2026-11-23 `7bf9783` Live heart rate: Android `HeartRate` plugin (Garmin "Broadcast Heart Rate" / chest strap), remembered device, auto-connect, retry; HR simulator. Rollback: `git revert 7bf9783`
- 2026-11-23 `f01f239` Ride screens: heart rate + zone, live averages, 15-min live chart (watts + resistance; drag back in time); Ride done: HR chart, time in zones, best efforts vs all-time, 5-min splits, work; Settings → heart-rate device. Rollback: `git revert f01f239`
- 2026-11-23 (task/improve-bike-connection) Android → Obtainium: `android.yml` builds a signed debug APK on push to main / task/** / rework and publishes pre-release `debug-<N>` (newest 3 kept); gradle signs debug + release with the one Forge key from `SIGNING_*` env vars; `versionCode` from `VERSION_CODE`. Same key as before (no reinstall). D62. Rollback: `git revert d713994`
- 2026-11-23: pushed `task/improve-bike-connection` (Jeff); Android run 45255130534 (#14) → tests 130 pass, HeartRatePlugin compiles, signed with the Forge key → pre-release `debug-14` (`forge-debug-14.apk`, versionCode 14). Rollback: `gh release delete debug-14 --cleanup-tag`
- 2026-11-23 `afd107a` 4×4 on the bike: combined ride screen (4×4 countdown + heart-rate target 85–95 % of max during hard intervals), hard intervals shaded on live and end charts, per-interval table in Ride done; runner engine split out (`createIntervals`); 5-min splits table style fixed. forge-v22. D63. Rollback: `git revert afd107a` (and the runner refactor: `git revert cc51d0b`)
- 2026-11-23 `3cd6305` Checked (Jeff): a completed 4×4 on a cardio add-on earns HIIT (+ Zone 2) alongside Heavy / split — rule unchanged, now tested (core + end-to-end with bike). Fixed: ride screen crash when the 4×4 time was already up on opening. forge-v22. Rollback: `git revert 3cd6305`
- 2026-11-24: pushed (Jeff); Android run #15 → tests 135 pass, signed with the Forge key → pre-release `debug-15` (forge-v22, 4×4 on the bike). Rollback: `gh release delete debug-15 --cleanup-tag`
- 2026-11-25: merged `task/improve-bike-connection` (incl. `task/echelon-bike-connection`) into `main` (Jeff: "works well enough for now"); forge-v22 goes to the web app and a `debug-<N>` APK builds from main. TASK.md archived as `docs/TASK-improve-bike-connection.md`; PASSDOWN rewritten. Rollback: `git revert -m 1 <merge commit "Merge task/improve-bike-connection">`
- 2026-12-08 — Bump GitHub Actions versions in `.github/workflows/` (`checkout@v7`, `setup-node@v7`, `setup-java@v6`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`) (task/bump-the-github-actions-versions-in) — roll back: `git revert <this commit>`
- 2026-12-26 — Bike readings slower than one a second no longer show as low watts / missing zone time; progression tip only names a weight where the target was done; paused time no longer counts as rest (task/brief-forge-small-bugs) — roll back: `git revert a86cf68`
- 2026-12-26 — Editing a set keeps distance and heart rate from the ride (task/brief-forge-small-bugs) — roll back: `git revert aa55fec`
- 2026-12-26 — Last week's undecided watch workouts stay until the end of Tuesday, marked “last week” (task/brief-forge-small-bugs) — roll back: `git revert ae2b7e1`
- 2026-12-26 — forge-v23; D64–D67, TASK.md, PASSDOWN (task/brief-forge-small-bugs) — roll back: `git revert <this commit>`. After a merge and push, undo everything with `git revert -m 1 <merge commit>`, bump the version again and push.

