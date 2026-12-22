# Release log

One entry per release, newest first. See [RELEASE.md](RELEASE.md) §1 for how to collect each value.
Status values: `building` → `out` → `verified` (or `rolled back`). The newest `verified` entry is the last known good.

<!-- Copy this block for each release.

## <YYYY-MM-DD> agent <desktop version> / gateway <short digest>

- Status: verified | out | rolled back (to <entry>)
- Agent commit: <git rev-parse HEAD>
- Agent version: <apps/desktop/package.json version>
- Contract version: <contracts/gateway-api.json version>
- Installer: Fluxgate-Setup-<version>-x64.exe, sha256 <hash>, stored at <location>
- Update feed: none | <feedUrl + latest.json version>
- Gateway: sub2api <version>
- check:contract --live <isolated gateway>: ok | <differences>
- Verification (§2): smoke:backend ok, connect with a key ok, one conversation ok, balance shown
- Notes: <user-visible changes, migrations, known issues>

-->
