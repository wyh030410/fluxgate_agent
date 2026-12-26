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

## 2026-12-26 agent 0.8.0

- Status: building
- Agent version: 0.8.0
- Update feed: none (users download the installer again; it installs over 0.7.0)
- Notes: closer to the official desktop app (docs/RECONSTRUCTION-NOTES.md, "Pass 13"). For users:
  - "Bypass permissions" runs dangerous commands, writes outside the project and actions on websites without asking. Keep backups.
  - In the other modes a write outside the project or to the temp folder shows a question.
  - "Always allow" on an MCP tool now covers that tool only; approvals of an old `.mcp.json` are asked once more.
  - Setup files of a project take effect after the folder is trusted. Idle engines end after 15 minutes.
  - Wider panels, instructions and memory in the details, a card for web searches; no thinking settings (the effort stays).
  - The installer is not signed: Windows shows an unknown publisher.

## 2026-12-24 agent 0.7.0

- Status: out
- Agent commit: 3ac4e9e (merge of pull request 50, the last one before the build)
- Agent version: 0.7.0
- Installer: Fluxgate-Setup-0.7.0-x64.exe, sha256 baea77c325c1a023381ae333c6f100fae284f6f28e9dcef793319223eee8d276, 266198983 bytes
- Update feed: none
- Notes: first version for sub2api on the site.
