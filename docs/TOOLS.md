# Workbench tool inventory

> The Copilot chat and the pipeline/domain agents mentioned below no longer run: every model request goes through the local
> Claude Code engine (`apps/backend/src/services/engine-only.ts`).

This is the tool surface available to a **Workbench local-Claude session**. It is not the tool surface of the Copilot chat or the pipeline/domain agents: those assistants only receive their narrowly defined drama-production tools. The engine wiring is in `apps/backend/src/workbench/runners/local-claude.ts` and `apps/backend/src/workbench/runtime.ts`.

## Built-in Claude tools

| Family | Where it lives | Enabled by default | Permission notes |
| --- | --- | --- | --- |
| Local files: `Read`, `Glob`, `Grep`, `LS`, `Write`, `Edit`, and notebook variants | The Claude Agent SDK is launched by `workbench/runners/local-claude.ts`; host assessment is in `workbench/guards.ts`. | Yes, for a local-Claude session. | Reads are checked by `workbench/read-boundary.ts`; writes outside approved folders are assessed by `guards.ts` and the engine receives `blockWritesOutsideWorkingDirectories` when applicable. |
| Shell: `Bash`, `PowerShell` | Claude Agent SDK through `workbench/runners/local-claude.ts`; command/path risk analysis is `workbench/guards.ts`. | Yes, subject to the selected permission mode. | Dangerous commands or writes outside the workspace request approval or are blocked by the guard. |
| Web fetch: `WebFetch` | Anthropic/Claude engine tool; host approvals and persistent-rule formatting are in `workbench/always-rules.ts`. | Yes, subject to the selected permission mode. | It runs client-side in the engine. An always-allow rule is narrowed to a host, such as `WebFetch(domain:example.com)`. |
| Web search: `WebSearch` | Anthropic server-side tool exposed by the Claude model/engine (the workbench recognizes it in `workbench/orchestrator/lead-status.ts`). | Requested from Claude, but gateway support is untested. | It works only if the gateway (sub2api) passes the Anthropic server-side tool through. If it does not, `workbench/keyproxy/web-search.ts` ends the search with a clear message and the user sees a notice. Treat its output as untrusted data. |
| Files for the user: `mcp__fluxgate_files__send_file` | `workbench/files/mcp.ts`, `sendable.ts`; event `file.shown`, card `ShownFiles.vue`. | Local sessions. | Never asks: it reads only. Only files inside the folders of the session, by the check of the page upload; also refused are key and password files (names, and any file that starts with a private key). One bad file and nothing is shown. Pictures are copied into the attachment store (for the user only, deleted with the session); the model gets the names back. |
| Document beside the conversation: `mcp__fluxgate_files__create_document` | `workbench/files/documents.ts`, `mcp.ts`; events `file.shown` (`as: document`), `file.edited`, `tool.writing`; panel `panels/document/`. | Local sessions. | Reserves a new `.md` in the session folder; the text comes with Write and Edit. For these files both run without a question in default, accept-edits and auto; any Edit/Write rule of the user, plan mode and "don't ask" keep their meaning. What the user saved is told to Claude with the next message, and a Write over changes it has not read is refused. |
| Skills that come with the app: docx, pdf, pptx, xlsx, skill-creator | `resources/builtin-skills` (Apache 2.0, changes in `resources/licenses/NOTICE.txt`); `FLUXGATE_WORKBENCH_SKILLS_DIR`, `bundledRecord` in `workbench/extensions/skills/library.ts`. | Local sessions. | Copied into the engine's config folder after the user's own; one with the same name replaces the shipped one. Python, Node and LibreOffice are not shipped: each skill tells Claude to look first, say what is missing and ask before it installs. |
| Built-in browser: `mcp__fluxgate_preview__*` | `workbench/preview-servers/mcp-tools.ts`, `page-tools.ts`, `page-actions.ts`, `page-network.ts`, `page-find.ts`, `page-upload.ts`; the desktop side is `apps/desktop/src/workbench/preview-automation.ts`. | Yes, while browser tools are on. | Pages of the project and local dev servers are free. A website is allowed once, for the session or always for reading; clicks, keys, drags and scripts on it are asked for each time. `preview_upload` asks every time, also on local pages and in every mode, and names the files and the site: only files inside the folders of the session (links resolved; no `.git`, `.claude`, `.env`, `.mcp.json`) that no "Read" deny rule covers (`read-rules.ts`), checked again after the answer. A website opened by its address (`preview_navigate`, `preview_tabs` new) gets a card in the conversation (`page-cards.ts`, event `page.opened`); its picture is for the user only. |
| Browser automation: `mcp__fluxgate-browser__*` | Extension-backed MCP server in `workbench/chrome/mcp.ts`, registered from `workbench/runtime.ts`; API endpoints are in `routes/workbench/chrome.ts` and `routes/workbench/browser.ts`. | The server is attached to normal local sessions; it has no usable tab until the user hands one over in the Fluxgate extension. | Read actions include tab listing/page reads. Navigation, click, and fill are write-like actions, guarded by `approveWrite`; "for this session" covers navigation only; password, card, OTP, purchase/sign-up, and captcha actions are refused. |
| Computer use | `workbench/computer-use/` (MCP server construction is in `mcp-server.ts`) and runtime registration in `workbench/runtime.ts`. | Available when its runtime capability is available. | Tools: `list_windows`, `screenshot`, `zoom`, `open_application`, `mouse`, `keyboard`. Each app is asked for once per session; `open_application` starts only entries of the Start menu, by name, without arguments. |

