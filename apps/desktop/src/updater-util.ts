// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as path4 from "path";
import { compareFeedVersions } from "./workbench/update-sources";
function assertInsideDir(dir, filePath) {
  const normalDir = path4.resolve(dir);
  const normalFile = path4.resolve(filePath);
  if (normalFile !== normalDir && !normalFile.startsWith(normalDir + path4.sep)) {
    throw new Error("非法的更新包文件名（路径遍历）");
  }
}
// The installed version (app.getVersion()) and the feed version are ordered with the same rules as
// the feed downgrade check, including release revisions (0.6.3 < 0.6.3-r1 < 0.6.4); the original
// compared only the three numbers and ignored any suffix, so a revision was never "newer".
function compareVersions(a, b) {
  return compareFeedVersions(a, b);
}

export { assertInsideDir, compareVersions };
