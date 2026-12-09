// Free-text secret redaction shared by every log path (utils/error-summary.ts for error
// summaries, utils/task-logger.ts for string values in log metadata and payloads), so the two
// can never drift apart again.
//
// redactFreeText masks, anywhere in the text (including at the very start of a line):
// - URLs: credentials (scheme://user:pass@, any scheme) and secret-looking query parameters;
// - Bearer/Basic credentials and sk-/rk-/pk- style keys;
// - key/value assignments whose key looks secret, in every common shape: `refresh_token=abc`,
//   `password: abc`, `"refresh_token":"abc"` (JSON embedded after a prefix such as `body: {...}`),
//   `'api_key': 'abc'` and JSON escaped inside a string (`{\"token\":\"abc\"}`). Quoted values are
//   masked as a whole, including spaces and escaped quotes inside them.
// toSingleLine collapses every line terminator (\r, \n, \u2028, \u2029, \u0085, \v, \f) and other
// control characters so one value can never start a forged log line.

const SENSITIVE_QUERY_KEY_RE = /key|token|sign|sig$|credential|secret|password|auth|session|policy/i;
const URL_IN_TEXT_RE = /\b(?:https?|wss?):\/\/[^\s"'<>]+/gi;
const URL_USERINFO_RE = /\b([a-z][a-z0-9+.-]*:\/\/)[^\s\/?#@"'<>]+@/gi;
const AUTH_SCHEME_RE = /\b(Bearer|Basic)(\s+)[A-Za-z0-9._~+\/=-]+/gi;
const PREFIXED_KEY_RE = /\b(sk|rk|pk)-[A-Za-z0-9_-]{8,}/g;
// key (optionally quoted, also with JSON-escaped quotes) + separator + value (quoted or bare).
const ASSIGNMENT_RE = /(?<![A-Za-z0-9_])(\\?["']?)([A-Za-z][A-Za-z0-9_.-]{0,63})\1(\s*[=:]\s*)(\\"(?:[^\\]|\\(?!"))*?\\"|"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|[^\s&,;"'}\]\\]+)/g;

// Free-text key coverage is a superset of what main covered before the shared redactor:
// - error-summary's old pattern: any key containing key | token | secret | password | credential |
//   sig/signature (secret_key, signing_key, private_key, access_key, api_secret, ...);
// - task-logger's SENSITIVE_LOG_KEYS (authorization, cookie, x-goog-api-key, x-studio-token, ...).
// Only non-secret metadata about keys/tokens is exempt, so counters (maxTokens, input_tokens,
// tokenCount), ids (key_id, keyId) and similar stay readable.
const SENSITIVE_KEY_EXACT = new Set(["authorization", "proxyauthorization", "cookie", "setcookie", "key", "token", "secret", "password", "passwd", "pwd", "passphrase", "credential", "credentials", "sig", "signature", "codeverifier"]);
const SENSITIVE_KEY_PARTS = ["secret", "password", "passwd", "passphrase", "credential", "privatekey", "signature", "authorization", "cookie"];
// What may follow "key"/"token" in a secret field name (signing_key, api_keys, token_value,
// private_key_pem). Anything else is metadata or an ordinary word: key_id, keyCount, keyword,
// keyframe, tokenizer, token_type.
const SECRET_SUFFIX_RE = /^(?:|s|value|values|data|material|pair|hash|b64|base64|hex|pem|der|raw|str|string|text|plain|plaintext|bytes|blob|json)$/;

// Normalizes case and separators (api_key / apiKey / X-Api-Key) like task-logger's key check.
function isSensitiveTextKey(key: string): boolean {
  const k = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!k) return false;
  if (SENSITIVE_KEY_EXACT.has(k)) return true;
  if (SENSITIVE_KEY_PARTS.some((part) => k.includes(part))) return true;
  if (k.endsWith("sig")) return true;
  for (const word of ["key", "token"]) {
    const at = k.lastIndexOf(word);
    if (at < 0) continue;
    const rest = k.slice(at + word.length);
    // "tokens" (plural) is a counter: maxTokens, input_tokens, tokens_used.
    if (word === "token" && rest.startsWith("s")) continue;
    if (SECRET_SUFFIX_RE.test(rest)) return true;
  }
  return false;
}

// Values a caller already masked (redactToken's "abcd…wxyz", "[REDACTED]", "***") stay as they are.
function isMaskedValue(value: string): boolean {
  return value === "***" || value === "[REDACTED]" || /^[^\s]{0,4}…[^\s]{0,4}$/.test(value);
}

function redactUrl(rawUrl: string): string {
  if (rawUrl.startsWith("data:")) return `${rawUrl.slice(0, rawUrl.indexOf(",") + 1)}<omitted>`;
  try {
    const url = new URL(rawUrl);
    let changed = false;
    for (const key of [...new Set(url.searchParams.keys())])
      if (SENSITIVE_QUERY_KEY_RE.test(key)) { url.searchParams.set(key, "***"); changed = true; }
    if (url.username && url.username !== "***") { url.username = "***"; changed = true; }
    if (url.password) { url.password = ""; changed = true; }
    return changed ? url.toString() : rawUrl;
  } catch {
    return rawUrl.replace(/([?&](?:[^=&#]*(?:key|token|sign|credential|secret|password|auth|session|policy)[^=&#]*|sig)=)[^&#]+/gi, "$1***");
  }
}

function redactUrlsInText(text: string): string {
  if (text.startsWith("data:")) return redactUrl(text);
  if (!text.includes("://")) return text;
  return text.replace(URL_USERINFO_RE, "$1***@").replace(URL_IN_TEXT_RE, (u) => redactUrl(u));
}

function maskAssignedValue(value: string): string {
  if (value.startsWith('\\"')) return '\\"***\\"';
  if (value.startsWith('"')) return '"***"';
  if (value.startsWith("'")) return "'***'";
  return "***";
}

function redactAssignments(text: string): string {
  return text.replace(ASSIGNMENT_RE, (whole, quote: string, key: string, sep: string, value: string) => {
    if (!isSensitiveTextKey(key)) return whole;
    const inner = value.replace(/^\\?["']|\\?["']$/g, "");
    if (isMaskedValue(inner)) return whole;
    return `${quote}${key}${quote}${sep}${maskAssignedValue(value)}`;
  });
}

function redactFreeText(text: string): string {
  return redactAssignments(
    redactUrlsInText(text)
      .replace(AUTH_SCHEME_RE, "$1$2***")
      .replace(PREFIXED_KEY_RE, "$1-***")
  );
}

// eslint-disable-next-line no-control-regex
const LINE_BREAK_RE = /\r\n|[\r\n\u2028\u2029\u0085\v\f]/;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;

// mode "first": keep only the first line (error summaries); mode "join": keep everything, line
// breaks shown as " | " (log values). Remaining control characters become spaces either way.
function toSingleLine(text: string, mode: "first" | "join" = "first"): string {
  const lines = text.split(LINE_BREAK_RE);
  const joined = mode === "first" ? lines[0] : lines.join(" | ");
  return joined.replace(CONTROL_RE, " ");
}

export { isMaskedValue, isSensitiveTextKey, redactAssignments, redactFreeText, redactUrl, redactUrlsInText, toSingleLine };
