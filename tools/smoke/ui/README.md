# Hidden UI acceptance runs

`all.mjs` runs every scenario (fresh profiles, the D-1 seed, the multi-launch phases):
`node tools/smoke/ui/all.mjs --work <dir> --electron-sqlite <electron better_sqlite3.node> [--only d1,d5]`.

`run.mjs` starts the real desktop app (built `apps/desktop/dist/main.js` + backend + prebuilt SPA) through
`hidden-main.cjs`: every window is hidden (nothing appears on the desktop), `shell.openExternal` only
records the URL (`--open-external fail` makes it reject), and outbound targets of the main process,
the backend and the renderers are recorded. A run fails if any non-loopback target was contacted.
`FLUXGATE_SITE_ORIGIN` must be loopback (`tools/smoke/site-guard.mjs`); use `--gateway` for a site.

Options: `--gateway` (`tools/mock-gateway`, synthetic keys A / A2 / B / CANARY; `--gateway-port` keeps it across
launches, `--gateway-mode "api=502"` sets its starting faults), `--engine-verified` (real engine turns against the
mock), `--open-external fail`, `--no-safe-storage`. The harness refuses to start unless every native dialog entry point is intercepted,
turns off Chromium's background networking, component updates, proxy auto-discovery and spell-check downloads,
and checks the net log (URLs and host names) as well as the main / backend recorder.

Scenarios (`scenarios/*.cjs`) drive the UI with real input events (`sendInputEvent`: keyDown → char →
keyUp for a key press, mouseDown → mouseUp for a click).

```sh
FLUXGATE_UPDATE_CHANNEL=disabled npm run build
# better-sqlite3 must match Electron's ABI inside the backend utility process:
#   node_modules/better-sqlite3/prebuilds/win32-x64.node (13.x is N-API: one binary for Node and Electron)
node tools/smoke/ui/run.mjs --user-data <dir> --electron-sqlite <electron better_sqlite3.node> --timeout 40   # creates the profile
node tools/smoke/ui/seed-history.mjs --user-data <dir>                                                      # synthetic past work
node tools/smoke/ui/run.mjs --user-data <dir> --electron-sqlite <...> --scenario tools/smoke/ui/scenarios/d1-history-no-create.cjs
```

Profiles and logs must be below the scratch root (`tools/smoke/ui/paths.mjs`: default `F:luxgate-tmp` on
Windows, `FLUXGATE_UI_ALLOWED_ROOT` to change it); the real app-data folders and `F:luxgate` are always refused,
also through junctions. The run keeps `<user-data>` and writes logs to `<user-data>-run`.

The backend utility process gets `backend-preload.mjs` through `NODE_OPTIONS` (Electron's utility process
ignores `--import` in execArgv): the outbound recorder, and a redirect of better-sqlite3's native binary to the
harness's own Electron-ABI copy under `<work>/sqlite-electron` (the repository's node_modules binary is never
replaced). A run fails if the backend preload did not load. System notifications and the tray icon are
intercepted and recorded, like native dialogs.
