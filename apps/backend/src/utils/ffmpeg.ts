// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { spawn } from "child_process";
import fs8 from "fs";
import { createRequire as createRequire3 } from "module";
import * as fluent_ffmpeg_module from "fluent-ffmpeg";
function resolveStatic(moduleName) {
  try {
    let mod = req(moduleName);
    return (moduleName === "ffprobe-static" ? mod?.path : mod) ?? null;
  } catch {
    return null;
  }
}
function probeBinary(binPath) {
  return !binPath || !fs8.existsSync(binPath) ? Promise.resolve(!1) : new Promise((resolve10) => {
    let settled = !1, finish = (ok3) => {
      settled || (settled = !0, clearTimeout(timer), resolve10(ok3));
    }, timer = setTimeout(() => finish(!1), 1e4), child;
    try {
      child = spawn(binPath, ["-version"], { stdio: "ignore", windowsHide: !0 });
    } catch {
      finish(!1);
      return;
    }
    child.on("error", () => finish(!1)), child.on("close", (code) => finish(code === 0));
  });
}
async function checkFfmpegSuite() {
  if (okCache) return okCache;
  let [ffmpegOk, ffprobeOk] = await Promise.all([probeBinary(ffmpegPath), probeBinary(ffprobePath)]), suite = { ffmpeg: ffmpegOk, ffprobe: ffprobeOk };
  return ffmpegOk && ffprobeOk ? okCache = suite : warned || (warned = !0, console.warn(
    `[ffmpeg] \u5185\u7F6E\u4E8C\u8FDB\u5236\u4E0D\u53EF\u7528 (ffmpeg=${ffmpegOk ? "ok" : "FAIL"}, ffprobe=${ffprobeOk ? "ok" : "FAIL"})\u3002\u6D77\u62A5\u5E27\u63D0\u53D6\u4E0E\u89C6\u9891\u62FC\u63A5\u5C06\u8DF3\u8FC7/\u5931\u8D25\u3002\u4FEE\u590D\uFF1A\u5220\u9664 node_modules \u540E\u5728\u672C\u673A\u91CD\u65B0 npm install\uFF0C\u6216\u8BBE\u7F6E FFMPEG_BIN/FFPROBE_BIN \u6307\u5411\u6709\u6548\u7684\u53EF\u6267\u884C\u6587\u4EF6`
  )), suite;
}
let import_fluent_ffmpeg, req, ffmpegPath, ffprobePath, okCache, warned;

    import_fluent_ffmpeg = fluent_ffmpeg_module, req = createRequire3(import.meta.url);
    ffmpegPath = process.env.FFMPEG_BIN || resolveStatic("ffmpeg-static"), ffprobePath = process.env.FFPROBE_BIN || resolveStatic("ffprobe-static");
    ffmpegPath && import_fluent_ffmpeg.default.setFfmpegPath(ffmpegPath);
    ffprobePath && import_fluent_ffmpeg.default.setFfprobePath(ffprobePath);
    okCache = null, warned = !1;

export { checkFfmpegSuite, ffmpegPath, ffprobePath, import_fluent_ffmpeg, okCache, probeBinary, req, resolveStatic, warned };
