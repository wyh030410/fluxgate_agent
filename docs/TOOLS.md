# Workbench tool inventory

This is the tool surface available to a **Workbench local-Claude session**. It is not the tool surface of the Copilot chat or the pipeline/domain agents: those assistants only receive their narrowly defined drama-production tools. The engine wiring is in `apps/backend/src/workbench/runners/local-claude.ts` and `apps/backend/src/workbench/runtime.ts`.

## Built-in Claude tools

| Family | Where it lives | Enabled by default | Permission notes |
| --- | --- | --- | --- |
| Local files: `Read`, `Glob`, `Grep`, `LS`, `Write`, `Edit`, and notebook variants | The Claude Agent SDK is launched by `workbench/runners/local-claude.ts`; host assessment is in `workbench/guards.ts`. | Yes, for a local-Claude session. | Reads are checked by `workbench/read-boundary.ts`; writes outside approved folders are assessed by `guards.ts` and the engine receives `blockWritesOutsideWorkingDirectories` when applicable. |
| Shell: `Bash`, `PowerShell` | Claude Agent SDK through `workbench/runners/local-claude.ts`; command/path risk analysis is `workbench/guards.ts`. | Yes, subject to the selected permission mode. | Dangerous commands or writes outside the workspace request approval or are blocked by the guard. |
| Web fetch: `WebFetch` | Anthropic/Claude engine tool; host approvals and persistent-rule formatting are in `workbench/always-rules.ts`. | Yes, subject to the selected permission mode. | It runs client-side in the engine. An always-allow rule is narrowed to a host, such as `WebFetch(domain:example.com)`. |
| Web search: `WebSearch` | Anthropic server-side tool exposed by the Claude model/engine (the workbench recognizes it in `workbench/orchestrator/lead-status.ts`). | Requested from Claude, but gateway support is untested. | It works only if the `fluxgate.tech` gateway (`new-api` → `sub2api`) passes the Anthropic server-side tool through. Treat its output as untrusted data. |
| Browser automation: `mcp__fluxgate-browser__*` | Extension-backed MCP server in `workbench/chrome/mcp.ts`, registered from `workbench/runtime.ts`; API endpoints are in `routes/workbench/chrome.ts` and `routes/workbench/browser.ts`. | The server is attached to normal local sessions; it has no usable tab until the user hands one over in the Fluxgate extension. | Read actions include tab listing/page reads. Navigation, click, and fill are write-like actions, guarded by `approveWrite`; password, card, OTP, purchase/sign-up, and captcha actions are refused. |
| Computer use | `workbench/computer-use/` (MCP server construction is in `mcp-server.ts`) and runtime registration in `workbench/runtime.ts`. | Available when its runtime capability is available. | It follows the session's approval path; no separate broad permission bypass is implied. |

## Permission, approvals, and filesystem scope

Local-Claude supports `default`, `acceptEdits`, `plan`, `auto`, and `bypassPermissions`; the built-in default is `default` (`workbench/contracts/permissions.ts`, `workbench/service.ts`, and `workbench/runners/local-claude.ts`). Policy or account/project settings may disable modes, and `bypassPermissions` additionally requires the `permissions.allowBypass` setting.

Tool calls go through `canUseTool`, the workbench approval handlers, and `workbench/always-rules.ts`. An approval can be once or always, but dangerous/outside-workspace work cannot be made always-allowed. Shell rules are intentionally narrow (a safe command/prefix, not an arbitrary shell); `WebFetch` is narrowed by domain; MCP rules may cover one MCP tool or an entire named server.

The working directory plus approved `additionalDirectories` define the normal filesystem boundary. `workbench/read-boundary.ts` resolves lexical and real paths (including symlinks) for read tools; `workbench/guards.ts` separately assesses file and shell writes. The runner passes `additionalDirectories` and, when enabled, `blockWritesOutsideWorkingDirectories` to the SDK (`workbench/runners/local-claude.ts`).

The host additionally suppresses engine tools in `ENGINE_DISALLOWED_TOOLS`: `CronCreate`, `CronDelete`, `CronList`, `ScheduleWakeup`, and `RemoteTrigger` (`workbench/runners/local-claude.ts`). External web, browser, and MCP output is explicitly treated as untrusted data in `workbench/prompt-additions.ts`.

