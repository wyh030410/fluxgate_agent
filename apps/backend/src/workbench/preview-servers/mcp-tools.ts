// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { body } from "../../routes/assistant";
import { createBrowserToolGate, sitePermissionPrompt, takeoverNotification } from "../browser/gate";
import { detectSensitiveAction } from "../browser/sensitive";
import { classifyBrowserAction, classifyBrowserTarget, denyMessage, isLoopbackHostname, siteKeyOf2 } from "../browser/site-policy";
import { redactSecrets } from "../errors";
import { AutomationError, PreviewAutomation, originKey } from "./automation";
import { BrowserUnavailableError, NO_BROWSER_HOST } from "./browser-host";
import { detectPreviewServers } from "./detect";
import { createLaunchFile, effectivePortOf, isLocalPreviewHost, launchFilePath, launchFileText, parseLaunchText, readLaunchFile } from "./launch-config";
import { previewStartCard } from "./launch-plan";
import { stripAnsi2 } from "./manager";
import { PageCards } from "./page-cards";
import { ProjectFileError, ProjectFiles, projectPathOf } from "./project-files";
import { PAGE_DESCRIPTIONS, PAGE_READ_ONLY, PAGE_SHAPES, PAGE_TOOL_NAMES, pageToolHandlers } from "./page-tools";
import { createMemoryPreviewApprovalStore } from "./schema";
import { z } from "zod";

