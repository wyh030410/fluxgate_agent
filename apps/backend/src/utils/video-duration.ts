// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkFfmpegSuite, import_fluent_ffmpeg } from "./ffmpeg";
import { getAbsolutePath2 } from "./storage";

import fs14 from "fs";
async function measureVideoSeconds(relativePath) {
  if (!relativePath) return null;
  try {
    let { ffprobe } = await checkFfmpegSuite();
    if (!ffprobe) return null;
    let abs = getAbsolutePath2(relativePath);
    if (!fs14.existsSync(abs)) return null;
    let seconds = await new Promise((resolve10) => {
      import_fluent_ffmpeg.default.ffprobe(abs, (err, metadata) => resolve10(err ? 0 : Number(metadata?.format?.duration) || 0));
    });
    return seconds > 0 ? Math.round(seconds * 100) / 100 : null;
  } catch {
    return null;
  }
}

export { measureVideoSeconds };
