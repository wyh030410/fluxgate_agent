// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkFfmpegSuite, import_fluent_ffmpeg } from "./ffmpeg";
import { getAbsolutePath2 } from "./storage";

function lastFramePathFor(relativePath) {
  return relativePath.replace(/\.[^./]+$/, "_last.jpg");
}
async function extractVideoLastFrame(relativePath) {
  try {
    let { ffmpeg: ffmpegOk } = await checkFfmpegSuite();
    if (!ffmpegOk) return null;
    let lastRel = lastFramePathFor(relativePath), lastAbs = getAbsolutePath2(lastRel), srcAbs = getAbsolutePath2(relativePath);
    return await new Promise((resolve10, reject3) => {
      (0, import_fluent_ffmpeg.default)(srcAbs).inputOptions(["-sseof", "-0.1"]).outputOptions([
        "-vframes",
        "1",
        "-vf",
        "scale=640:-2",
        "-q:v",
        "3"
      ]).output(lastAbs).on("end", () => resolve10()).on("error", reject3).run();
    }), lastRel;
  } catch (err) {
    return console.warn(`[video-frames] \u672B\u5E27\u63D0\u53D6\u5931\u8D25 ${relativePath}:`, err.message), null;
  }
}

export { extractVideoLastFrame, lastFramePathFor };
