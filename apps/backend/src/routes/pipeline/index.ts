// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { review_default } from "./review";
import { risk_default } from "./risk";
import { video_default } from "./video";
import { Hono } from "hono";

/* ---- */
var app32 = new Hono();
app32.route("/", video_default);
app32.route("/", review_default);
app32.route("/", risk_default);
var pipeline_default = app32;

export { app32, pipeline_default };
