# Passdown — Forge

Last updated: 2026-11-25 (bike work merged into `main`). Read this first when picking Forge up again; then
`docs/DECISIONS.md` (bike: D49–D57, heart rate / metrics / Obtainium / 4×4: D58–D63). Closed task notes:
`docs/TASK-echelon-bike-connection.md`, `docs/TASK-improve-bike-connection.md`.

## Where things stand
- **2026-12-26: `task/brief-forge-small-bugs`** (from `main`, forge-v23, five small bugs, D64–D67) is committed, **not
  pushed or merged**. Waiting for Jeff. The lines below describe `main`.
- **`main` has everything** (2026-11-25): Echelon bike connection, live heart rate from the Garmin watch,
  15-min live chart (watts + resistance), HR zones, best efforts, splits, work, and the 4×4 on the bike.
  Version `forge-v22`. `npm run check` green (135 tests). No open task branch.
- **Android = Obtainium** (D62): every push to `main` / `task/**` / `rework` that touches the app builds a signed
  debug APK → pre-release `debug-<N>` (newest 3 kept). Jeff's phone updates from there. Never change the key or
  rename `android.yml` (versionCode = its run number). Old `android-preview` / `android-latest` releases are dead.
- **Web** (GitHub Pages) publishes `main` → https://jestgr.github.io/Forge/.
- **`rework` is behind `main`** (it has nothing `main` lacks). Applab notes still say "branch tasks off `rework`" —
  branch new tasks off **`main`** unless Jeff says otherwise, or fast-forward `rework` first (his OK).
- Jeff's verdict: bike + HR "worked great" on the bike (§1–7 of `docs/ECHELON-TEST.md`); the 4×4-on-the-bike
  checklist (§8) was not formally run — merged as "works well enough for now". If he reports a 4×4 problem, start there.
- Garmin Venu 3: Broadcast Heart Rate is turned on from the watch (controls / heart-rate widget → Broadcast).

## If something goes wrong on the bike
- **Doesn't connect** → Echelon app still open somewhere (one connection only)? Bike asleep? Android
  "Nearby devices" permission denied? If it connects but no numbers arrive, suspect the newer-firmware
  **lock** (bike sends `F0 E0 …` frames; qdomyos-zwift has an unlock handshake — not implemented, D53).
- **Numbers wrong** → packet offsets live in `decodeEchelon()` in `app/js/core/bike.js` (elapsed bytes 3–4,
  distance 5–8 in 0.01 km, cadence 9–10, resistance byte 3 of `0xD2`). Distance units are the least certain part.
- **No heart rate** → watch must be broadcasting before the ride starts; Settings → "Heart rate on rides" shows the
  remembered device ("Forget device" to pick another). Plugin: `HeartRatePlugin.java`; logic `app/js/platform/hr.js`.
- **4×4 on the bike** → engine `createIntervals` in `app/js/ui/runner.js` (shared by runner + ride view); routing in
  `app/js/ui/session.js` (`show4x4`, `beginRide`, `setHardSource`); banner + interval table in `app/js/ui/ride.js`.
- Debugging on the phone: no logs in the app. Use `chrome://inspect` with the phone on USB (WebView debugging),
  or add a temporary "raw packets" line to the ride view.

## How the bike code is laid out
| File | What |
|---|---|
| `android/.../EchelonBikePlugin.java` | Native BLE: scan (name `ECH…` or service `0bf669f0`), connect, notify `…f4`, write `…f2`. Protocol-free. **Only compiled in CI** (no Android SDK on the dev box). |
| `app/js/core/bike.js` | Pure, tested: Echelon + FTMS decoding, commands/checksum, ride samples, est. watts, kcal, per-second series, summary, `isBikeExercise`, `watchMatch`. |
| `android/.../HeartRatePlugin.java` | Native BLE heart rate (0x180D): remembered address first, then scan. Protocol-free. |
| `app/js/core/hr.js` | Pure, tested: HR decode, zones, 4×4 hard target (85–95 % max). |
| `app/js/platform/hr.js` | HR connection, retry, auto-connect, remembered device. |
| `app/js/core/chart.js` | SVG charts: live 15-min (watts + resistance), end charts (watts, cadence, HR), 4×4 bands, saved picture. |
| `app/js/platform/bike.js` | One ride in memory; native plugin or simulator; reconnect 5 s × 2 min; `timing` is tweakable for tests. |
| `app/js/platform/bikesim.js` | Simulator (Settings → Bike simulator) sending real Echelon packets; `drop()` for dropouts. |
| `app/js/ui/ride.js` | Card panel (add-on), full-screen view (Pure Cardio / 4×4), live chart, ride-done charts + tables. Live values update elements with class `bk-<key>`. |
| `app/js/ui/session.js` | Wiring: `beginRide` / `endRide` / `logRide`; Log set takes a `preset` from the ride. |
| Tests | `tests/bike.test.js`, `tests/chart.test.js`, `tests/hr.test.js`, `tests/bike-ui.test.js` (fake plugins + simulators incl. dropouts, 4×4 on the bike, HIIT add-on). |

## Not done / ideas parked
- Per-second data is **not** saved (Jeff's choice); only summary + picture (`item.ride`).
- Heart rate is not on the live chart (big number + zone instead); it gets its own chart at the end (D61).
- No one-tap "4×4 ride" start: bike and 4×4 are started separately (Jeff's choice, D63).
- No HIIT detection from rpm/resistance (D51). FTMS decoder exists but the plugin only talks to the Echelon service.
- A ride in progress lives in memory: if Android kills the app mid-ride, that ride is lost.
- CI warnings (not errors): actions on Node 20 and `setup-java@v4` are deprecated — worth bumping some day.

## Handy commands
- Preview in a browser: `python3 -m http.server 5101 --bind 0.0.0.0 --directory app` → http://192.168.68.85:5101
  (turn on Settings → Bike simulator to try the ride screens). Stop it afterwards.
- Screenshots without a phone: headless Chrome at `~/.cache/ms-playwright/chromium_headless_shell-1248/`, driven over
  the DevTools protocol with Node 22 (`/opt/node22/bin/node`, has WebSocket). `window.forge.store` is exposed.
- Get a new APK: push the branch (Jeff runs `! cd /home/dev/apps/forge && git push`; from CT100 root use
  `su - dev -c "cd /home/dev/apps/forge && git push"`). CI builds `debug-<N>`; Obtainium picks it up.
  Manual build: `gh workflow run android.yml --repo jestgr/Forge --ref <branch>`.
- In applab sessions `git push` and `rm -rf` are blocked by permissions — ask Jeff to run pushes with `!`.