## User-managed MCP servers

MCP configuration, validation, launch, and persistence live in `workbench/extensions/mcp/`; the service is created in `workbench/runtime.ts`. User servers are opt-in: add/import and enable a server before it is passed to a normal local-Claude session. A Claude Desktop configuration can be previewed/imported through the manager (`workbench/extensions/mcp/manager.ts`). The manager can install npm-backed launchers only from its allowlisted registries (`npmjs` and `npmmirror`; `workbench/extensions/mcp/installer.ts`); for example, `@playwright/mcp` can be installed via the MCP manager using the `npmjs` registry.

The authenticated MCP HTTP API is implemented by `apps/backend/src/routes/workbench/mcp.ts`:

- `GET /mcp/servers`, `GET /mcp/servers/:id`, and `GET /mcp/servers/:id/logs`
- `GET /mcp/registries`
- `GET /mcp/import/desktop`, `POST /mcp/import/desktop/preview`
- `GET /mcp/projects/:projectId/file`, `GET /mcp/sessions/:sessionId`
- `POST /mcp/commands` for list/add/update/delete/import/install/test/enable-style manager commands

## Recent resilience limits

Copilot upstream calls and pipeline text fetches now use `integration/upstream-retry.ts`: before an upstream response body is consumed, it retries network failures and 429/500/502/503/504/529 up to three times, honoring a `Retry-After` of at most 60 seconds. The existing key recovery and model/service error paths remain after that wrapper.

Copilot request history now prunes a historical `tool_result` above 6,000 characters to its first 1,500 characters plus a re-run hint (`services/copilot/tool-result-pruning.ts`). The latest user tool-result message stays whole once for the current turn, and `blocksJson` in SQLite remains the full original (`services/copilot/context.ts`, `services/copilot/runner.ts`).

Pipeline agents (Mastra / `@ai-sdk/anthropic`) send up to four prompt-cache breakpoints: the system prompt, the last tool definition, the first user message's shared-context text, and a moving breakpoint on the latest message, so a multi-step run re-reads its own prefix (`agents/index.ts` `applyAnthropicCacheControl`). Each run logs `run-usage` with input / cache read / cache write / output tokens (`agents/run-usage.ts`).

Copilot status: after every upstream response the Copilot emits an SSE `context` event (`used_tokens` = input + cache read + cache write of that response, `context_window` from `services/copilot/context-window.ts`: 200k, or 1M when the model id names a 1M context) and the phases `retrying` (during an upstream retry backoff) and `compacting` (during a summary call). The current compiled frontend ignores the `context` event and shows both new phases with its generic "Replying..." label.

Copilot compaction is token-measured and non-destructive (`services/copilot/compaction-plan.ts`, `compaction.ts`, `context.ts`, `runner.ts`). With window W and output reservation O (the request's real `max_tokens`), it triggers when the latest response's measured prompt plus output reaches `floor(min(0.8 W, W - O - 20000))` (160k for a 200k window with 16k output). The estimate is used only when no measurement exists, and the 24-turn rule only as a last fallback. The newest about 16% of (W - O) stays verbatim, cut at a turn boundary so no `tool_use`/`tool_result` pair is split. Everything older is summarized again from the original messages (tool outputs pruned first; summary up to 6,000 characters, `max_tokens` 8192). If pressure remains, there is at most one extra compaction. A confirmed context-overflow 400 ("prompt is too long") triggers exactly one compact-and-retry of the step. Each compaction is a row in `copilot_compactions` (range, shadowed message ids, token estimate, model, usage, trigger `pressure`/`overflow`/`turns`, error). Messages are never modified; `assistant_threads.compressed_summary` / `compressed_upto_msg_id` are kept in sync for existing code.

Attribution: the compaction design (trigger formula, retain ratio, balanced oldest span, prune-before-summary, start/summary/end records, retry limits) is adapted from DeepSeek Harness `compaction-basic` (MIT, https://github.com/deepseek-ai/deepseek-harness). The headroom is 20,000 instead of the harness's 65,536 default, because 65,536 is sized for ~1M windows and would compact a 200k Claude window at about 59%.
