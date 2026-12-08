// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkServerUpdate, getServerUpdateState, triggerWatchtowerUpdate } from "../services/server-update";
import { badRequest, success } from "../utils/response";
import { Hono } from "hono";

/* ---- */

var app17 = new Hono();
app17.get("/state", (c10) => success(c10, getServerUpdateState()));
app17.post("/check", async (c10) => success(c10, await checkServerUpdate()));
app17.post("/apply", async (c10) => {
  try {
    return await triggerWatchtowerUpdate(), success(c10, { triggered: !0 });
  } catch (err) {
    return badRequest(c10, err.message);
  }
});
var serverUpdate_default = app17;

export { app17, serverUpdate_default };