function engineToolName(tool4) {
  return `mcp__${PREVIEW_MCP_SERVER_NAME}__${tool4}`;
}
function autoVerifyText(on) {
  return on ? "Auto-verify is on for this project: after editing files that affect a running web app or API, verify the change with the preview tools (screenshot, snapshot, click, fill, press_key, scroll, find, zoom, resize, wait, console, network, fetch) before finishing." : "Auto-verify is off for this project; verify when the user asks.";
}
function describeTool(name40, autoVerify) {
  let verify2 = ` ${autoVerifyText(autoVerify)} The user can change this at any time: the preview tools report the current setting, and the latest report counts.`;
  switch (name40) {
    case "preview_start":
      return `Start a dev server from .claude/launch.json in the session folder and open it in the session's browser pane. The user sees the exact command and approves it. Creates launch.json from package.json scripts when it does not exist yet (shown to the user first). Port conflicts follow the configuration's autoPort setting.${verify2}`;
    case "preview_stop":
      return "Stop a dev server this session started (servers attached by url only are left running).";
    case "preview_list":
      return "List the configurations in .claude/launch.json (with validation errors) and this session's servers with status, port and URL.";
    case "preview_logs":
      return "Read the output (stdout / stderr) of a dev server of this session.";
    case "preview_screenshot":
      return "Take a screenshot of the page open in the session's browser pane.";
    case "preview_snapshot":
      return "Read the page in the session's browser pane as an outline of text and interactive elements with refs (e.g. [ref=e12]) for preview_click / preview_fill.";
    case "preview_click":
      return "Click an element (ref from preview_snapshot or a CSS selector) with a real mouse event, also with the right or middle button or twice; reports console errors that followed.";
    case "preview_fill":
      return "Type into an input / textarea, choose a select option, or set a checkbox (ref or CSS selector); reports console errors that followed.";
    case "preview_navigate":
      return "Navigate the session's browser pane: absolute URL, a file of the project (index.html, docs/page.html), a path on the current origin (/settings), back, forward or reload. Local servers and project files need no approval. External sites need the user's approval, and so does each click or entry there. Also use it to show the user a source: when you researched something on the web, open the one or few pages that matter most (for example the original announcement). Each appears in the conversation as a card with a picture, and beside it in the browser pane.";
    case "preview_console":
      return "Read console messages, uncaught exceptions and dialogs of the page in the session's browser pane.";
    case "preview_fetch":
      return "Send an HTTP request to a dev server this session started with preview_start (for example an API health check) and return the status, headers and body.";
    default:
      return PAGE_DESCRIPTIONS[name40];
  }
}
function formatServer(s) {
  let parts = [`${s.name}: ${s.status}`];
  s.url && parts.push(`url ${s.url}`), s.port !== null && parts.push(`port ${s.port}${s.portReassigned && s.preferredPort ? ` (preferred ${s.preferredPort} was in use)` : ""}`), s.command && parts.push(`command \`${s.command}\``), s.attached && parts.push("attached (started outside the workbench; not stopped by preview_stop)"), s.pid && parts.push(`pid ${s.pid}`), s.exitCode !== null && parts.push(`exit code ${s.exitCode}`);
  let out2 = parts.join(", ");
  return s.error && (out2 += `
error (${s.error.code}): ${s.error.message}${s.error.hint ? `
fix: ${s.error.hint}` : ""}`), s.portStillInUse && (out2 += `
note: port ${s.port} is still in use by another process`), out2;
}
function formatConfig(state2) {
  if (!state2.exists) return ".claude/launch.json does not exist yet (preview_start proposes one from package.json scripts; the user approves it).";
  let lines = [`.claude/launch.json: autoVerify ${state2.autoVerify ? "on" : "off"}${state2.syntaxOk ? "" : " (file has errors)"}`];
  for (let c10 of state2.configurations) {
    let cmd = c10.program ? `node ${c10.program} ${(c10.args ?? []).join(" ")}`.trim() : c10.runtimeExecutable ? [c10.runtimeExecutable, ...c10.runtimeArgs ?? []].join(" ") : `attach ${c10.url}`;
    lines.push(`- ${c10.name ?? `(configuration ${c10.index + 1})`}: ${cmd}; port ${c10.port ?? 3e3}${c10.autoPort !== void 0 ? `, autoPort ${c10.autoPort}` : ""}${c10.cwd ? `, cwd ${c10.cwd}` : ""}${c10.url ? `, url ${c10.url}` : ""}`);
  }
  for (let i of state2.issues) lines.push(`  ${i.severity}${i.line ? ` line ${i.line}:${i.column}` : ""} ${i.path || "(file)"}: ${i.message}${i.fix ? ` -> ${i.fix}` : ""}`);
  return lines.join(`
`);
}
function formatConsole(entries) {
  return entries.length === 0 ? "none" : entries.map((e10) => `[${e10.level}] ${e10.text}${e10.url ? ` (${e10.url})` : ""}`).join(`
`);
}
function sessionContext(spec) {
  return { accountId: spec.accountId, sessionId: spec.sessionId, root: spec.cwd, authorizedDirs: [...spec.additionalDirectories] };
}
function hostContext(ctx) {
  return { accountId: ctx.accountId, sessionId: ctx.sessionId };
}
function callMetaOf(extra) {
  let e10 = extra, signal = e10?.signal instanceof AbortSignal ? e10.signal : void 0, id = e10?._meta?.["claudecode/toolUseId"];
  return { signal, toolUseId: typeof id == "string" && id.length <= 200 ? id : null };
}
/** The site as the card names it; a page of this computer with its port. */
function siteLabel(url2) {
  try {
    let u2 = new URL(url2);
    return (isLoopbackHostname(u2.hostname) ? u2.host : siteKeyOf2(url2) ?? u2.host).slice(0, 255) || "file";
  } catch {
    return "file";
  }
}
function clip5(text9, max3) {
  return text9.length > max3 ? `${text9.slice(0, max3 - 1)}\u2026` : text9;
}
function signalsOf(pc2) {
  return { url: pc2.url, frameUrls: pc2.frameUrls, doc: pc2.doc };
}
function expectOf(pc2, frame) {
  return { navEpoch: pc2.navEpoch, origin: originKey(pc2.url), frame: frame ?? null, frameEpoch: pc2.frameEpoch };
}
function frameCandidates(pc2, frame) {
  if (frame.sameOrigin && frame.href !== null) return [/^about:(blank|srcdoc)\b/.test(frame.href) ? pc2.url : frame.href];
  // A frame without an address, or with a text for one, belongs to the page and is no site of its own.
  let main = originKey(pc2.url), seen = /* @__PURE__ */ new Set(), out2 = /^(about:.*)?$/.test(frame.src ?? "") ? [pc2.url] : [];
  for (let u2 of pc2.childFrames) {
    let k2 = originKey(u2);
    k2 === main || /^about:/.test(u2) || seen.has(k2) || (seen.add(k2), out2.push(u2));
  }
  return out2.length > 0 ? out2 : frame.src ? [frame.src] : [];
}
function withPreviewAllowRules(runner, opts = {}) {
  let wrapped = Object.create(runner);
  return Object.defineProperty(wrapped, "start", {
    value: (spec) => {
      if (opts.enabled && !opts.enabled(spec)) return runner.start(spec);
      let rules = [...spec.allowRules];
      for (let r of PREVIEW_ALLOW_RULES) rules.includes(r) || rules.push(r);
      let told = opts.promptAppend?.(spec);
      return runner.start({ ...spec, allowRules: rules, ...told ? { promptAppend: [spec.promptAppend, told].filter(Boolean).join("\n\n") } : {} });
    }
  }), wrapped;
}
let PREVIEW_MCP_SERVER_NAME, PREVIEW_TOOL_NAMES, PREVIEW_AUTO_ALLOWED, PREVIEW_ALLOW_RULES, ok2, fail7, HOST_OWNED_MESSAGE, SHAPES, READ_ONLY, HEADER_ALLOW, FETCH_BODY_MAX, NO_SITES, PreviewToolkit;











    PREVIEW_MCP_SERVER_NAME = "fluxgate_preview", PREVIEW_TOOL_NAMES = [
      "preview_start",
      "preview_stop",
      "preview_list",
      "preview_logs",
      "preview_screenshot",
      "preview_snapshot",
      "preview_click",
      "preview_fill",
      "preview_navigate",
      "preview_console",
      "preview_fetch",
      ...PAGE_TOOL_NAMES
    ], PREVIEW_AUTO_ALLOWED = PREVIEW_TOOL_NAMES.filter((t2) => t2 !== "preview_fetch"), PREVIEW_ALLOW_RULES = PREVIEW_AUTO_ALLOWED.map((t2) => engineToolName(t2));
    ok2 = (text9) => ({ content: [{ type: "text", text: text9 }] }), fail7 = (text9) => ({ content: [{ type: "text", text: text9 }], isError: !0 }), HOST_OWNED_MESSAGE = "That address belongs to the workbench itself and cannot be opened by the preview tools.", SHAPES = {
      preview_start: { name: z.string().min(1).max(200).optional().describe("Configuration name from .claude/launch.json; omit when there is only one") },
      preview_stop: { name: z.string().min(1).max(200).describe("Configuration name of the running server") },
      preview_list: {},
      preview_logs: {
        name: z.string().min(1).max(200).describe("Configuration name"),
        lines: z.number().int().min(1).max(500).optional().describe("How many recent lines (default 100)"),
        search: z.string().max(200).optional().describe("Only lines containing this text"),
        errorsOnly: z.boolean().optional().describe("Only stderr and lines that look like errors")
      },
      preview_screenshot: {},
      preview_snapshot: {},
      preview_click: {
        ref: z.string().max(20).optional().describe("Element ref from preview_snapshot, e.g. e12"),
        selector: z.string().max(500).optional().describe("CSS selector, when there is no ref"),
        button: z.enum(["left", "right", "middle"]).optional().describe("Default left"),
        double: z.boolean().optional().describe("Double-click")
      },
      preview_fill: {
        ref: z.string().max(20).optional().describe("Element ref from preview_snapshot"),
        selector: z.string().max(500).optional().describe("CSS selector, when there is no ref"),
        value: z.string().max(1e4).describe("Text to type, option value / label for a select, true / false for a checkbox"),
        submit: z.boolean().optional().describe("Press Enter after typing")
      },
      preview_navigate: { url: z.string().min(1).max(4e3).describe("Absolute URL, a project file relative to the session folder (index.html), a path on the current page's origin (/settings), or back / forward / reload") },
      preview_console: {
        errorsOnly: z.boolean().optional().describe("Only errors and uncaught exceptions"),
        limit: z.number().int().min(1).max(200).optional()
      },
      preview_fetch: {
        url: z.string().min(1).max(4e3).describe("URL on a server this session started with preview_start, e.g. http://localhost:3000/health"),
        method: z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]).optional(),
        headers: z.record(z.string(), z.string()).optional(),
        body: z.string().max(1e6).optional()
      },
      ...PAGE_SHAPES
    };
    READ_ONLY = /* @__PURE__ */ new Set(["preview_list", "preview_logs", "preview_screenshot", "preview_snapshot", "preview_console", ...PAGE_READ_ONLY]), HEADER_ALLOW = ["content-type", "content-length", "location", "cache-control", "set-cookie", "access-control-allow-origin", "www-authenticate", "server", "x-powered-by"], FETCH_BODY_MAX = 2e4;
    NO_SITES = { isApproved: () => !1, approve: () => !1, touch: () => {
    } }, PreviewToolkit = class {
      automation;
      opts;
      gate;
      approvalStore;
      projectFiles = new ProjectFiles();
      cards;
      sdk = null;
      constructor(opts) {
        this.opts = opts, this.automation = new PreviewAutomation(opts.browser ?? NO_BROWSER_HOST), this.gate = opts.browserGate ?? createBrowserToolGate({
          store: NO_SITES,
          isBrowserEnabled: opts.isBrowserEnabled,
          hostOwnedPorts: () => this.hostOwned().map(String)
        }), this.approvalStore = opts.approvalStore ?? createMemoryPreviewApprovalStore(), this.cards = new PageCards({
          automation: this.automation,
          mayRead: async (ctx, page) => (await this.readVerdict(ctx, page.url, page)).verdict === "allow",
          publish: opts.pageOpened,
          log: (line) => this.log(line)
        });
      }
      log(line) {
        try {
          this.opts.log?.(`[preview-tools] ${redactSecrets(line)}`);
        } catch {
        }
      }
      /** BROWSER-07 master switch. */
      browserEnabled() {
        if (!this.opts.isBrowserEnabled) return !0;
        try {
          return this.opts.isBrowserEnabled() !== !1;
        } catch {
          return !1;
        }
      }
      /** Whether this session's engine gets the preview tools (and their allow rules). */
      exposed(spec) {
        if (!this.browserEnabled()) return !1;
        if (this.opts.enabled)
          try {
            if (!this.opts.enabled(spec)) return !1;
          } catch {
            return !1;
          }
        return !0;
      }
      /** The application's own ports (S-44): injected list + the backend port. */
      hostOwned() {
        let list = [];
        try {
          list = this.opts.hostOwnedPorts?.() ?? [];
        } catch {
          list = [];
        }
        let out2 = list.filter((p) => Number.isInteger(p) && p > 0 && p <= 65535);
        return this.opts.hostPort && out2.push(this.opts.hostPort), out2;
      }
      hostOwnedUrl(raw2) {
        try {
          let u2 = new URL(raw2);
          return u2.protocol !== "http:" && u2.protocol !== "https:" ? !1 : isLoopbackHostname(u2.hostname) && this.hostOwned().includes(effectivePortOf(u2));
        } catch {
          return !1;
        }
      }
      mode(ctx) {
        let a = this.opts.approvals;
        if (!a) return "default";
        try {
          return a.permissionMode(hostContext(ctx));
        } catch {
          return "default";
        }
      }
      /**
       * Runner `loadSdk` option: loads the SDK once and keeps it for `mcpServersFor` (which the runner
       * calls synchronously right after loading). Usage: `new LocalClaudeRunner({ loadSdk: () => toolkit.loadSdk(), mcpServers: s => toolkit.mcpServersFor(s) })`.
       */
      async loadSdk() {
        return this.sdk ??= await (this.opts.importSdk ?? (() => import("@anthropic-ai/claude-agent-sdk")))(), this.sdk;
      }
      /**
       * Runner `mcpServers` option: the session's user MCP servers (RunnerSpec.mcpServers, W4-MCP) plus
       * a fresh `fluxgate_preview` server for this engine start (one McpServer per connection).
       */
      mcpServersFor(spec) {
        let base7 = { ...spec.mcpServers ?? {} }, fallback = Object.keys(base7).length > 0 ? base7 : void 0;
        if (!this.exposed(spec)) return fallback;
        if (!this.sdk)
          return this.log("SDK not loaded before mcpServers(); preview tools are not registered for this engine start"), fallback;
        let ctx = sessionContext(spec), autoVerify = readLaunchFile(ctx.root).autoVerify;
        return { ...base7, [PREVIEW_MCP_SERVER_NAME]: this.createServer(this.sdk, ctx, { autoVerify }) };
      }
      /** The in-process MCP server for one session (exported for tests). */
      createServer(sdk, ctx, opts) {
        let handlers = this.handlers(ctx, opts.autoVerify), tools = PREVIEW_TOOL_NAMES.map((name40) => sdk.tool(
          name40,
          describeTool(name40, opts.autoVerify),
          SHAPES[name40],
          async (args, extra) => handlers[name40](args, callMetaOf(extra)),
          { annotations: { readOnlyHint: READ_ONLY.has(name40), destructiveHint: !1, openWorldHint: name40 === "preview_navigate" } }
        ));
        return sdk.createSdkMcpServer({ name: PREVIEW_MCP_SERVER_NAME, version: "1.0.0", tools, alwaysLoad: !0, timeout: this.opts.toolTimeoutMs ?? 6e5 });
      }
      errorResult(err) {
        return err instanceof BrowserUnavailableError ? fail7(`The browser pane is not available here (${err.message}), so this tool cannot run. Nothing was verified.`) : err instanceof AutomationError || err instanceof ProjectFileError ? fail7(err.message) : fail7(`preview tool failed: ${redactSecrets(String(err?.message ?? err)).slice(0, 500)}`);
      }
      // -------------------------------------------------------------------------
      // Site gate (S-13)
      // -------------------------------------------------------------------------
      async evaluate(ctx, req2) {
        try {
          return await this.gate.evaluate({
            accountId: ctx.accountId,
            sessionId: ctx.sessionId,
            toolName: engineToolName(req2.tool),
            input: req2.input,
            url: req2.url,
            permissionMode: this.mode(ctx),
            projectRoots: [ctx.root, ...ctx.authorizedDirs],
            target: req2.target,
            page: req2.page
          });
        } catch (err) {
          return this.log(`site gate failed: ${String(err?.message ?? err)}`), { verdict: "deny", reason: "invalid", site: null, message: "The site check failed, so the preview tools did not act on this page." };
        }
      }
      takeover(ctx, verdict) {
        if (!(verdict.verdict !== "deny" || !verdict.takeover))
          try {
            this.opts.notify?.(hostContext(ctx), takeoverNotification(verdict.takeover, verdict.site));
          } catch (err) {
            this.log(`takeover notice failed: ${String(err?.message ?? err)}`);
          }
      }
      /** allow -> null (run); deny -> error (+ takeover notice); ask -> site card, then null or error. */
      async siteCheck(ctx, call, req2) {
        if (this.hostOwnedUrl(req2.url)) return fail7(HOST_OWNED_MESSAGE);
        let verdict = await this.evaluate(ctx, req2);
        if (verdict.verdict === "allow" && (!req2.always || this.mode(ctx) === "bypassPermissions")) return null;
        if (verdict.verdict === "deny")
          return this.takeover(ctx, verdict), fail7(verdict.message);
        // Asked every time, on a local page too; only a session the user set to bypass goes on without.
        if (req2.always) verdict = { verdict: "ask", reason: "external_write", site: siteLabel(req2.url), url: req2.shownUrl ?? req2.url };
        let approvals2 = this.opts.approvals;
        if (!approvals2)
          return fail7(req2.always ? "This needs the user's approval, which is not available here. Nothing was done." : `${verdict.site} is an external site. The preview tools only act on it after the user approves the site, and approval is not available here. Nothing was done.`);
        let always = verdict.reason === "unapproved_site", scopes = always ? this.gate.siteScopes?.(ctx.accountId, ctx.sessionId, verdict.site) ?? ["once", "always"] : ["once"], prompt = sitePermissionPrompt(verdict, req2.action, scopes), d;
        try {
          d = await approvals2.request(hostContext(ctx), {
            toolName: engineToolName(req2.tool),
            input: { url: verdict.url, action: req2.action, ...req2.step ? { step: req2.step } : {} },
            title: prompt.title,
            description: prompt.description,
            toolUseId: call.toolUseId ?? null,
            site: verdict.site,
            siteReason: verdict.reason,
            siteScopes: scopes,
            allowAlways: always,
            alwaysLabel: `site:${verdict.site}`
          }, call.signal);
        } catch (err) {
          return fail7(`The approval for ${verdict.site} could not be shown (${String(err?.message ?? err).slice(0, 200)}). Nothing was done.`);
        }
        return d.decision === "allow" ? (always && (d.scope === "always" ? this.gate.approveSite(ctx.accountId, verdict.site) : d.scope === "session" ? this.gate.allowSession?.(ctx.accountId, ctx.sessionId, verdict.site) : req2.opens ? req2.opens.site = verdict.site : this.gate.allowPage?.(ctx.accountId, ctx.sessionId, verdict.site, req2.page?.doc)), null) : d.decision === "deny" ? fail7(`The user did not allow Claude to ${req2.action} on ${verdict.site}${d.message ? `: ${d.message}` : ""}. Nothing was done.`) : fail7(`The approval for ${verdict.site} was cancelled. Nothing was done.`);
      }
      /** "Allow once" for opening a site covers the page that was opened, when it is on that site. */
      async opened(ctx, opens) {
        let pc2 = opens.site ? await this.automation.pageContext(ctx.sessionId).catch(() => null) : null;
        pc2 && siteKeyOf2(pc2.url) === opens.site && this.gate.allowPage?.(ctx.accountId, ctx.sessionId, opens.site, pc2.doc);
      }
      /** The user took time to answer: the element on an external page must still be the one the card described. */
      async stillThere(ctx, target, kind, before) {
        if (classifyBrowserTarget(before.page.url).kind !== "external") return null;
        let now5 = await this.automation.probeTarget(ctx.sessionId, target, kind), what = (p) => JSON.stringify([{ ...p.target, near: void 0 }, p.desc, p.frame, p.page.navEpoch]);
        return what(now5) === what(before) ? null : fail7("The element changed after the user was asked, so nothing was done; take a new snapshot and try again.");
      }
      /** A click into an embedded frame: judged by the frame's site (several possible sites: all must pass). */
      async frameSiteCheck(ctx, call, req2, pc2, frame, inFrame = []) {
        let urls = frameCandidates(pc2, frame), shown = [frame.src, frame.href].filter((u2) => /^https?:/.test(u2 ?? ""));
        req2 = { ...req2, page: { ...req2.page, hitFrames: shown.length ? shown : [...urls, ...pc2.frameUrls ?? []] } };
        // What is worked in there; of several frames that could be meant, one that pays or signs up counts.
        let gesture = classifyBrowserAction(engineToolName(req2.tool), req2.input).gesture, within = (f) => ({ ...req2.page, url: f.url }), inside2 = inFrame.find((f) => detectSensitiveAction({ gesture, target: f.target, page: within(f) })) ?? inFrame[0];
        inside2 && (req2 = { ...req2, target: inside2.target, page: within(inside2) });
        if (urls.length === 0)
          return fail7("The click would land inside an embedded frame whose address cannot be read, so it was refused. Open the frame's address with preview_navigate and act there.");
        if (urls.length === 1) return this.siteCheck(ctx, call, { ...req2, url: urls[0] });
        for (let url2 of urls) {
          if (this.hostOwnedUrl(url2)) return fail7(HOST_OWNED_MESSAGE);
          let v10 = await this.evaluate(ctx, { ...req2, url: url2 });
          if (v10.verdict !== "allow") {
            this.takeover(ctx, v10);
            let sites = urls.map((u2) => siteKeyOf2(u2) ?? originKey(u2)).join(", ");
            return fail7(`The click would land inside an embedded frame, and which site it shows cannot be told for certain (${sites}). It was refused; open the frame's address with preview_navigate and act there.`);
          }
        }
        return null;
      }
      /**
       * Describe the click / fill target. A failed probe on a page the tools may not read yet says
       * only that (no element details from an unapproved site leak through the error).
       */
      async probe(ctx, target, kind) {
        let pc2 = await this.automation.pageContext(ctx.sessionId);
        try {
          return await this.automation.probeTarget(ctx.sessionId, target, kind);
        } catch (err) {
          if (err instanceof AutomationError && err.code !== "no_page") {
            let v10 = await this.evaluate(ctx, { tool: "preview_snapshot", input: {}, url: pc2.url, page: signalsOf(pc2), action: "read the page" });
            if (v10.verdict !== "allow") return fail7(`The page is on ${v10.site ?? "a site"} that the preview tools may not act on without approval; nothing was done.`);
          }
          throw err;
        }
      }
      async readVerdict(ctx, url2, page) {
        return this.hostOwnedUrl(url2) ? { verdict: "deny", site: null } : this.evaluate(ctx, { tool: "preview_snapshot", input: {}, url: url2, page: signalsOf(page), action: "read the page" });
      }
      /** Where a navigation landed; another site's title is only shown when the tools may read it. `call`: opened by its address, so the conversation gets a card. */
      async landed(ctx, r, call = null) {
        let page = await this.automation.pageContext(ctx.sessionId), v10 = await this.readVerdict(ctx, r.url, page);
        call && this.cards.opened(ctx, call.toolUseId ?? null, r, page, v10.verdict === "allow");
        return v10.verdict === "allow" ? ok2(`Now at ${r.url} ("${r.title}").`) : ok2(`Now at ${r.url}. The preview tools ${v10.verdict === "ask" ? `will ask the user before reading ${v10.site}` : "cannot read this page"}.`);
      }
      // -------------------------------------------------------------------------
      // Handlers
      // -------------------------------------------------------------------------
      /** Handlers for one session (SDK-independent; tests call them directly). Never throw. */
      handlers(ctx, told = null) {
        // The switch takes effect in the running session: start and list always say how it stands, any other
        // preview tool once after it was changed.
        let raw2 = this.rawHandlers(ctx), out2 = {}, withSetting = (name40, result2) => {
          let now5 = readLaunchFile(ctx.root).autoVerify, always = name40 === "preview_start" || name40 === "preview_list";
          if (!Array.isArray(result2?.content) || !always && (told === null || told === now5)) return result2;
          return told = now5, { ...result2, content: [...result2.content, { type: "text", text: autoVerifyText(now5) }] };
        };
        for (let name40 of PREVIEW_TOOL_NAMES)
          out2[name40] = async (args, call) => {
            if (!this.browserEnabled()) return fail7(denyMessage("disabled", null));
            try {
              await this.cards.finish(ctx.sessionId);
              return withSetting(name40, await raw2[name40](args ?? {}, call ?? {}));
            } catch (err) {
              return this.errorResult(err);
            }
          };
        return out2;
      }
      rawHandlers(ctx) {
        let m = this.opts.manager, a = this.automation, sid4 = ctx.sessionId, readTool = async (tool4, input2, action, call, run3) => {
          let pc2 = await a.pageContext(sid4);
          return await this.siteCheck(ctx, call, { tool: tool4, input: input2, url: pc2.url, page: signalsOf(pc2), action, step: { kind: tool4 === "preview_screenshot" ? "screenshot" : tool4 === "preview_console" ? "console" : "read" } }) ?? run3(expectOf(pc2));
        }, isResult = (v10) => !!v10 && typeof v10 == "object" && "content" in v10 && Array.isArray(v10.content);
        let own = {
          preview_start: async ({ name: name40 }, call) => this.startServer(ctx, name40, call),
          preview_stop: async ({ name: name40 }) => {
            let info2 = await m.stop(sid4, name40);
            return info2 ? ok2(formatServer(info2)) : fail7(`No server "${name40}" in this session. ${m.list(sid4).map((s) => s.name).join(", ") || "No servers have been started."}`);
          },
          preview_list: async () => {
            let servers = m.list(sid4);
            return ok2(`${formatConfig(readLaunchFile(ctx.root))}

Servers in this session:
${servers.length ? servers.map(formatServer).join(`
`) : "none"}`);
          },
          preview_logs: async ({ name: name40, lines, search, errorsOnly }) => {
            let out2 = m.logs(sid4, name40, { tail: lines ?? 100, search, stream: errorsOnly ? "errors" : void 0 });
            if (!out2) return fail7(`No server "${name40}" in this session.`);
            let info2 = m.get(sid4, name40);
            return ok2(`${info2 ? formatServer(info2) : name40}
${out2.lines.length ? out2.lines.map((l2) => `${l2.stream === "stderr" ? "[err] " : l2.stream === "system" ? "[workbench] " : ""}${l2.text}`).join(`
`) : "(no output)"}${out2.dropped ? `
(${out2.dropped} older lines dropped)` : ""}`);
          },
          preview_screenshot: async (_args, call) => {
            let r = await readTool("preview_screenshot", {}, "take a screenshot of the page", call, (e10) => a.screenshot(sid4, { expect: e10 }));
            return isResult(r) ? r : { content: [{ type: "image", data: r.data, mimeType: r.mimeType }, { type: "text", text: `Screenshot of ${r.url} ("${r.title}"), ${r.width}x${r.height}.` }] };
          },
          preview_snapshot: async (_args, call) => {
            let r = await readTool("preview_snapshot", {}, "read the page", call, (e10) => a.snapshot(sid4, { expect: e10 }));
            return isResult(r) ? r : ok2(`Page: ${r.url}
Title: ${r.title}
${r.text || "(empty page)"}${r.truncated ? `
(truncated)` : ""}`);
          },
          preview_console: async ({ errorsOnly, limit }, call) => {
            let r = await readTool("preview_console", { errorsOnly, limit }, "read the console of the page", call, (e10) => a.consoleMessages(sid4, { errorsOnly, limit, expect: e10 }));
            return Array.isArray(r) ? ok2(formatConsole(r)) : r;
          },
          preview_click: async ({ ref, selector, button, double }, call) => {
            let probe = await this.probe(ctx, { ref, selector }, "click");
            if (isResult(probe)) return probe;
            let how = double && (button ?? "left") !== "left" ? null : double ? "double-click" : button === "right" ? "right-click" : button === "middle" ? "middle-click" : "click";
            if (!how) return fail7("A double click uses the left button.");
            let req2 = { tool: "preview_click", input: { ref, selector }, target: probe.target, page: signalsOf(probe.page), action: `${how} ${probe.desc}`, step: { kind: how.replace("-", "_"), target: probe.desc } }, blocked = probe.frame ? await this.frameSiteCheck(ctx, call, req2, probe.page, probe.frame, probe.inFrame) : await this.siteCheck(ctx, call, { ...req2, url: probe.page.url });
            blocked ??= await this.stillThere(ctx, { ref, selector }, "click", probe);
            if (blocked) return blocked;
            let r = await a.click(sid4, { ref, selector }, { button, double, expect: expectOf(probe.page, probe.frame) }), errors = r.newConsole.filter((e10) => e10.level === "error" || e10.level === "exception" || e10.level === "dialog");
            return ok2(`${{ click: "Clicked", "double-click": "Double-clicked", "right-click": "Right-clicked", "middle-click": "Middle-clicked" }[how]} ${r.clicked}. Page: ${r.url}
Console after the click: ${formatConsole(errors.length ? errors : r.newConsole.slice(-10))}`);
          },
          preview_fill: async ({ ref, selector, value, submit }, call) => {
            let probe = await this.probe(ctx, { ref, selector }, "fill");
            if (isResult(probe)) return probe;
            // A checkbox is clicked, not typed into.
            let toggle = probe.target?.tag === "input" && /^(checkbox|radio)$/.test(probe.target.type);
            if (toggle && (probe = await this.probe(ctx, { ref, selector }, "click"), isResult(probe))) return probe;
            let input2 = toggle ? { ref, selector, value, action: "click" } : submit ? { ref, selector, value, submit, action: "press_key", text: "Enter" } : { ref, selector, value }, req2 = {
              tool: "preview_fill",
              input: input2,
              url: probe.page.url,
              target: probe.target,
              page: signalsOf(probe.page),
              action: `type ${JSON.stringify(String(value ?? ""))} into ${probe.desc}${submit ? " and press Enter" : ""}`,
              step: { kind: submit ? "type_enter" : "type", target: probe.desc, text: String(value ?? "") }
            }, blocked = toggle && probe.frame ? await this.frameSiteCheck(ctx, call, req2, probe.page, probe.frame, probe.inFrame) : await this.siteCheck(ctx, call, req2);
            blocked ??= await this.stillThere(ctx, { ref, selector }, toggle ? "click" : "fill", probe);
            if (blocked) return blocked;
            let r = await a.fill(sid4, { ref, selector }, value, { submit, expect: expectOf(probe.page) }), errors = r.newConsole.filter((e10) => e10.level === "error" || e10.level === "exception" || e10.level === "dialog");
            return ok2(`Filled ${r.filled} with ${JSON.stringify(r.value)}${submit ? " and pressed Enter" : ""}.${r.url ? ` Page: ${r.url}` : ""}
Console after: ${formatConsole(errors.length ? errors : r.newConsole.slice(-10))}`);
          },
          preview_navigate: async ({ url: url2 }, call) => {
            let target = url2.trim(), opens = {};
            if (target === "back" || target === "forward" || target === "reload") {
              let pc2 = await a.pageContext(sid4), blocked2 = await this.siteCheck(ctx, call, {
                tool: "preview_navigate",
                input: { url: target, action: target },
                url: pc2.url,
                page: { ...signalsOf(pc2), doc: null },
                opens,
                step: { kind: target },
                action: target === "reload" ? "reload the page" : `go ${target} in the history`
              });
              if (blocked2) return blocked2;
              let moved = await a.navigate(sid4, target, { expect: expectOf(pc2) });
              return await this.opened(ctx, opens), this.landed(ctx, moved);
            }
            let absolute = target, current = target.startsWith("/") ? await a.currentUrl(sid4) : null, file = target.startsWith("/") ? null : projectPathOf(target);
            // "/page.html" on a project page means the project folder.
            current && await this.projectFiles.owns(sid4, current) && (file = projectPathOf(target.replace(/^\/+/, "")));
            if (file) absolute = await this.projectFiles.open(sid4, ctx.root, file);
            else if (target.startsWith("/")) {
              if (!current || !/^https?:/.test(current)) return fail7("A path needs an open page; give an absolute URL.");
              absolute = new URL(target, current).href;
            }
            let u2;
            try {
              u2 = new URL(absolute);
            } catch {
              return fail7(`"${url2}" is not a valid URL.`);
            }
            if (u2.protocol !== "http:" && u2.protocol !== "https:") return fail7(`Only http and https URLs can be opened (${u2.protocol} refused).`);
            if (u2.username || u2.password) return fail7("URLs with a user name or password are refused.");
            if (this.hostOwnedUrl(u2.href)) return fail7(HOST_OWNED_MESSAGE);
            let blocked = await this.siteCheck(ctx, call, { tool: "preview_navigate", input: { url: u2.href }, url: u2.href, opens, step: { kind: "open" }, action: `open ${u2.href}` });
            if (blocked) return blocked;
            let moved = await a.navigate(sid4, u2.href);
            return await this.opened(ctx, opens), this.landed(ctx, moved, call);
          },
          preview_fetch: async ({ url: url2, method, headers, body: body6 }) => {
            let u2;
            try {
              u2 = new URL(url2);
            } catch {
              return fail7(`"${url2}" is not a valid absolute URL.`);
            }
            if (u2.protocol !== "http:" && u2.protocol !== "https:") return fail7("Only http and https are supported.");
            if (u2.username || u2.password) return fail7("URLs with a user name or password are refused.");
            let port3 = effectivePortOf(u2), owned = this.hostOwned(), served = m.servedPorts(sid4).filter((p) => !owned.includes(p));
            if (!isLocalPreviewHost(u2.hostname) || !served.includes(port3) || owned.includes(port3))
              return fail7(`preview_fetch only reaches dev servers this session started with preview_start (${served.length ? served.map((p) => `localhost:${p}`).join(", ") : "none running"}); servers attached by url only are not reachable. Start one with preview_start first.`);
            let started = Date.now(), res;
            try {
              res = await (this.opts.fetchImpl ?? fetch)(u2.href, {
                method: method ?? "GET",
                headers,
                body: method && !["GET", "HEAD"].includes(method) ? body6 : void 0,
                redirect: "manual",
                signal: AbortSignal.timeout(15e3)
              });
            } catch (err) {
              return fail7(`Request to ${u2.href} failed: ${String(err?.message ?? err).slice(0, 300)}. The endpoint was not verified.`);
            }
            let type = res.headers.get("content-type") ?? "", buf = Buffer.from(await res.arrayBuffer()), textual = !type || /json|text|xml|javascript|html|x-www-form-urlencoded/i.test(type), shown2 = textual ? buf.toString("utf8") : `(${buf.length} bytes of ${type})`;
            textual && shown2.length > FETCH_BODY_MAX && (shown2 = `${shown2.slice(0, FETCH_BODY_MAX)}
\u2026 (${shown2.length - FETCH_BODY_MAX} more characters)`);
            let hdrs = HEADER_ALLOW.map((h) => [h, res.headers.get(h)]).filter(([, v10]) => v10 !== null).map(([h, v10]) => `${h}: ${v10}`).join(`
`), result2 = `HTTP ${res.status} ${res.statusText} (${Date.now() - started} ms) for ${method ?? "GET"} ${u2.href}
${hdrs}

${stripAnsi2(shown2)}`;
            return res.status >= 400 ? fail7(result2) : ok2(result2);
          }
        };
        return { ...own, ...pageToolHandlers(this, ctx, { ok: ok2, fail: fail7, signalsOf, expectOf, formatConsole, navigate: own.preview_navigate }) };
      }
      /**
       * preview_start (S-12): resolve what would run, show it on the host card (unless this exact
       * fingerprint was always-allowed for the session folder, or the session is in Bypass), write a
       * proposed launch.json only after approval, then start only that fingerprint.
       */
      async startServer(ctx, name40, call) {
        let m = this.opts.manager, mode = this.mode(ctx);
        if (mode === "plan") return fail7("Plan mode is on: preview_start runs a command, so it is not available until the user leaves plan mode. Nothing was started.");
        let notes = [], state2 = readLaunchFile(ctx.root), proposal = null;
        if (!state2.exists) {
          let detection = detectPreviewServers(ctx.root);
          if (detection.kind !== "project" || detection.configurations.length === 0)
            return fail7(`No .claude/launch.json in the session folder and none was created: ${detection.message}`);
          let configurations = detection.configurations.map((c10) => ({ name: c10.name, runtimeExecutable: c10.runtimeExecutable, runtimeArgs: c10.runtimeArgs, port: c10.port })), text9 = launchFileText(configurations);
          proposal = { configurations, text: text9, message: detection.message }, state2 = parseLaunchText(text9, launchFilePath(ctx.root));
        }
        let planned = await m.plan(ctx, name40, "engine", state2);
        if (!planned.ok) {
          let log2 = m.logs(ctx.sessionId, planned.info.name, { tail: 20 });
          return fail7([formatServer(planned.info), log2 && log2.lines.length ? `recent output:
${log2.lines.map((l2) => l2.text).join(`
`)}` : ""].filter(Boolean).join(`
`));
        }
        let info2, opens = {};
        if (planned.running)
          info2 = planned.running;
        else {
          let plan = planned.plan, approvedExternalUrl;
          if (plan.mode === "attach" && !plan.urlLocal) {
            let blocked = await this.siteCheck(ctx, call, { tool: "preview_start", input: { name: plan.name, url: plan.url, action: "navigate" }, url: plan.url, opens, step: { kind: "open" }, action: `open ${plan.url}` });
            if (blocked) return blocked;
            approvedExternalUrl = plan.url;
          }
          if (mode !== "bypassPermissions" && !this.approvalStore.isApproved(ctx.accountId, ctx.root, plan.fingerprint)) {
            let approvals2 = this.opts.approvals;
            if (!approvals2) return fail7("Starting a dev server runs a command and needs the user's approval, which is not available here. Nothing was started.");
            let card = previewStartCard(plan, { launchJson: proposal?.text ?? null }), d;
            try {
              d = await approvals2.request(hostContext(ctx), {
                toolName: engineToolName("preview_start"),
                input: card.input,
                title: card.title,
                description: card.description,
                toolUseId: call.toolUseId ?? null,
                allowAlways: !0,
                alwaysLabel: `preview_start ${plan.name}@${plan.fingerprint.slice(0, 8)}`
              }, call.signal);
            } catch (err) {
              return fail7(`The approval card could not be shown (${String(err?.message ?? err).slice(0, 200)}). Nothing was started.`);
            }
            if (d.decision === "deny") return fail7(`The user did not allow starting "${plan.name}"${d.message ? `: ${d.message}` : ""}. Nothing was started${proposal ? " and .claude/launch.json was not created" : ""}.`);
            if (d.decision !== "allow") return fail7(`The approval for starting "${plan.name}" was cancelled. Nothing was started.`);
            d.scope === "always" && this.approvalStore.approve({ accountId: ctx.accountId, root: ctx.root, name: plan.name, fingerprint: plan.fingerprint, summary: card.summary });
          }
          if (proposal) {
            try {
              createLaunchFile(ctx.root, proposal.configurations);
            } catch (err) {
              return fail7(`.claude/launch.json could not be created (${String(err?.message ?? err).slice(0, 200)}). Nothing was started; run preview_start again to review the file that exists now.`);
            }
            notes.push(`Created .claude/launch.json: ${proposal.message}.`);
          }
          info2 = await m.start(ctx, name40, "engine", { expectFingerprint: plan.fingerprint, approvedExternalUrl, toolUseId: call.toolUseId ?? null });
        }
        if (info2.status !== "running") {
          let log2 = m.logs(ctx.sessionId, info2.name, { tail: 20 });
          return fail7([...notes, formatServer(info2), log2 && log2.lines.length ? `recent output:
${log2.lines.map((l2) => l2.text).join(`
`)}` : ""].filter(Boolean).join(`
`));
        }
        let browserNote;
        try {
          await this.automation.open(ctx.sessionId, info2.url), await this.opened(ctx, opens), browserNote = `Opened ${info2.url} in the session's browser pane.`;
        } catch (err) {
          browserNote = err instanceof BrowserUnavailableError || err?.name === "BrowserUnavailableError" ? "The browser pane is not available here: the server runs, but screenshots and page tools cannot be used, so nothing is verified visually." : `The server runs, but opening it in the browser pane failed: ${String(err?.message ?? err).slice(0, 300)}`;
        }
        return ok2([...notes, formatServer(info2), browserNote].join(`
`));
      }
    };

export { FETCH_BODY_MAX, HEADER_ALLOW, HOST_OWNED_MESSAGE, NO_SITES, PREVIEW_ALLOW_RULES, PREVIEW_AUTO_ALLOWED, PREVIEW_MCP_SERVER_NAME, PREVIEW_TOOL_NAMES, PreviewToolkit, READ_ONLY, SHAPES, callMetaOf, clip5, describeTool, engineToolName, expectOf, fail7, formatConfig, formatConsole, formatServer, frameCandidates, hostContext, ok2, sessionContext, signalsOf, withPreviewAllowRules };
