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

## 2026-12-27 agent 0.9.1

- Status: out
- Agent commit: 88ece66 (after it only this file and one test changed)
- Agent version: 0.9.1
- Contract: contracts/gateway-api.json as of this commit (written for sub2api v0.2.26)
- Installer: Fluxgate-Setup-0.9.1-x64.exe, sha256 7ab8d524717a5bcee04c7214b261d3919b9d2705c055d263d432c19476369f1a, 264923216 bytes, on the site; 0.9.0 is kept for a rollback
- Gateway: sub2api 0.2.31; the new pages of the site (console-6) go out together with it
- Verification: unit tests ok (911), smoke:backend ok, all 98 UI scenarios and all 67 every-button checks ok against the mock. The owner tried this installer and approved it. Not checked: Word, Excel and PowerPoint files opened in the real programs by us, other Windows versions.
- Update feed: none (users download the installer again; it installs over 0.9.0)
- Notes, for users:
  - A conversation that was not used for 30 days can still be continued. This does not bring back what an earlier version already removed.
  - When the network fails or the balance is used up, the error has a button to send the message again.
  - A line above the message box says when less than $2 is left.
  - In Code, a message without a folder can go out as a plain chat; no Windows dialog opens by itself.
  - One button to get in, Log in or sign up; the first time the browser opens at once, and the client comes back by itself.
  - New users start in Chat, with three examples to click. The folder chosen last is still chosen after a restart.
  - Excel and PowerPoint files and older Chinese text files can be attached.
  - Allowing something once is the main button; the lasting permission is behind the arrow.
  - A finished Word, Excel or PowerPoint file opens in its program with one click.
  - Error messages say in plain words what to do.
  - Contact support shows the contact; a sign-in that ended says how to sign in again.
  - Deleting a session also deletes its uploads and Claude's record of it, unless a fork still needs them.

## 2026-12-26 agent 0.9.0

- Status: out
- Agent commit: a2b3639, merged with cdbc189 (pull request 52; after a2b3639 only this file and one test changed)
- Agent version: 0.9.0
- Contract: contracts/gateway-api.json as of this commit (written for sub2api v0.2.26)
- Installer: Fluxgate-Setup-0.9.0-x64.exe, sha256 66b106096a21b66666ff0ee22bd8dc6544a6c46fa6cd6c1c3b899123e9a19827, 264913225 bytes, on the site; 0.8.0 is kept for a rollback
- Gateway: sub2api 0.2.31; the sign-in page of the site (/connect.html) is needed and in place
- Verification (§2): unit tests ok (852), smoke:backend ok, all 97 UI scenarios ok against the mock. The owner signed in and had a conversation with an earlier build of this version. Not checked: send_file, documents and the shipped skills with a real model.
- Update feed: none (users download the installer again; it installs over 0.8.0)
- Notes, for users:
  - Signing in with the account of the website; no key to copy. Pasting a key still works.
  - Claude shows pictures and files in the conversation, and opens a document beside it that both can edit.
  - Skills for Word, PDF, PowerPoint, Excel and for writing skills come with the app. They may need Python or other programs, which are not included.
  - The context panel shows what fills the context and when it is compacted.

## 2026-12-26 agent 0.8.0

- Status: out
- Agent commit: 4c18e9c, merged as 50b4797 (pull request 51, same tree)
- Agent version: 0.8.0
- Contract: contracts/gateway-api.json as of this commit (written for sub2api v0.2.26)
- Installer: Fluxgate-Setup-0.8.0-x64.exe, sha256 9648f2b140538c2848a4d064e909d99445c7ab0cfc4edad5b3c6393b6ecf7a8e, 264294976 bytes, on the site; 0.7.0 is kept for a rollback
- Gateway: sub2api 0.2.31
- Verification (§2): smoke:backend ok, all 92 UI scenarios ok against the mock, the packaged app started once. Not checked: signing in and a conversation with the packaged app and a real key.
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
