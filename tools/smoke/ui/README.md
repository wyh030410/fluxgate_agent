# Hidden UI acceptance runs

`all.mjs` runs every scenario (fresh profiles, the D-1 seed, the multi-launch phases):
`node tools/smoke/ui/all.mjs --work <dir> --electron-sqlite <electron better_sqlite3.node> [--only d1,d5]`.

`run.mjs` starts the real desktop app (built `apps/desktop/dist/main.js` + backend + prebuilt SPA) through
`hidden-main.cjs`: every window is hidden (nothing appears on the desktop), `shell.openExternal` only
records the URL (`--open-external fail` makes it reject), and outbound targets of the main process,
the backend and the renderers are recorded. Every non-loopback entry is printed and fails the run, with one exception (see "Network verdict").
`FLUXGATE_SITE_ORIGIN` must be loopback (`tools/smoke/site-guard.mjs`); use `--gateway` for a site.

## A packaged app

Never start an unpacked app by itself, and never beside its own `app.asar`: on 2026-12-22 such a run showed its window
and took over the `fluxgate://` links. Use a **qa** build (docs/RELEASE.md) and a scratch copy of the unpacked app:

```sh
node tools/smoke/ui/packaged/prepare.mjs <copy>            # moves resources/ to payload/, leaves only the hidden entry
node tools/smoke/ui/packaged/prepare.mjs --check <copy>    # evidence, without starting anything
node tools/smoke/ui/run.mjs --packaged <copy> --user-data <new dir> --scenario <file.cjs> --gateway \
  --approved "owner=<YYYY-MM-DD> coco=<msg_…>"
```

`--approved` is required: the day the owner agreed and the id of the message in which coco passed that on
(`packaged/approval.mjs`). Only coco sends that message. Do not make the text up or use another message's id.

`run.mjs` refuses before any process exists unless all of this holds: `resources/` contains nothing but the hidden
entry, the exe looks for its app where we think it does (read from the exe), the package is a qa build, no Fluxgate is
running. The app is killed (by process id, with its children) when the hidden entry does not report within 15 s. The
`fluxgate://` links are exported before and compared after the run; a change fails the run and is undone. A run
without a net log fails.

`packaged/live-packaged.mjs` runs `scenarios/live-isolated.cjs` with a test key against an isolated sub2api on
`http://127.0.0.1:18091`. Start it from a clean checkout of the reviewed commit and name that commit (`--commit`, in
full): before it loads any other file it checks that its own checkout is at that commit and unchanged.

Options: `--gateway` (`tools/mock-gateway`, synthetic keys A / A2 / B / CANARY; `--gateway-port` keeps it across
launches, `--gateway-mode "api=502"` sets its starting faults), `--engine-verified` (real engine turns against the
mock), `--open-external fail`, `--no-safe-storage`. The harness refuses to start unless every native dialog entry point is intercepted,
turns off Chromium's background networking, component updates, proxy auto-discovery and spell-check downloads,
and judges the net log (every socket, URL and host name) as well as the main / backend recorder.

## Network verdict

`network-verdict.mjs` lists every non-loopback entry on its own line; none is dropped silently (rule of the security
review, do not loosen it here). Let through, as `已放行：路由探测，发送 0` with the reason, is only Chromium's route probe: a
UDP socket connected to exactly `[2001:4860:4860::8888]:443` and nothing else, with 0 bytes and 0 packets sent and
received. Everything else is a `FAIL` line: other addresses and ports, TCP, DNS queries, URLs, UDP that sent.
The net log has no counter of its own: a socket's packets and bytes are its `UDP_BYTES_SENT` / `UDP_BYTES_RECEIVED`
events. They count as known only if the log is complete, its capture mode logs them and the socket was logged from its
start to its end; otherwise the socket is taken as having sent. A net log that is missing or cut short (a killed app)
fails the run by itself.

Scenarios (`scenarios/*.cjs`) drive the UI with real input events (`sendInputEvent`: keyDown → char →
keyUp for a key press, mouseDown → mouseUp for a click).

