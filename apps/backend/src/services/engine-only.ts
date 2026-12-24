// Every model request of the app is made by the built-in Claude Code engine (owner decision, 2026-12):
// the gateway serves Claude Code only, and nothing here may pose as it. The older features that called a
// model API themselves (quick chat, the drama assistant, the script agents, the connection test) no
// longer send anything and are not in the UI. What they made for a drama stays readable, editable by hand
// and exportable.
//
// Two layers:
//   - directModelGate(): answers 410 for the endpoints that would start such a request, before a route
//     writes a message or a job,
//   - assertDirectModelCall(): the last step before the network in each of those senders.
import type { Context, MiddlewareHandler } from "hono";
import { StudioServiceError } from "../integration/gateway-errors";

export const DIRECT_MODEL_DISABLED_REASON = "DIRECT_MODEL_DISABLED";
export const DIRECT_MODEL_DISABLED_MESSAGE = "这个功能已下线";

export function assertDirectModelCall(): never {
  throw new StudioServiceError({ status: 410, reason: DIRECT_MODEL_DISABLED_REASON, message: DIRECT_MODEL_DISABLED_MESSAGE });
}

// Endpoints (relative to /api/v1) whose work is a direct model request. Reading, manual edits, export,
// and cancelling stay open.
const DIRECT_MODEL_ROUTES: readonly RegExp[] = [
  /^\/quick\/sessions\/[^/]+\/chat$/,
  /^\/quick\/polish$/,
  /^\/assistant\/threads\/[^/]+\/chat$/,
  /^\/agent\/[^/]+\/chat$/,
  /^\/dramas\/[^/]+\/text-jobs$/,
  /^\/text-jobs\/[^/]+\/resume$/,
  /^\/dramas\/[^/]+\/global-revision(\/[^/]+\/apply)?$/,
  /^\/dramas\/[^/]+\/plan\/run$/,
  /^\/episodes\/[^/]+\/storyboard-plans\/ai\/run$/,
  /^\/episodes\/[^/]+\/extract$/,
  /^\/episodes\/[^/]+\/generate-video-prompts$/,
  /^\/pipeline\/episodes\/[^/]+\/review$/,
  /^\/(characters|scenes|props)\/[^/]+\/generate-prompt$/,
  /^\/director\/shots\/[^/]+\/polish$/,
  /^\/ai-configs\/test$/
];

const API_PREFIX = "/api/v1";

export function isDirectModelRoute(method: string, path: string): boolean {
  if (method.toUpperCase() !== "POST") return false;
  const relative = path.startsWith(API_PREFIX + "/") ? path.slice(API_PREFIX.length) : path;
  const trimmed = relative.replace(/\/+$/, "");
  return DIRECT_MODEL_ROUTES.some((route) => route.test(trimmed));
}

export function directModelGate(): MiddlewareHandler {
  return async (c: Context, next) => {
    if (isDirectModelRoute(c.req.method, c.req.path)) {
      return c.json({ code: 410, message: DIRECT_MODEL_DISABLED_MESSAGE, reason: DIRECT_MODEL_DISABLED_REASON }, 410);
    }
    await next();
  };
}
