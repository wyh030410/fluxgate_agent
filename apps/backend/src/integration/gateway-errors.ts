// Turns a gateway error answer into the error the app shows. Two shapes exist (sub2api):
//   entry errors    {"code":"<CODE>","message":"…"}                     key, account, group and balance checks;
//   relay errors    {"type":"error","error":{"type":"…","message":"…"}}  the model request itself.
import { keyEntryError } from "./gateway-client";
import { withoutKeys } from "./key-mask";

export type GatewayErrorReason = "AUTH_REQUIRED" | "INSUFFICIENT_BALANCE" | "MODEL_UNAVAILABLE" | "RATE_LIMITED" | "ACCESS_DENIED" | "UPSTREAM_ERROR" | "DIRECT_MODEL_DISABLED";

interface GatewayErrorInit {
  status: number;
  reason: GatewayErrorReason;
  message: string;
  retryAfter?: number;
  rawCode?: string;
}

class StudioServiceError extends Error {
  status: number;
  reason: GatewayErrorReason;
  retryAfter?: number;
  rawCode?: string;
  constructor(init: GatewayErrorInit) {
    super(init.message);
    this.name = "StudioServiceError";
    this.status = init.status;
    this.reason = init.reason;
    if (init.retryAfter !== undefined) this.retryAfter = init.retryAfter;
    if (init.rawCode !== undefined) this.rawCode = init.rawCode;
  }
  toJSON() {
    return { code: this.status, status: this.status, reason: this.reason, message: this.message, ...(this.retryAfter !== undefined ? { retry_after: this.retryAfter } : {}) };
  }
}

function isStudioServiceError(err: unknown): err is StudioServiceError {
  const e = err as StudioServiceError | null;
  return err instanceof StudioServiceError || (!!e && typeof e === "object" && e.name === "StudioServiceError" && typeof e.status === "number" && typeof e.reason === "string");
}

type HeaderSource = Headers | Record<string, string | string[] | undefined> | null | undefined;

function parseRetryAfterHeader(headers: HeaderSource): number | undefined {
  if (!headers) return undefined;
  const raw = headers instanceof Headers ? headers.get("retry-after") : headers["retry-after"] ?? headers["Retry-After"];
  const seconds = Number.parseInt(String(Array.isArray(raw) ? raw[0] : raw ?? "").trim(), 10);
  return seconds > 0 ? seconds : undefined;
}

function tryParseJson(raw: unknown): any {
  if (raw && typeof raw === "object") return raw;
  if (typeof raw !== "string") return null;
  // An SDK may put text in front of the JSON body.
  for (const text of [raw, raw.slice(Math.max(0, raw.indexOf("{")))]) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {}
  }
  return null;
}

const BALANCE_CODES = new Set(["INSUFFICIENT_BALANCE", "API_KEY_QUOTA_EXHAUSTED"]);
const ACCESS_CODES = new Set(["GROUP_NOT_ALLOWED", "GROUP_DISABLED", "GROUP_DELETED", "SUBSCRIPTION_NOT_FOUND", "SUBSCRIPTION_INVALID", "ACCESS_DENIED"]);

function parseGatewayError(status: number, rawBody: unknown, headers?: HeaderSource): StudioServiceError {
  const body = tryParseJson(rawBody);
  const code = typeof body?.code === "string" ? body.code : undefined;
  const type = typeof body?.error?.type === "string" ? body.error.type : undefined;
  const rawCode = code ?? type;
  const retryAfter = parseRetryAfterHeader(headers);
  // This text is shown and stored with the message or task: a gateway that repeats the key must not get it there.
  const text = withoutKeys(String(body?.message || body?.error?.message || (typeof body?.error === "string" ? body.error : "") || (typeof rawBody === "string" ? rawBody : "")).trim());

  if (keyEntryError(status, body))
    return new StudioServiceError({ status: 401, reason: "AUTH_REQUIRED", message: "Fluxgate 账号的连接已失效，请重新连接。", rawCode });
  if (status === 402 || type === "billing_error" || (code && BALANCE_CODES.has(code)))
    return new StudioServiceError({
      status: 402,
      reason: "INSUFFICIENT_BALANCE",
      message: code === "API_KEY_QUOTA_EXHAUSTED" ? "这把 API 密钥的额度已用完，请在网页的 API 密钥页调整。" : "当前账户可用余额不足，请充值后再试。",
      rawCode
    });
  if (code && ACCESS_CODES.has(code))
    return new StudioServiceError({ status: 403, reason: "ACCESS_DENIED", message: "这把 API 密钥没有可用的分组或订阅，请在网页的 API 密钥页检查。", rawCode });
  // No account of the key's group has the model, or the model's provider does not know it.
  if (status === 404 && (type === "model_not_found" || type === "not_found_error"))
    return new StudioServiceError({ status: 404, reason: "MODEL_UNAVAILABLE", message: "所选模型当前不可用，模型列表已自动更新，请重新选择后再试。", rawCode });
  if (status === 429)
    return new StudioServiceError({
      status,
      reason: "RATE_LIMITED",
      message: retryAfter ? `请求过于频繁，请等待 ${retryAfter} 秒后再试。` : text || "请求过于频繁，请稍后再试。",
      retryAfter,
      rawCode
    });
  // A relayed 401 is a failure behind the gateway, not a refusal of the user's key.
  return new StudioServiceError({ status: status === 401 ? 502 : status || 502, reason: "UPSTREAM_ERROR", message: text || `平台请求失败 (${status})`, retryAfter, rawCode });
}

/** The gateway error inside an error thrown by an SDK, or null when it is not one. */
function extractStudioServiceError(err: any): StudioServiceError | null {
  if (!err) return null;
  if (isStudioServiceError(err)) return err;
  if (isStudioServiceError(err.cause)) return err.cause;
  const status = typeof err.statusCode === "number" ? err.statusCode : typeof err.status === "number" ? err.status : 0;
  if (status < 400) return null;
  const parsed = parseGatewayError(status, err.responseBody ?? err.data ?? err.message, err.responseHeaders);
  return parsed.reason === "UPSTREAM_ERROR" ? null : parsed;
}

export { StudioServiceError, extractStudioServiceError, isStudioServiceError, parseGatewayError, parseRetryAfterHeader };