## Permission, approvals, and filesystem scope

Local-Claude supports `default`, `acceptEdits`, `plan`, `auto`, and `bypassPermissions`; the built-in default is `default` (`workbench/contracts/permissions.ts`, `workbench/service.ts`, and `workbench/runners/local-claude.ts`). Policy or account/project settings may disable modes, and `bypassPermissions` additionally requires the `permissions.allowBypass` setting.

Deny and ask rules: `workbench/approvals/restrictions.ts` puts together what the user added in Settings and what an import brought. Every runner is
wrapped by its `guard`, so every engine start (session, restart, side question, deep review, automation, WSL, SSH) has them, and a change reaches running engines.
A new way to start an engine must go through a guarded runner and name its `projectId`. The rules of the folder's own settings files are added where the engine starts
(`folder-setup/service.ts`, for SSH in `apps/remote-host/host.mjs`), trusted folder or not.

Tool calls go through `canUseTool`, the workbench approval handlers, and `workbench/always-rules.ts`. An approval can be once or always, but dangerous/outside-workspace work cannot be made always-allowed. Shell rules are intentionally narrow (a safe command/prefix, not an arbitrary shell); `WebFetch` is narrowed by domain; MCP rules may cover one MCP tool or an entire named server.

The working directory plus approved `additionalDirectories` define the normal filesystem boundary. `workbench/read-boundary.ts` resolves lexical and real paths (including symlinks) for read tools; `workbench/guards.ts` separately assesses file and shell writes. The runner passes `additionalDirectories` and, when enabled, `blockWritesOutsideWorkingDirectories` to the SDK (`workbench/runners/local-claude.ts`).

Answers beyond allow and deny (`workbench/runners/one-time-passes.ts`):

- A note sent with Allow reaches Claude next to the result of that call. Over SSH, and for cards of the app's own tools, it arrives as a message.
- A call that the check of auto mode refused can be allowed once (`tool.allow_once`): exactly this tool with exactly this input, one time, in this session, until the turn ends. Deny rules, ask rules and the workbench's own checks still hold.
- When the check gives no verdict the user is asked; Allow holds once. Runs without a user keep the refusal. Each check of auto mode is a request of its own, which the mode menu says.
- "Always" in a session of a scheduled task is kept for that task and folder only (`workbench/scheduler/rules.ts`, table `workbench_scheduler_rules`). The task lists these rules and takes them back; another folder clears them.
- `dontAsk` refuses whatever was not allowed beforehand, the app's own cards included. It exists only where the policy of the computer sets `permissions.defaultMode` to `dontAsk`. Whatever Claude starts from such a session (side sessions, offered tasks, collaborators, scheduled tasks) stays in it, and its messages to a session in another mode wait for the user (`workbench/contracts/mode-order.ts`). Only the user chooses another mode.