```sh
FLUXGATE_UPDATE_CHANNEL=disabled npm run build
# better-sqlite3 must match Electron's ABI inside the backend utility process:
#   node_modules/better-sqlite3/prebuilds/win32-x64.node (13.x is N-API: one binary for Node and Electron)
node tools/smoke/ui/run.mjs --user-data <dir> --electron-sqlite <electron better_sqlite3.node> --timeout 40   # creates the profile
node tools/smoke/ui/seed-history.mjs --user-data <dir>                                                      # synthetic past work
node tools/smoke/ui/run.mjs --user-data <dir> --electron-sqlite <...> --reuse-profile --scenario tools/smoke/ui/scenarios/d1-history-no-create.cjs
```

Profiles and logs must be below the scratch root (`tools/smoke/ui/paths.mjs`: default `F:\fluxgate-tmp` on
Windows, `FLUXGATE_UI_ALLOWED_ROOT` to change it); the real app-data folders and `F:\fluxgate` are always refused,
also through junctions. A run starts only on a new profile: `data-location.txt` and `storage-config.json` in it can send
the app's data elsewhere, so neither may exist. `--reuse-profile` (source runs only) allows a `data-location.txt` that
points into the same profile. The run keeps `<user-data>` and writes logs to `<user-data>-run`.

The backend utility process gets `backend-preload.mjs` through `NODE_OPTIONS` (Electron's utility process
ignores `--import` in execArgv): the outbound recorder, and a redirect of better-sqlite3's native binary to the
harness's own Electron-ABI copy under `<work>/sqlite-electron` (the repository's node_modules binary is never
replaced). A run fails if the backend preload did not load. System notifications and the tray icon are
intercepted and recorded, like native dialogs. Computer use always gets the fake desktop
(`FLUXGATE_WORKBENCH_CU_DRIVER=fake`), and Esc is never taken system-wide.

## Every button

`every-button.cjs` lists every visible thing one can click and presses each one the way a mouse does. It reports what is
covered (also by something that lets the click through, so that nobody sees the button), what lies in an area that moves
the window (asked of Windows itself with WM_NCHITTEST), what lies under the web page of the browser panel, what is smaller
than 24 px, what is disabled without telling why and what does nothing.
`scenarios/bt-every-button.cjs` takes it through the app, one part per run, at 1440x900 and at 900x640:

```
node tools/smoke/ui/all.mjs ... --only eb-start1-900,eb-session2-1440
```

Parts: `welcome`, `start`, `session`, `cards`, `panels`, `settings` with `-900` or `-1440`, and `narrow` with `-760` (the
sidebar as a drawer), each with the number of the run: `every-button-parts.cjs` says into how many runs a part is divided.
They take up to twenty-two minutes each, so they run only when they are named. Every run folder holds `eb-<part>.json` with each
click and its outcome, and a picture of every screen. Never pressed: signing out, quitting, what opens another program or
drives the computer (the list `NEVER` in the scenario).

What a click opens is gone through in the same way, up to eight clicks deep, lists and menus opened from a dialog included.
Of several buttons with the same name two are pressed, of the choices of one list eight.

A run fails when it leaves something out: because the time is over (then the part needs more runs), because a screen could
not be opened again, lies deeper or on a page that no part has, or because a button was only ever behind an open drawer.
What is left to another part (the settings or, further in, a panel from a session, another session) and what is there only
while an answer runs is in `elsewhere` of the json. A click that lands on something else than the button it was aimed at
fails the run as well. Before each screen the sessions are put back to what they were. Pages behind `https` links are made
by the harness (`FLUXGATE_UI_SERVE_HTTPS`), so a click on a link never leaves the computer; a name that is looked up all the
same fails the run, as everywhere.

`scenarios/bs-settings-buttons.cjs` does the same for everything outside the session. Parts: `set1-7` (the pages of the
settings), `mcp`, `skills`, `plugins`, `sched`, `sched2` (new and edit), `proj`, `lead` (the side sessions of a project), `side` and `side2` (sidebar
and search), `archive`, `menu` (account menu, help), `frame` (settings list and its search, shortcuts), `keys` (first start and the key dialog), `nokey`, `empty`, `nonet` and `refused`
(menu and page without a key, no network, a key the gateway refuses), for example `--only bs-set1-900,bs-keys-1440`.
