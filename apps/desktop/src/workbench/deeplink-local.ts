// fluxgate://code/new?folder=…&q=… (or prompt=…): a new session on this computer, prepared from a link.
//
// A link comes from anywhere, so it only ever proposes. The folder is not looked at before the user agreed to it in
// the app, the renderer cannot name one (it confirms the proposal the main process holds, by its id), and the
// prompt is put into the message box as text and never sent.
import { randomUUID } from "node:crypto";
import path from "node:path";

export const LOCAL_PROMPT_MAX = 14_000;
const URL_MAX = 140_000;
const FOLDER_MAX = 1_000;
const LOCAL_PARAMS = new Set(["folder", "q", "prompt"]);
const CONTROL_RE = /[\u0000-\u001f\u007f]/;
const CONTROL_EXCEPT_SPACE_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export type LocalLinkError = "url_has_credentials" | "unknown_parameter" | "duplicate_parameter" | "sensitive_content" | "folder_invalid" | "prompt_invalid" | "prompt_too_long";
export interface LocalLink { folder: string | null; promptDraft: string | null }

/** A complete path of a folder on this computer: no network share, no device path, no "..". */
export function isLocalFolderPath(value: string, platform: string = process.platform): boolean {
  if (!value || value.length > FOLDER_MAX || CONTROL_RE.test(value)) return false;
  const win = platform === "win32";
  if (win ? !/^[a-z]:[\\/][^:*?"<>|]*$/i.test(value) : !/^\/(?!\/)/.test(value)) return false;
  return !value.split(win ? /[\\/]/ : "/").some((part) => part === ".." || part === ".");
}

function targetOf(rawUrl: unknown): URL | null {
  if (typeof rawUrl !== "string" || rawUrl.length > URL_MAX) return null;
  try {
    const url = new URL(rawUrl.trim());
    const at = `${url.hostname.toLowerCase()}${url.pathname.replace(/\/+$/, "")}`;
    return url.protocol === "fluxgate:" && (at === "code/new" || at === "/code/new") ? url : null;
  } catch {
    return null;
  }
}

/** null: not a link for a local session (the SSH rules in deeplink.ts decide). */
export function parseLocalDeepLink(rawUrl: unknown, platform: string = process.platform): ({ ok: true } & LocalLink) | { ok: false; errorCode: LocalLinkError; errorParam: string | null } | null {
  const url = targetOf(rawUrl);
  if (!url) return null;
  const keys = [...url.searchParams.keys()];
  if (keys.some((key) => key.startsWith("ssh_")) || !keys.some((key) => LOCAL_PARAMS.has(key))) return null;
  const fail = (errorCode: LocalLinkError, errorParam: string | null = null) => ({ ok: false as const, errorCode, errorParam });
  if (url.username || url.password) return fail("url_has_credentials");
  for (const key of keys) {
    if (!LOCAL_PARAMS.has(key)) return fail("unknown_parameter", key.slice(0, 40));
    if (keys.indexOf(key) !== keys.lastIndexOf(key)) return fail("duplicate_parameter", key);
  }
  if (keys.includes("q") && keys.includes("prompt")) return fail("duplicate_parameter", "prompt");
  const folder = url.searchParams.get("folder"), prompt = url.searchParams.get("q") ?? url.searchParams.get("prompt");
  if (folder !== null && !isLocalFolderPath(folder, platform)) return fail("folder_invalid", "folder");
  if (prompt !== null) {
    if (prompt.length > LOCAL_PROMPT_MAX) return fail("prompt_too_long", "q");
    if (CONTROL_EXCEPT_SPACE_RE.test(prompt)) return fail("prompt_invalid", "q");
    if (/-----BEGIN [A-Z0-9 ]*PRIVATE[ ]KEY-----/i.test(prompt)) return fail("sensitive_content", "q");
  }
  return { ok: true, folder: folder === null ? null : (platform === "win32" ? path.win32 : path.posix).normalize(folder), promptDraft: prompt || null };
}

/** What the renderer is told about a local link, or null when the link is not one. */
export function evaluateLocalDeepLink(rawUrl: unknown, gate: { signedIn: boolean; dialogOpen: boolean } | null) {
  const parsed = parseLocalDeepLink(rawUrl);
  if (!parsed) return null;
  const blocked = (blockedReason: string, errorCode: string | null = null, errorParam: string | null = null) =>
    ({ status: "blocked", local: true, blockedReason, errorCode, errorParam, message: "The link was not opened", promptDraft: null });
  if (!parsed.ok) return blocked("invalid_link", parsed.errorCode, parsed.errorParam);
  if (!gate) return blocked("unavailable");
  if (!gate.signedIn) return blocked("signed_out");
  if (gate.dialogOpen) return blocked("dialog_open");
  return { status: "confirm_local", local: true, linkId: randomUUID(), folder: parsed.folder, promptDraft: parsed.promptDraft, plainTextOnly: true, autoSend: false };
}
