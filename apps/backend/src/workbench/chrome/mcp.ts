// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkNavigationUrl, siteKeyOf } from "./policy";
import { newUuid } from "../contracts/common";
import { sessionId } from "../orchestrator/mcp";

async function callBrowserTool(opts, name40, rawArgs) {
  let args = rawArgs && typeof rawArgs == "object" && !Array.isArray(rawArgs) ? rawArgs : {};
  if (!MCP_TOOL_NAMES.includes(name40)) return errorResult("invalid_args", `unknown tool ${name40.slice(0, 40)}`);
  let tool4 = name40, policyAllows = (url2, action2) => {
    try {
      return opts.siteGate?.allows?.(opts.context.accountId, url2, action2) ?? !0;
    } catch {
      return !1;
    }
  }, commandId = (opts.newCommandId ?? newUuid)(), timeoutMs = opts.timeouts?.[tool4] ?? DEFAULT_TIMEOUTS[tool4];
  if (tool4 === "list_tabs") {
    let r2 = await opts.bridge.execute({ commandId, action: "list_tabs", handle: null, timeoutMs });
    if (!r2.ok) return errorResult(r2.code, r2.message);
    let tabs = (r2.data?.tabs ?? []).filter((t2) => policyAllows(t2.url, "read")).map((t2) => ({ tab: t2.handle, browser: t2.browser, title: t2.title, url: t2.url, ...t2.suspended ? { suspended: !0 } : {} })), note = tabs.length === 0 ? 'No tab is handed over. Ask the user to open the Fluxgate extension on the tab they want to share and choose "Hand over to workbench".' : tabs.some((t2) => "suspended" in t2) ? "Suspended tabs left the site they were handed over for; ask the user to hand them over again in the Fluxgate extension before using them." : void 0;
    return jsonResult({ tabs, ...note ? { note } : {} });
  }
  let handle = typeof args.tab == "string" ? args.tab.trim() : "";
  if (!handle) return errorResult("invalid_args", "tab is required (see list_tabs)");
  let forward = {}, approvalUrl = null;
  switch (tool4) {
    case "read_page": {
      let maxChars = args.maxChars === void 0 ? 12e3 : Number(args.maxChars);
      if (!Number.isInteger(maxChars) || maxChars < 1e3 || maxChars > 6e4) return errorResult("invalid_args", "maxChars must be an integer 1000-60000");
      forward.maxChars = maxChars;
      break;
    }
    case "navigate": {
      let hasUrl = typeof args.url == "string" && args.url.trim() !== "", dir = args.direction;
      if (hasUrl === (dir !== void 0)) return errorResult("invalid_args", "give exactly one of url or direction");
      if (hasUrl) {
        let v10 = checkNavigationUrl(args.url, opts.bridge.navigationPolicy?.() ?? {});
        if (!v10.ok) {
          let why = v10.reason === "private_network" || v10.reason === "host_owned" ? "loopback, private-network and intranet addresses cannot be opened in the user's browser (only dev servers the workbench runs)" : "only http(s) URLs without user name / password are allowed";
          return errorResult("url_blocked", `URL refused (${v10.reason}); ${why}`);
        }
        forward.url = v10.url, approvalUrl = v10.url;
      } else {
        if (dir !== "back" && dir !== "forward" && dir !== "reload") return errorResult("invalid_args", "direction must be back, forward or reload");
        forward.direction = dir;
      }
      break;
    }
    case "click":
    case "fill": {
      let ref = typeof args.ref == "string" ? args.ref.trim() : "", selector = typeof args.selector == "string" ? args.selector.trim() : "";
      if (!ref && !selector) return errorResult("invalid_args", "give ref (from read_page) or selector");
      if (ref && !/^e\d{1,5}$/.test(ref)) return errorResult("invalid_args", "ref looks like e12");
      if (selector.length > 500) return errorResult("invalid_args", "selector too long");
      if (ref ? forward.ref = ref : forward.selector = selector, tool4 === "fill") {
        if (typeof args.value != "string") return errorResult("invalid_args", "value must be a string");
        if (args.value.length > 2e4) return errorResult("invalid_args", "value too long");
        forward.value = args.value;
      }
      break;
    }
  }
  let tabUrl = () => {
    if (!opts.bridge.tabState) return opts.bridge.tabs().find((t2) => t2.handle === handle && !t2.suspended)?.url;
    let current = opts.bridge.tabState(handle);
    return current.ok && !current.suspended ? current.url : void 0;
  }, original = tabUrl(), action = tool4 === "read_page" ? "read" : tool4 === "navigate" ? "navigate" : "write", allowed = () => original && tabUrl() === original && policyAllows(original, action) && (!approvalUrl || policyAllows(approvalUrl, action));
  if (opts.siteGate?.allows && !allowed()) return errorResult("site_denied", "this page or action is unavailable under the current browser policy");
  if (tool4 === "navigate" || tool4 === "click" || tool4 === "fill") {
    let refused = await approveWrite(opts, tool4, handle, approvalUrl, forward);
    if (refused) return refused;
    if (opts.siteGate?.allows && !allowed()) return errorResult("site_denied", "the tab or its policy changed while awaiting approval");
  }
  let r = await opts.bridge.execute({ commandId, action: tool4, handle, args: forward, timeoutMs });
  if (!r.ok) {
    let unconfirmed = r.delivered && (tool4 === "navigate" || tool4 === "click" || tool4 === "fill") && (r.code === "extension_disconnected" || r.code === "timeout");
    return errorResult(r.code, unconfirmed ? `${r.message}. The browser received the action but never confirmed it; check the page with read_page before trying again.` : r.message);
  }
  return jsonResult(r.data);
}
async function approveWrite(opts, action, handle, targetUrl, forward) {
  let gate = opts.siteGate;
  if (!gate) return errorResult("site_denied", "browser write actions need the workbench approval card, which is not available");
  let state2 = opts.bridge.tabState ? opts.bridge.tabState(handle) : (() => {
    let t2 = opts.bridge.tabs().find((x2) => x2.handle === handle);
    return t2 ? { ok: !0, url: t2.url, suspended: !!t2.suspended } : { ok: !1, code: "tab_not_granted", message: "this tab was not handed over to the workbench" };
  })();
  if (!state2.ok) return errorResult(state2.code, state2.message);
  if (state2.suspended) return errorResult("origin_changed", "this tab left the site it was handed over for; ask the user to hand it over again in the Fluxgate extension");
  let url2 = targetUrl ?? state2.url, site = siteKeyOf(url2);
  if (!site) return errorResult("site_denied", "the page has no site to approve");
  let { accountId, sessionId: sessionId2 } = opts.context;
  try {
    if (gate.isAlwaysAllowed(accountId, site)) return null;
  } catch {
  }
  // "For this session" covers opening pages; every click and entry keeps its own question.
  let sites = action === "navigate" ? gate.sessionSites : null;
  if (sites?.allows(accountId, sessionId2, site)) return null;
  let decision;
  try {
    decision = await gate.ask({ accountId, sessionId: sessionId2, action, site, url: url2, tab: handle, summary: writeSummary(action, forward), ...sites ? { scopes: sites.scopes(accountId, sessionId2, site) } : {} });
  } catch (err) {
    return opts.log?.(`browser tools: approval card failed (${String(err?.message ?? err).slice(0, 120)})`), errorResult("site_denied", "the approval card could not be shown; the action was not done");
  }
  if (decision === "always") {
    try {
      gate.approveSite(accountId, site);
    } catch {
    }
    return null;
  }
  if (sites && (decision === "once" || decision === "session")) return sites.answered(accountId, sessionId2, site, decision), null;
  return decision === "once" ? null : errorResult("site_denied", `the user did not allow ${action} on ${site}`);
}
function writeSummary(action, forward) {
  let target = typeof forward.ref == "string" ? forward.ref : typeof forward.selector == "string" ? forward.selector.slice(0, 120) : "";
  return action === "navigate" ? typeof forward.url == "string" ? `open ${forward.url.slice(0, 300)}` : `go ${String(forward.direction)}` : action === "click" ? `click ${target}` : `fill ${target} (${typeof forward.value == "string" ? forward.value.length : 0} characters)`;
}
function jsonResult(data) {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 1) }] };
}
function errorResult(code, message) {
  return { content: [{ type: "text", text: `Error [${code}]: ${message}` }], isError: !0 };
}
function createBrowserMcpServer(opts) {
  return { type: "sdk", name: MCP_SERVER_NAME, instance: new BrowserMcpServer(opts), timeout: 6e4 };
}
function browserExtensionMcpServers(deps, spec) {
  return deps.siteGate ? deps.enabled && !deps.enabled() ? {} : deps.bridge.hasPairedClients() ? {
    [MCP_SERVER_NAME]: createBrowserMcpServer({
      bridge: deps.bridge,
      context: { accountId: spec.accountId, sessionId: spec.sessionId },
      siteGate: deps.siteGate,
      ...deps.log ? { log: deps.log } : {}
    })
  } : {} : {};
}
let MCP_SERVER_NAME, MCP_TOOL_NAMES, ENGINE_TOOL_NAMES, TAB_PROP, TARGET_PROPS, TOOL_DEFS, DEFAULT_TIMEOUTS, BrowserMcpServer;


    MCP_SERVER_NAME = "fluxgate-browser", MCP_TOOL_NAMES = ["list_tabs", "read_page", "navigate", "click", "fill"], ENGINE_TOOL_NAMES = MCP_TOOL_NAMES.map((t2) => `mcp__${MCP_SERVER_NAME}__${t2}`), TAB_PROP = { type: "string", description: 'Tab id from list_tabs, e.g. "edge:123".', pattern: "^[a-z]{2,16}[0-9]{0,3}:[0-9]{1,10}$" }, TARGET_PROPS = {
      ref: { type: "string", description: 'Element ref from the latest read_page (e.g. "e12"). Preferred.', pattern: "^e[0-9]{1,5}$" },
      selector: { type: "string", description: "CSS selector, used when no ref is given.", maxLength: 500 }
    }, TOOL_DEFS = [
      {
        name: "list_tabs",
        description: 'List the browser tabs the user handed over to the Fluxgate workbench through the Fluxgate browser extension (Chrome / Edge). Only these tabs can be read or operated; other tabs, other extensions, passwords and cookies are never accessible. If the list is empty, ask the user to open the Fluxgate extension on the tab and choose "Hand over to workbench".',
        inputSchema: { type: "object", properties: {}, additionalProperties: !1 },
        annotations: { title: "List handed-over tabs", readOnlyHint: !0, openWorldHint: !1 }
      },
      {
        name: "read_page",
        description: "Read a handed-over tab: URL, title, visible text and the interactive elements, each with a ref (e1, e2, ...) to use with click / fill. Refs stay valid until the page changes. Password, card and one-time-code fields are never read.",
        inputSchema: {
          type: "object",
          properties: { tab: TAB_PROP, maxChars: { type: "integer", minimum: 1e3, maximum: 6e4, description: "Text budget (default 12000)." } },
          required: ["tab"],
          additionalProperties: !1
        },
        annotations: { title: "Read page", readOnlyHint: !0, openWorldHint: !0 }
      },
      {
        name: "navigate",
        description: "Open an http(s) URL in a handed-over tab, or go back / forward / reload it. Waits until the page has loaded. javascript:, file:, browser-internal and extension pages are refused, and so are loopback, private-network and intranet addresses (except dev servers the workbench runs). The user approves each navigate / click / fill unless they always allow the site. If the page leaves the site it was handed over for on its own, the tab is suspended until the user hands it over again.",
        inputSchema: {
          type: "object",
          properties: {
            tab: TAB_PROP,
            url: { type: "string", description: "Absolute http(s) URL.", maxLength: 4096 },
            direction: { type: "string", enum: ["back", "forward", "reload"] }
          },
          required: ["tab"],
          additionalProperties: !1
        },
        annotations: { title: "Navigate tab", readOnlyHint: !1, destructiveHint: !1, openWorldHint: !0 }
      },
      {
        name: "click",
        description: "Click an element in a handed-over tab, by ref from read_page (preferred) or CSS selector. Purchases, payments, sign-ups and captchas are left to the user: such clicks are refused and the page asks the user to do it.",
        inputSchema: { type: "object", properties: { tab: TAB_PROP, ...TARGET_PROPS }, required: ["tab"], additionalProperties: !1 },
        annotations: { title: "Click", readOnlyHint: !1, destructiveHint: !0, openWorldHint: !0 }
      },
      {
        name: "fill",
        description: "Set the value of a text input, textarea, select or contenteditable element in a handed-over tab (fires input / change events). Never fills password, card or one-time-code fields. Does not submit; click the submit button afterwards if needed.",
        inputSchema: {
          type: "object",
          properties: { tab: TAB_PROP, ...TARGET_PROPS, value: { type: "string", maxLength: 2e4 } },
          required: ["tab", "value"],
          additionalProperties: !1
        },
        annotations: { title: "Fill field", readOnlyHint: !1, destructiveHint: !0, openWorldHint: !0 }
      }
    ], DEFAULT_TIMEOUTS = { list_tabs: 1e4, read_page: 2e4, navigate: 45e3, click: 25e3, fill: 15e3 };
    BrowserMcpServer = class {
      constructor(opts) {
        this.opts = opts;
      }
      opts;
      transport = null;
      async connect(transport) {
        this.transport = transport, transport.onmessage = (msg) => {
          this.handle(msg);
        }, transport.onclose = () => {
          this.transport === transport && (this.transport = null);
        }, await transport.start();
      }
      async close() {
        let t2 = this.transport;
        this.transport = null, await t2?.close();
      }
      async handle(raw2) {
        if (!raw2 || typeof raw2 != "object") return;
        let msg = raw2;
        if (msg.jsonrpc !== "2.0" || typeof msg.method != "string") return;
        let isRequest = msg.id !== void 0 && msg.id !== null, reply = (result2) => isRequest ? this.send({ jsonrpc: "2.0", id: msg.id, result: result2 }) : void 0, replyError = (code, message) => isRequest ? this.send({ jsonrpc: "2.0", id: msg.id, error: { code, message } }) : void 0;
        switch (msg.method) {
          case "initialize": {
            let requested = typeof msg.params?.protocolVersion == "string" ? msg.params.protocolVersion : "2025-06-18";
            await reply({ protocolVersion: requested, capabilities: { tools: { listChanged: !1 } }, serverInfo: { name: MCP_SERVER_NAME, version: "1.0.0" } });
            return;
          }
          case "ping":
            await reply({});
            return;
          case "tools/list":
            await reply({
              tools: TOOL_DEFS.map((t2) => ({ name: t2.name, description: t2.description, inputSchema: t2.inputSchema, annotations: t2.annotations, _meta: { "anthropic/alwaysLoad": !0 } }))
            });
            return;
          case "tools/call": {
            let name40 = typeof msg.params?.name == "string" ? msg.params.name : "";
            if (!MCP_TOOL_NAMES.includes(name40)) {
              await replyError(-32602, `Tool ${name40.slice(0, 40)} not found`);
              return;
            }
            let result2;
            try {
              result2 = await callBrowserTool(this.opts, name40, msg.params?.arguments);
            } catch (err) {
              this.opts.log?.(`browser tools: ${name40} failed (${String(err?.message ?? err).slice(0, 160)})`), result2 = errorResult("internal", "browser tool failed");
            }
            await reply(result2);
            return;
          }
          default:
            if (msg.method.startsWith("notifications/")) return;
            await replyError(-32601, `Method ${msg.method.slice(0, 60)} not found`);
        }
      }
      async send(message) {
        try {
          await this.transport?.send(message);
        } catch {
        }
      }
    };

export { BrowserMcpServer, DEFAULT_TIMEOUTS, ENGINE_TOOL_NAMES, MCP_SERVER_NAME, MCP_TOOL_NAMES, TAB_PROP, TARGET_PROPS, TOOL_DEFS, approveWrite, browserExtensionMcpServers, callBrowserTool, createBrowserMcpServer, errorResult, jsonResult, writeSummary };
