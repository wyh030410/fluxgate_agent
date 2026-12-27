// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../contracts/errors";
import { redactSecrets } from "../errors";

function statusFromText(text9) {
  if (!text9) return null;
  let m = STATUS_RE.exec(text9) ?? STATUS_PAREN_RE.exec(text9);
  return m ? Number(m[1]) : null;
}
function cleanEngineDetail(text9) {
  if (!text9) return null;
  let cleaned = redactSecrets(text9).replace(/^\s*Failed to authenticate\.?\s*/i, "").replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, 300) : null;
}
function localizedRateLimitMessage(text9) {
  let message = text9.trim().replace(/^(?:Failed to authenticate\.\s*)?API Error:\s*(?:Request rejected\s*)?\(?429\)?\s*[·:—-]?\s*/i, ""), jsonStart = message.indexOf("{");
  if (jsonStart >= 0)
    try {
      let body6 = JSON.parse(message.slice(jsonStart));
      message = body6?.error?.message ?? body6?.message;
    } catch {
      return null;
    }
  return typeof message != "string" || !new RegExp("\\p{Script=Han}", "u").test(message) ? null : cleanEngineDetail(message);
}
function codeForStatus(status2, text9) {
  return status2 === 401 ? { code: "AUTH_INVALID", hint: null } : status2 === 402 ? { code: "INSUFFICIENT_BALANCE", hint: null } : status2 === 403 ? /messages dispatch/i.test(text9) ? { code: "GATEWAY_FORBIDDEN", hint: "group_dispatch_disabled" } : /balance|余额|quota|额度/i.test(text9) ? { code: "INSUFFICIENT_BALANCE", hint: null } : { code: "GATEWAY_FORBIDDEN", hint: null } : status2 === 404 ? { code: "MODEL_NOT_AVAILABLE", hint: null } : status2 === 413 ? { code: "CONTEXT_TOO_LONG", hint: "request_too_large" } : status2 === 429 ? /额度已用完|API_KEY_QUOTA_EXHAUSTED/i.test(text9) ? { code: "INSUFFICIENT_BALANCE", hint: null } : { code: "RATE_LIMITED", hint: null } : status2 === 529 ? { code: "UPSTREAM_OVERLOADED", hint: null } : status2 === 400 ? /prompt is too long|context length|too many tokens/i.test(text9) ? { code: "CONTEXT_TOO_LONG", hint: null } : /model/i.test(text9) && /not (found|supported|available|allowed)/i.test(text9) ? { code: "MODEL_NOT_AVAILABLE", hint: null } : { code: "TURN_FAILED", hint: "bad_request" } : status2 >= 500 ? { code: "UPSTREAM_ERROR", hint: null } : { code: "TURN_FAILED", hint: null };
}
/** What the engine says when it is to continue a conversation whose transcript is gone. */
const recordMissing = (text9) => /No conversation found with session ID/i.test(text9 ?? "");
function mapEngineError(input2) {
  let text9 = input2.text ?? "", status2 = input2.httpStatus ?? statusFromText(text9), code = "TURN_FAILED", hint = null;
  if (status2 === null && recordMissing(text9)) return makeErrorBody("CONVERSATION_RECORD_MISSING", "the engine has no record of this conversation any more", { detail: cleanEngineDetail(text9) });
  // The key proxy's own words (keyproxy/proxy.ts): the proxy of this computer, not the service behind it.
  let proxyCode = /\((PROXY_(?:UNREACHABLE|AUTH_REQUIRED|REFUSED)|SERVER_CERTIFICATE_UNKNOWN|CLIENT_CERTIFICATE_REFUSED)\)/.exec(text9)?.[1];
  if (proxyCode)
    code = "NETWORK_ERROR", hint = proxyCode.toLowerCase();
  else if ((status2 === null || status2 === 429 || status2 === 402 || status2 === 403) && /(?:5-hour|weekly|daily|monthly) usage limit exceeded|(?:FIVE_HOUR|WEEKLY|DAILY|MONTHLY)_LIMIT_EXCEEDED|SUBSCRIPTION_QUOTA_EXHAUSTED/i.test(text9))
    code = "SUBSCRIPTION_EXHAUSTED";
  else if (status2 !== null)
    ({ code, hint } = codeForStatus(status2, text9));
  else if (/\b(?:USER_RPM_EXCEEDED|rate_limit(?:ed|_error)?)\b/i.test(input2.assistantError ?? "") || /\b(?:USER_RPM_EXCEEDED|rate_limit_error)\b/i.test(text9))
    code = "RATE_LIMITED";
  else if (/prompt is too long/i.test(text9))
    code = "CONTEXT_TOO_LONG";
  else if (/insufficient|余额不足|credit balance/i.test(text9))
    code = "INSUFFICIENT_BALANCE";
  else if (/ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ECONNRESET|EAI_AGAIN|Unable to connect|Connection error|timed out|fetch failed|certificate/i.test(text9))
    code = "NETWORK_ERROR";
  else
    switch (input2.assistantError) {
      case "authentication_failed":
      case "oauth_org_not_allowed":
      case "cloud_credential_error":
        code = "AUTH_INVALID";
        break;
      case "billing_error":
        code = "INSUFFICIENT_BALANCE";
        break;
      case "account_on_hold":
      case "verification_required":
        code = "GATEWAY_FORBIDDEN", hint = input2.assistantError;
        break;
      case "overloaded":
        code = "UPSTREAM_OVERLOADED";
        break;
      case "model_not_found":
        code = "MODEL_NOT_AVAILABLE";
        break;
      case "server_error":
        code = "UPSTREAM_ERROR";
        break;
      case "invalid_request":
        code = "TURN_FAILED", hint = "bad_request";
        break;
      case "max_output_tokens":
        code = "TURN_FAILED", hint = "max_output_tokens";
        break;
      default:
        code = "TURN_FAILED";
    }
  input2.authMode === "official" && (code === "NETWORK_ERROR" || code === "AUTH_INVALID") && !hint && (hint = "official_network");
  let detail = [status2 ? `HTTP ${status2}` : null, cleanEngineDetail(text9)].filter(Boolean).join(" \xB7 ") || null, gatewayMessage = code === "RATE_LIMITED" ? localizedRateLimitMessage(text9) : null;
  return makeErrorBody(code, gatewayMessage ?? `engine request failed (${code})`, { detail, hint });
}
let STATUS_RE, STATUS_PAREN_RE;


    STATUS_RE = /API Error:\s*(\d{3})/i, STATUS_PAREN_RE = /API Error:[^\n(]*\((\d{3})\)/i;

export { STATUS_PAREN_RE, STATUS_RE, cleanEngineDetail, codeForStatus, localizedRateLimitMessage, mapEngineError, recordMissing, statusFromText };