The host additionally suppresses engine tools in `ENGINE_DISALLOWED_TOOLS`: `CronCreate`, `CronDelete`, `CronList`, `ScheduleWakeup`, and `RemoteTrigger` (`workbench/runners/local-claude.ts`). External web, browser, and MCP output is explicitly treated as untrusted data in `workbench/prompt-additions.ts`.

`mcp__fluxgate_schedules__set_loop_pace` sets the time of the next round of a `/loop` without an interval, or ends that loop. It needs no
approval, and works only while such a loop runs in the same session.

## User-managed MCP servers

MCP configuration, validation, launch, and persistence live in `workbench/extensions/mcp/`; the service is created in `workbench/runtime.ts`. User servers are opt-in: add/import and enable a server before it is passed to a normal local-Claude session. A Claude Desktop configuration can be previewed/imported through the manager (`workbench/extensions/mcp/manager.ts`). The manager can install npm-backed launchers only from its allowlisted registries (`npmjs` and `npmmirror`; `workbench/extensions/mcp/installer.ts`); for example, `@playwright/mcp` can be installed via the MCP manager using the `npmjs` registry.

A server that wants OAuth is signed in to from its row in the settings or from the session details; tokens are stored encrypted and never logged. Changes reach running local sessions without an engine restart. Each tool can be allowed, asked for or blocked in the settings.

The authenticated MCP HTTP API is implemented by `apps/backend/src/routes/workbench/mcp.ts`:

- `GET /mcp/servers`, `GET /mcp/servers/:id`, and `GET /mcp/servers/:id/logs`
- `GET /mcp/registries`
- `GET /mcp/import/desktop`, `POST /mcp/import/desktop/preview`
- `GET /mcp/projects/:projectId/file`, `GET /mcp/sessions/:sessionId`
- `POST /mcp/commands` for list/add/update/delete/import/install/test/enable-style manager commands

The page offers a list of known servers (`apps/frontend/src/shared/lib/mcpCatalog.js`; each address with the vendor page it was taken from). Picking one only fills in the add form.

## Plugins, hooks and advanced settings

Plugins live in `workbench/extensions/plugins/`. Skills, agents, commands and output styles (`<plugin>:<style>`) work once a plugin is on; whatever runs by itself is off until the user turns it on, one by one, and off again when its definition changes.

- Options (`userConfig`): `options.ts`. Values marked sensitive are encrypted, never sent back to the page and left out of the request log (`middleware/logger.ts`). An MCP server added from a plugin keeps the values it was added with.
- Needs (`dependencies`): installed together with the plugin or not at all; a plugin whose need is missing, off or of another version is not given to the engine.
- Language servers: started by the engine from a file that lists only those the user turned on (`lsp.ts`); the credentials are blanked in their environment.
- Hooks: `command` and `http` run in the host (`runners/host-hooks.ts`, `runners/http-hook.ts`: https or this computer only, no private network, no redirects, headers get only the variables the hook names); `prompt` and `agent` run in the engine from a generated folder (`model-hooks.ts`). `mcp_tool` is not run, because the engine would call the tool without any approval. `WorktreeCreate` and `WorktreeRemove` are not run, because the workbench makes and removes worktrees itself. Hooks that do not run are listed with the reason.
- Updates: marketplaces are looked at once a day (`update-checks.ts`). An update is installed by itself only where the user allowed it for that marketplace and only for a plugin with nothing that runs, before and after (no hook, server, command inside a text or tool allowed in advance, switched on or not), when only its texts change (`update-safety.ts`). Every other update asks.

Advanced settings (`settings-behaviors/advanced-settings.ts`) take a fixed list of harmless `settings.json` keys. Everything that changes the address, the credentials, what runs or what is allowed is refused with the reason. A trusted folder's own value wins.

## Recent resilience limits

Copilot upstream calls and pipeline text fetches now use `integration/upstream-retry.ts`: before an upstream response body is consumed, it retries network failures and 429/500/502/503/504/529 up to three times, honoring a `Retry-After` of at most 60 seconds. The existing key recovery and model/service error paths remain after that wrapper.

Copilot request history now prunes a historical `tool_result` above 6,000 characters to its first 1,500 characters plus a re-run hint (`services/copilot/tool-result-pruning.ts`). The latest user tool-result message stays whole once for the current turn, and `blocksJson` in SQLite remains the full original (`services/copilot/context.ts`, `services/copilot/runner.ts`).
