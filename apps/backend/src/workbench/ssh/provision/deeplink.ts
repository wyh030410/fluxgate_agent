// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import { validateRemoteFolder } from "../connection-form";

function splitDeepLinkSshHost(value) {
  let at2 = value.lastIndexOf("@");
  return at2 <= 0 ? { user: null, host: value } : { user: value.slice(0, at2), host: value.slice(at2 + 1) };
}
function validateDeepLinkSshHost(raw2) {
  let trimmed = raw2.trim();
  if (!trimmed) return { ok: !1, code: "host_missing" };
  if (trimmed.startsWith("-")) return { ok: !1, code: "host_leading_dash" };
  if (CONTROL_ANY_RE.test(trimmed) || /[\s"'`$;&|<>\\/?#]/.test(trimmed))
    return { ok: !1, code: "host_invalid" };
  let { user, host } = splitDeepLinkSshHost(trimmed);
  if (user !== null) {
    if (user.startsWith("-")) return { ok: !1, code: "host_leading_dash" };
    if (!DEEPLINK_USER_RE.test(user)) return { ok: !1, code: "host_invalid" };
  }
  return host ? host.startsWith("-") ? { ok: !1, code: "host_leading_dash" } : DEEPLINK_HOST_RE.test(host) || DEEPLINK_IPV6_RE.test(host) ? { ok: !0, sshHost: trimmed, user, host } : { ok: !1, code: "host_invalid" } : { ok: !1, code: "host_invalid" };
}
function parseSshDeepLink(rawUrl) {
  let fail12 = (errorCode, message, errorParam = null) => ({
    ok: !1,
    rawUrl: typeof rawUrl == "string" ? rawUrl.slice(0, 500) : "",
    errorCode,
    errorParam,
    message,
    promptDraft: null
  });
  if (typeof rawUrl != "string" || !rawUrl.trim() || rawUrl.length > 16384)
    return fail12("not_a_url", "Deep link must be a valid URL string");
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return fail12("not_a_url", "Deep link is not a valid URL");
  }
  let scheme = parsed.protocol.replace(/:$/, "").toLowerCase();
  if (scheme !== WORKBENCH_DEEPLINK_SCHEME)
    return fail12("wrong_scheme", `Expected scheme "${WORKBENCH_DEEPLINK_SCHEME}://", got "${scheme}://"`);
  if (parsed.username || parsed.password)
    return fail12("url_has_credentials", "Deep link must not contain embedded URL credentials");
  let hostPart = parsed.hostname.toLowerCase(), normPath = parsed.pathname.replace(/\/+$/, "") || "/";
  if (!(hostPart === WORKBENCH_DEEPLINK_HOST && normPath === WORKBENCH_DEEPLINK_PATH || hostPart === "" && normPath === `/${WORKBENCH_DEEPLINK_HOST}${WORKBENCH_DEEPLINK_PATH}`))
    return fail12("wrong_target", "Deep link target must be fluxgate://code/new");
  let seenKeys = /* @__PURE__ */ new Set();
  for (let [key, value] of parsed.searchParams.entries()) {
    if (SENSITIVE_DEEPLINK_PARAM_RE.test(key))
      return fail12("sensitive_parameter", `Deep link cannot carry sensitive parameter "${key}"`, key);
    if (!ALLOWED_DEEPLINK_PARAMS.has(key))
      return fail12("unknown_parameter", `Deep link parameter "${key}" is not allowed`, key);
    if (seenKeys.has(key))
      return fail12("duplicate_parameter", `Deep link parameter "${key}" cannot be specified more than once`, key);
    if (seenKeys.add(key), PRIVATE_KEY_MARKER_RE.test(value))
      return fail12("sensitive_content", `Deep link parameter "${key}" contains a private key block`, key);
  }
  let rawHost = parsed.searchParams.get("ssh_host");
  if (rawHost === null)
    return fail12("host_missing", "Deep link must include ssh_host", "ssh_host");
  let hostCheck = validateDeepLinkSshHost(rawHost);
  if (!hostCheck.ok)
    return fail12(
      hostCheck.code,
      hostCheck.code === "host_leading_dash" ? 'ssh_host cannot start with "-"' : "ssh_host contains invalid characters",
      "ssh_host"
    );
  let sshPort = null, rawPort = parsed.searchParams.get("ssh_port");
  if (rawPort !== null) {
    let trimmedPort = rawPort.trim();
    if (!/^\d{1,5}$/.test(trimmedPort))
      return fail12("port_invalid", "ssh_port must be a number between 1 and 65535", "ssh_port");
    let n = Number(trimmedPort);
    if (n < 1 || n > 65535)
      return fail12("port_invalid", "ssh_port must be between 1 and 65535", "ssh_port");
    sshPort = n;
  }
  let sshFolder = null, rawFolder = parsed.searchParams.get("ssh_folder");
  if (rawFolder !== null) {
    let trimmedFolder = rawFolder.trim();
    if (!validateRemoteFolder(trimmedFolder))
      return fail12("folder_invalid", 'ssh_folder must start with "/", "~/", or be "~"', "ssh_folder");
    sshFolder = trimmedFolder;
  }
  let promptDraft = null, rawQ = parsed.searchParams.get("q");
  if (rawQ !== null) {
    if (CONTROL_NO_WHITESPACE_RE.test(rawQ))
      return fail12("prompt_invalid", "q contains invalid control characters", "q");
    promptDraft = rawQ;
  }
  return {
    ok: !0,
    rawUrl: rawUrl.trim(),
    sshHost: hostCheck.sshHost,
    user: hostCheck.user,
    host: hostCheck.host,
    sshPort,
    sshFolder,
    promptDraft,
    plainTextOnly: !0,
    autoSend: !1
  };
}
function findMatchingConnectionForLink(parsed, savedConnections, sshConfigs) {
  let targetPort = parsed.sshPort ?? 22, targetHost = parsed.host.toLowerCase();
  for (let c10 of savedConnections) {
    let split = splitDeepLinkSshHost(c10.sshHost);
    if (split.user === parsed.user && split.host.toLowerCase() === targetHost && (c10.port ?? 22) === targetPort)
      return { id: c10.id, name: c10.name, sshHost: c10.sshHost, port: c10.port, source: "saved" };
  }
  for (let cfg of sshConfigs) {
    let split = splitDeepLinkSshHost(cfg.sshHost);
    if (split.user === parsed.user && split.host.toLowerCase() === targetHost && (cfg.sshPort ?? 22) === targetPort)
      return { id: cfg.id, name: cfg.name, sshHost: cfg.sshHost, port: cfg.sshPort, source: "ssh_config" };
  }
  return null;
}
function buildDeepLinkProposal(input2) {
  let proposalId = newUuid(), prevEnv = input2.previousEnvironmentId ?? null, parsed = parseSshDeepLink(input2.rawUrl);
  if (!parsed.ok)
    return {
      proposalId,
      accountId: input2.accountId,
      status: "blocked",
      blockedReason: "invalid_link",
      errorCode: parsed.errorCode,
      errorParam: parsed.errorParam,
      message: parsed.message,
      sshHost: null,
      sshPort: null,
      sshFolder: null,
      matchedConnection: null,
      promptDraft: null,
      plainTextOnly: !0,
      autoSend: !1,
      savedConnectionId: null,
      selectedEnvironmentChanged: !1,
      previousEnvironmentId: prevEnv
    };
  if (!input2.signedIn)
    return {
      proposalId,
      accountId: input2.accountId,
      status: "blocked",
      blockedReason: "signed_out",
      errorCode: null,
      errorParam: null,
      message: "Sign in first, then open the SSH link again.",
      sshHost: parsed.sshHost,
      sshPort: parsed.sshPort,
      sshFolder: parsed.sshFolder,
      matchedConnection: null,
      promptDraft: null,
      plainTextOnly: !0,
      autoSend: !1,
      savedConnectionId: null,
      selectedEnvironmentChanged: !1,
      previousEnvironmentId: prevEnv
    };
  if (input2.sshDisabled)
    return {
      proposalId,
      accountId: input2.accountId,
      status: "blocked",
      blockedReason: "ssh_disabled",
      errorCode: null,
      errorParam: null,
      message: "SSH sessions are turned off by your organization\u2019s managed settings.",
      sshHost: parsed.sshHost,
      sshPort: parsed.sshPort,
      sshFolder: parsed.sshFolder,
      matchedConnection: null,
      promptDraft: null,
      plainTextOnly: !0,
      autoSend: !1,
      savedConnectionId: null,
      selectedEnvironmentChanged: !1,
      previousEnvironmentId: prevEnv
    };
  if (input2.dialogOpen)
    return {
      proposalId,
      accountId: input2.accountId,
      status: "blocked",
      blockedReason: "dialog_open",
      errorCode: null,
      errorParam: null,
      message: "Close the open dialog first, then open the SSH link again.",
      sshHost: parsed.sshHost,
      sshPort: parsed.sshPort,
      sshFolder: parsed.sshFolder,
      matchedConnection: null,
      promptDraft: null,
      plainTextOnly: !0,
      autoSend: !1,
      savedConnectionId: null,
      selectedEnvironmentChanged: !1,
      previousEnvironmentId: prevEnv
    };
  let matched = findMatchingConnectionForLink(parsed, input2.savedConnections, input2.sshConfigs);
  return matched ? {
    proposalId,
    accountId: input2.accountId,
    status: "confirm_existing",
    blockedReason: null,
    errorCode: null,
    errorParam: null,
    message: null,
    sshHost: parsed.sshHost,
    sshPort: parsed.sshPort,
    sshFolder: parsed.sshFolder,
    matchedConnection: matched,
    promptDraft: parsed.promptDraft,
    plainTextOnly: !0,
    autoSend: !1,
    savedConnectionId: null,
    selectedEnvironmentChanged: !1,
    previousEnvironmentId: prevEnv
  } : {
    proposalId,
    accountId: input2.accountId,
    status: "confirm_new",
    blockedReason: null,
    errorCode: null,
    errorParam: null,
    message: null,
    sshHost: parsed.sshHost,
    sshPort: parsed.sshPort,
    sshFolder: parsed.sshFolder,
    matchedConnection: null,
    promptDraft: parsed.promptDraft,
    plainTextOnly: !0,
    autoSend: !1,
    savedConnectionId: null,
    selectedEnvironmentChanged: !1,
    previousEnvironmentId: prevEnv
  };
}
function assertProposalConfirmable(proposal, accountId) {
  if (!proposal || proposal.accountId !== accountId)
    throw new WorkbenchError("INVALID_COMMAND", "deep-link proposal not found", { hint: "ssh_deeplink_not_found" });
  if (proposal.status !== "confirm_existing" && proposal.status !== "confirm_new")
    throw new WorkbenchError("INVALID_COMMAND", `deep-link proposal cannot be confirmed in state "${proposal.status}"`, {
      hint: "ssh_deeplink_not_confirmable"
    });
  return proposal;
}
let WORKBENCH_DEEPLINK_SCHEME, WORKBENCH_DEEPLINK_HOST, WORKBENCH_DEEPLINK_PATH, ALLOWED_DEEPLINK_PARAMS, SENSITIVE_DEEPLINK_PARAM_RE, PRIVATE_KEY_MARKER_RE, CONTROL_NO_WHITESPACE_RE, CONTROL_ANY_RE, DEEPLINK_USER_RE, DEEPLINK_HOST_RE, DEEPLINK_IPV6_RE;



    WORKBENCH_DEEPLINK_SCHEME = "fluxgate", WORKBENCH_DEEPLINK_HOST = "code", WORKBENCH_DEEPLINK_PATH = "/new", ALLOWED_DEEPLINK_PARAMS = /* @__PURE__ */ new Set(["ssh_host", "ssh_port", "ssh_folder", "q"]), SENSITIVE_DEEPLINK_PARAM_RE = /^(?:pass(?:word|phrase)?|pwd|secret|token|auth|api[_-]?key|key|ssh[_-]?key|identity[_-]?file|sshidentityfile|private[_-]?key|cert(?:ificate)?|otp|code|cmd|command|exec|proxy[_-]?command|proxycommand|script|hook)$/i, PRIVATE_KEY_MARKER_RE = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/i, CONTROL_NO_WHITESPACE_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/, CONTROL_ANY_RE = /[\u0000-\u001f\u007f]/, DEEPLINK_USER_RE = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/, DEEPLINK_HOST_RE = /^[A-Za-z0-9._:][A-Za-z0-9._:-]{0,252}$/, DEEPLINK_IPV6_RE = /^\[[0-9A-Fa-f:.]+\]$/;

export { ALLOWED_DEEPLINK_PARAMS, CONTROL_ANY_RE, CONTROL_NO_WHITESPACE_RE, DEEPLINK_HOST_RE, DEEPLINK_IPV6_RE, DEEPLINK_USER_RE, PRIVATE_KEY_MARKER_RE, SENSITIVE_DEEPLINK_PARAM_RE, WORKBENCH_DEEPLINK_HOST, WORKBENCH_DEEPLINK_PATH, WORKBENCH_DEEPLINK_SCHEME, assertProposalConfirmable, buildDeepLinkProposal, findMatchingConnectionForLink, parseSshDeepLink, splitDeepLinkSshHost, validateDeepLinkSshHost };
