// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { lintStoryboardPrompt } from "../../services/prompt-lint";
import { badRequest, notFound, success } from "../../utils/response";
import { Hono } from "hono";

/* ---- */
var app29 = new Hono();
app29.get("/storyboards/:id/prompt-lint", (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest(c10, "\u5206\u955C ID \u65E0\u6548");
  let result2 = lintStoryboardPrompt(id);
  return result2 ? success(c10, result2) : notFound(c10, "\u5206\u955C\u4E0D\u5B58\u5728");
});
var video_default = app29;

export { app29, video_default };
