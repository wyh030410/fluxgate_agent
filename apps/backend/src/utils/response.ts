// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function success(c10: any, data: unknown = null) {
  return c10.json({ code: 200, data, message: "success" });
}
function created(c10, data = null) {
  return c10.json({ code: 201, data, message: "created" }, 201);
}
function badRequest(c10: any, message = "\u8BF7\u6C42\u53C2\u6570\u9519\u8BEF") {
  return c10.json({ code: 400, message }, 400);
}
function notFound(c10, message = "\u8D44\u6E90\u4E0D\u5B58\u5728") {
  return c10.json({ code: 404, message }, 404);
}
function serverError(c10, message = "\u670D\u52A1\u5668\u5185\u90E8\u9519\u8BEF") {
  return c10.json({ code: 500, message }, 500);
}
function now() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function conflict(c10, message = "\u5F53\u524D\u72B6\u6001\u4E0D\u5141\u8BB8\u6B64\u64CD\u4F5C", reason) {
  return c10.json({ code: 409, message, ...reason ? { reason } : {} }, 409);
}

export { badRequest, conflict, created, notFound, now, serverError, success };
