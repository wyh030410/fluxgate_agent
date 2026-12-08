// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkFfmpegSuite, import_fluent_ffmpeg } from "./ffmpeg";
import { getAbsolutePath2 } from "./storage";


function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var video_poster_exports = {};
__export(video_poster_exports, {
  extractVideoPoster: () => extractVideoPoster,
  posterPathFor: () => posterPathFor
});
import path10 from "path";
function posterPathFor(relativePath) {
  return relativePath.replace(/\.[^./]+$/, "_poster.jpg");
}
async function extractVideoPoster(relativePath) {
  try {
    let { ffmpeg: ffmpegOk } = await checkFfmpegSuite();
    if (!ffmpegOk) return null;
    let posterRel = posterPathFor(relativePath), posterAbs = getAbsolutePath2(posterRel);
    return await new Promise((resolve10, reject3) => {
      (0, import_fluent_ffmpeg.default)(getAbsolutePath2(relativePath)).screenshots({
        timestamps: ["0.5"],
        filename: path10.basename(posterAbs),
        folder: path10.dirname(posterAbs),
        size: "640x?"
      }).on("end", () => resolve10()).on("error", reject3);
    }), posterRel;
  } catch (err) {
    return console.warn(`[video-poster] \u6D77\u62A5\u5E27\u63D0\u53D6\u5931\u8D25 ${relativePath}:`, err.message), null;
  }
}

export { extractVideoPoster, posterPathFor, video_poster_exports };
