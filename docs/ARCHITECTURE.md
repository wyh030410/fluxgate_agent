# Architecture

The workspace contains Electron desktop code in `apps/desktop`, a Node backend in `apps/backend`, and a local mock gateway used by the tests. The backend keeps the user's personal API key encrypted and writes one configuration row per platform model (without the key). The gateway is an unpatched sub2api; see LOGIN-FLOW.md.
