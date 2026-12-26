// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";
import { evaluateLocalDeepLink } from "./deeplink-local";
import { DEEPLINK_CONFIRM_LOCAL_CHANNEL, DEEPLINK_CONSUME_CHANNEL, DEEPLINK_PEEK_CHANNEL, DEEPLINK_PUSH_CHANNEL } from "./preload-deeplink";

var WORKBENCH_DEEPLINK_SCHEME = "fluxgate";
var WORKBENCH_DEEPLINK_HOST = "code";
var WORKBENCH_DEEPLINK_PATH = "/new";
var ALLOWED_DEEPLINK_PARAMS = /* @__PURE__ */ new Set(["ssh_host", "ssh_port", "ssh_folder", "q"]);
var SENSITIVE_DEEPLINK_PARAM_RE = /^(?:pass(?:word|phrase)?|pwd|secret|token|auth|api[_-]?key|key|ssh[_-]?key|identity[_-]?file|sshidentityfile|private[_-]?key|cert(?:ificate)?|otp|code|cmd|command|exec|proxy[_-]?command|proxycommand|script|hook)$/i;
var PRIVATE_KEY_MARKER_RE = /-----BEGIN [A-Z0-9 ]*PRIVATE[ ]KEY-----/i;
var CONTROL_NO_WHITESPACE_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
var CONTROL_ANY_RE = /[\u0000-\u001f\u007f]/;
var DEEPLINK_USER_RE = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/;
var DEEPLINK_HOST_RE = /^[A-Za-z0-9._:][A-Za-z0-9._:-]{0,252}$/;
var DEEPLINK_IPV6_RE = /^\[[0-9A-Fa-f:.]+\]$/;
function splitDeepLinkSshHost(value) {
  const at = value.lastIndexOf("@");
  if (at <= 0) return { user: null, host: value };
  return { user: value.slice(0, at), host: value.slice(at + 1) };
}
function validateDeepLinkSshHost(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, code: "host_missing" };
  if (trimmed.startsWith("-")) return { ok: false, code: "host_leading_dash" };
  if (CONTROL_ANY_RE.test(trimmed) || /[\s"'`$;&|<>\\/?#]/.test(trimmed)) {
    return { ok: false, code: "host_invalid" };
  }
  const { user, host } = splitDeepLinkSshHost(trimmed);
  if (user !== null) {
    if (user.startsWith("-")) return { ok: false, code: "host_leading_dash" };
    if (!DEEPLINK_USER_RE.test(user)) return { ok: false, code: "host_invalid" };
  }
  if (!host) return { ok: false, code: "host_invalid" };
  if (host.startsWith("-")) return { ok: false, code: "host_leading_dash" };
  if (!(DEEPLINK_HOST_RE.test(host) || DEEPLINK_IPV6_RE.test(host))) {
    return { ok: false, code: "host_invalid" };
  }
  return { ok: true, sshHost: trimmed, user, host };
}
function validateDeepLinkFolder(raw) {
  const v = raw.trim();
  if (!v || CONTROL_ANY_RE.test(v)) return false;
  return v === "~" || v.startsWith("~/") || v.startsWith("/");
}
function parseSshDeepLink(rawUrl) {
  const fail = (errorCode, message, errorParam = null) => ({
    ok: false,
    rawUrl: typeof rawUrl === "string" ? rawUrl.slice(0, 500) : "",
    errorCode,
    errorParam,
    message,
    promptDraft: null
  });
  if (typeof rawUrl !== "string" || !rawUrl.trim() || rawUrl.length > 16384) {
    return fail("not_a_url", "Deep link must be a valid URL string");
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return fail("not_a_url", "Deep link is not a valid URL");
  }
  const scheme = parsed.protocol.replace(/:$/, "").toLowerCase();
  if (scheme !== WORKBENCH_DEEPLINK_SCHEME) {
    return fail("wrong_scheme", `Expected scheme "${WORKBENCH_DEEPLINK_SCHEME}://", got "${scheme}://"`);
  }
  if (parsed.username || parsed.password) {
    return fail("url_has_credentials", "Deep link must not contain embedded URL credentials");
  }
  const hostPart = parsed.hostname.toLowerCase();
  const normPath2 = parsed.pathname.replace(/\/+$/, "") || "/";
  const isCodeNew = hostPart === WORKBENCH_DEEPLINK_HOST && normPath2 === WORKBENCH_DEEPLINK_PATH || hostPart === "" && normPath2 === `/${WORKBENCH_DEEPLINK_HOST}${WORKBENCH_DEEPLINK_PATH}`;
  if (!isCodeNew) {
    return fail("wrong_target", "Deep link target must be fluxgate://code/new");
  }
  const seenKeys = /* @__PURE__ */ new Set();
  for (const [key, value] of parsed.searchParams.entries()) {
    if (SENSITIVE_DEEPLINK_PARAM_RE.test(key)) {
      return fail("sensitive_parameter", `Deep link cannot carry sensitive parameter "${key}"`, key);
    }
    if (!ALLOWED_DEEPLINK_PARAMS.has(key)) {
      return fail("unknown_parameter", `Deep link parameter "${key}" is not allowed`, key);
    }
    if (seenKeys.has(key)) {
      return fail("duplicate_parameter", `Deep link parameter "${key}" cannot be specified more than once`, key);
    }
    seenKeys.add(key);
    if (PRIVATE_KEY_MARKER_RE.test(value)) {
      return fail("sensitive_content", `Deep link parameter "${key}" contains a private key block`, key);
    }
  }
  const rawHost = parsed.searchParams.get("ssh_host");
  if (rawHost === null) {
    return fail("host_missing", "Deep link must include ssh_host", "ssh_host");
  }
  const hostCheck = validateDeepLinkSshHost(rawHost);
  if (!hostCheck.ok) {
    return fail(
      hostCheck.code,
      hostCheck.code === "host_leading_dash" ? 'ssh_host cannot start with "-"' : "ssh_host contains invalid characters",
      "ssh_host"
    );
  }
  let sshPort = null;
  const rawPort = parsed.searchParams.get("ssh_port");
  if (rawPort !== null) {
    const trimmedPort = rawPort.trim();
    if (!/^\d{1,5}$/.test(trimmedPort)) {
      return fail("port_invalid", "ssh_port must be a number between 1 and 65535", "ssh_port");
    }
    const n = Number(trimmedPort);
    if (n < 1 || n > 65535) {
      return fail("port_invalid", "ssh_port must be between 1 and 65535", "ssh_port");
    }
    sshPort = n;
  }
  let sshFolder = null;
  const rawFolder = parsed.searchParams.get("ssh_folder");
  if (rawFolder !== null) {
    const trimmedFolder = rawFolder.trim();
    if (!validateDeepLinkFolder(trimmedFolder)) {
      return fail("folder_invalid", 'ssh_folder must start with "/", "~/", or be "~"', "ssh_folder");
    }
    sshFolder = trimmedFolder;
  }
  let promptDraft = null;
  const rawQ = parsed.searchParams.get("q");
  if (rawQ !== null) {
    if (CONTROL_NO_WHITESPACE_RE.test(rawQ)) {
      return fail("prompt_invalid", "q contains invalid control characters", "q");
    }
    promptDraft = rawQ;
  }
  return {
    ok: true,
    rawUrl: rawUrl.trim(),
    sshHost: hostCheck.sshHost,
    user: hostCheck.user,
    host: hostCheck.host,
    sshPort,
    sshFolder,
    promptDraft,
    plainTextOnly: true,
    autoSend: false
  };
}
function matchDeepLinkConnection(link, connections) {
  const linkPort = link.sshPort ?? 22;
  const linkHostLower = link.host.toLowerCase();
  for (const conn of connections) {
    const split = splitDeepLinkSshHost(conn.sshHost.trim());
    const connUser = split.user;
    const connHostLower = split.host.toLowerCase();
    const connPort = conn.port ?? 22;
    if (connUser === link.user && connHostLower === linkHostLower && connPort === linkPort) {
      return conn;
    }
  }
  return null;
}
function evaluateSshDeepLink(rawUrl, gate) {
  const parsed = parseSshDeepLink(rawUrl);
  if (!parsed.ok) {
    return {
      status: "blocked",
      blockedReason: "invalid_link",
      errorCode: parsed.errorCode,
      errorParam: parsed.errorParam,
      message: parsed.message,
      promptDraft: null
    };
  }
  if (!gate.signedIn) {
    return {
      status: "blocked",
      blockedReason: "signed_out",
      errorCode: null,
      errorParam: null,
      message: "You are signed out. Sign in first, then open the SSH link again.",
      promptDraft: null
    };
  }
  if (gate.sshDisabled) {
    return {
      status: "blocked",
      blockedReason: "ssh_disabled",
      errorCode: null,
      errorParam: null,
      message: "SSH sessions are turned off by your organization\u2019s managed settings.",
      promptDraft: null
    };
  }
  if (gate.dialogOpen) {
    return {
      status: "blocked",
      blockedReason: "dialog_open",
      errorCode: null,
      errorParam: null,
      message: "Another dialog is open. Close it first, then open the SSH link again.",
      promptDraft: null
    };
  }
  const matched = matchDeepLinkConnection(parsed, gate.connections ?? []);
  if (matched) {
    return {
      status: "confirm_existing",
      connection: matched,
      sshHost: parsed.sshHost,
      sshPort: parsed.sshPort,
      sshFolder: parsed.sshFolder,
      promptDraft: parsed.promptDraft,
      plainTextOnly: true,
      autoSend: false,
      saved: false,
      selected: false
    };
  }
  return {
    status: "confirm_new",
    proposed: {
      sshHost: parsed.sshHost,
      sshPort: parsed.sshPort,
      sshFolder: parsed.sshFolder
    },
    promptDraft: parsed.promptDraft,
    plainTextOnly: true,
    autoSend: false,
    saved: false,
    selected: false
  };
}
function extractDeepLinkFromArgv(argv) {
  if (!Array.isArray(argv)) return null;
  const prefix = `${WORKBENCH_DEEPLINK_SCHEME}://`;
  const sep3 = argv.indexOf("--");
  if (sep3 < 0) return null;
  const rest = argv.slice(sep3 + 1);
  if (rest.length !== 1) return null;
  const arg = rest[0];
  if (typeof arg !== "string") return null;
  const trimmed = arg.trim();
  return trimmed.toLowerCase().startsWith(prefix) ? trimmed : null;
}
function deepLinkProtocolClientArgs(opts) {
  if (opts.defaultApp) {
    if (!opts.appScript) throw new Error("dev protocol registration needs the app script path");
    return [opts.appScript, "--"];
  }
  return ["--"];
}
function createDeepLinkProtocolRegistrar(deps) {
  return (scheme) => deps.setAsDefaultProtocolClient(
    scheme,
    deps.execPath,
    deepLinkProtocolClientArgs({ defaultApp: deps.defaultApp, appScript: deps.appScript })
  );
}
function unavailableEvaluation() {
  return {
    status: "blocked",
    blockedReason: "unavailable",
    errorCode: null,
    errorParam: null,
    message: "The workbench cannot check whether SSH links are allowed right now. Open the link again later.",
    promptDraft: null
  };
}
function isGateInput(v) {
  if (!v || typeof v !== "object") return false;
  const g = v;
  return typeof g.signedIn === "boolean" && typeof g.dialogOpen === "boolean" && typeof g.sshDisabled === "boolean" && (g.connections === void 0 || Array.isArray(g.connections));
}
function registerDeepLinks(ctx) {
  let disposed = false;
  let pending = null;
  // The local link the renderer shows now; only this one can be confirmed, once.
  let localLink = null;
  const registrar = ctx.registerProtocolClient ?? (() => false);
  const protocolRegistered = Boolean(registrar(WORKBENCH_DEEPLINK_SCHEME));
  async function evaluateUrl(rawUrl) {
    let gate = null;
    if (ctx.getGate) {
      try {
        const g = await ctx.getGate();
        gate = isGateInput(g) ? g : null;
      } catch {
        gate = null;
      }
    }
    const evaluation = evaluateLocalDeepLink(rawUrl, gate) ?? (gate ? evaluateSshDeepLink(rawUrl, gate) : unavailableEvaluation());
    pending = evaluation;
    if (evaluation.status === "confirm_local") localLink = { id: evaluation.linkId, folder: evaluation.folder };
    ctx.onDeepLink?.(evaluation, rawUrl);
    try {
      const win = ctx.getWindow();
      if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) {
        win.webContents.send(DEEPLINK_PUSH_CHANNEL, evaluation);
      }
    } catch {
    }
    return evaluation;
  }
  ctx.ipcMain.handle(DEEPLINK_PEEK_CHANNEL, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length > 0) return { ok: false, error: "INVALID_ARGUMENT" };
    return { ok: true, data: pending };
  });
  ctx.ipcMain.handle(DEEPLINK_CONSUME_CHANNEL, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length > 0) return { ok: false, error: "INVALID_ARGUMENT" };
    const item = pending;
    pending = null;
    return { ok: true, data: item };
  });
  ctx.ipcMain.handle(DEEPLINK_CONFIRM_LOCAL_CHANNEL, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    const link = localLink;
    if (args.length !== 1 || !link || args[0] !== link.id) return { ok: false, error: "LINK_EXPIRED" };
    localLink = null;
    if (link.folder === null) return { ok: true, folderHandle: null, displayPath: null };
    if (!ctx.issueFolder) return { ok: false, error: "FOLDER_UNAVAILABLE" };
    try {
      return await ctx.issueFolder(link.folder);
    } catch {
      return { ok: false, error: "FOLDER_UNAVAILABLE" };
    }
  });
  return {
    protocolRegistered,
    async handleUrl(rawUrl) {
      if (disposed) throw new Error("Deep link controller is disposed");
      return evaluateUrl(rawUrl);
    },
    async handleArgv(argv) {
      if (disposed) return null;
      const url = extractDeepLinkFromArgv(argv);
      if (!url) return null;
      return evaluateUrl(url);
    },
    peekPending() {
      return pending;
    },
    dispose() {
      disposed = true;
      pending = null;
      ctx.ipcMain.removeHandler(DEEPLINK_PEEK_CHANNEL);
      ctx.ipcMain.removeHandler(DEEPLINK_CONSUME_CHANNEL);
      ctx.ipcMain.removeHandler(DEEPLINK_CONFIRM_LOCAL_CHANNEL);
    }
  };
}

export { ALLOWED_DEEPLINK_PARAMS, CONTROL_ANY_RE, CONTROL_NO_WHITESPACE_RE, DEEPLINK_HOST_RE, DEEPLINK_IPV6_RE, DEEPLINK_USER_RE, PRIVATE_KEY_MARKER_RE, SENSITIVE_DEEPLINK_PARAM_RE, WORKBENCH_DEEPLINK_HOST, WORKBENCH_DEEPLINK_PATH, WORKBENCH_DEEPLINK_SCHEME, createDeepLinkProtocolRegistrar, deepLinkProtocolClientArgs, evaluateSshDeepLink, extractDeepLinkFromArgv, isGateInput, matchDeepLinkConnection, parseSshDeepLink, registerDeepLinks, splitDeepLinkSshHost, unavailableEvaluation, validateDeepLinkFolder, validateDeepLinkSshHost };
