# Release log

One entry per release, newest first. See [RELEASE.md](RELEASE.md) §1 for how to collect each value.
Status values: `building` → `out` → `verified` (or `rolled back`). The newest `verified` entry is the last known good.

<!-- Copy this block for each release.

## <YYYY-MM-DD> agent <desktop version> / gateway <short digest>

- Status: verified | out | rolled back (to <entry>)
- Agent commit: <git rev-parse HEAD>
- Agent version: <apps/desktop/package.json version>
- Contract version: <contracts/desktop-api.json version>
- Installer: Fluxgate-Setup-<version>-x64.exe, sha256 <hash>, stored at <location>
- Update feed: none | <feedUrl + latest.json version>
- Gateway commit: <fluxgate-server commit>
- Gateway image: <name@sha256:digest> (previous: <name@sha256:digest>)
- Gateway DB backup: <pg_dump file name> | none (no schema change)
- check:contract --server <gateway commit>: ok | <pending endpoints>
- Verification (§2): smoke:backend ok, login + keys/ensure ok, /api/status ok, desktop/token not 404
- Notes: <user-visible changes, migrations, known issues>

-->
