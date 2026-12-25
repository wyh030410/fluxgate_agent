/** What the preview tools get to see of a page's requests: no headers, no cookies, no sent data. */
var NETWORK_EVENTS = ["Network.requestWillBeSent", "Network.responseReceived", "Network.loadingFinished", "Network.loadingFailed"];
var url = (v: any) => String(v ?? "").slice(0, 4096);
var answer = (r: any) => ({ url: url(r.url), status: r.status, statusText: String(r.statusText ?? "").slice(0, 200), mimeType: String(r.mimeType ?? "").slice(0, 200) });
function slimNetworkEvent(method: any, params: any) {
  if (!NETWORK_EVENTS.includes(method) || !params) return params;
  const base = { requestId: params.requestId, timestamp: params.timestamp };
  switch (method) {
    case "Network.requestWillBeSent":
      return { ...base, frameId: params.frameId, type: params.type, request: { url: url(params.request?.url), method: params.request?.method }, ...params.redirectResponse ? { redirectResponse: answer(params.redirectResponse) } : {} };
    case "Network.responseReceived":
      return { ...base, type: params.type, response: answer(params.response ?? {}) };
    case "Network.loadingFailed":
      return { ...base, type: params.type, errorText: String(params.errorText ?? "").slice(0, 200), canceled: params.canceled === true, blockedReason: params.blockedReason, corsError: params.corsErrorStatus?.corsError };
    default:
      return base;
  }
}

export { NETWORK_EVENTS, slimNetworkEvent };
