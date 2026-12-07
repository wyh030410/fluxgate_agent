// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as path4 from "path";
function assertInsideDir(dir, filePath) {
  const normalDir = path4.resolve(dir);
  const normalFile = path4.resolve(filePath);
  if (normalFile !== normalDir && !normalFile.startsWith(normalDir + path4.sep)) {
    throw new Error("\u975E\u6CD5\u7684\u66F4\u65B0\u5305\u6587\u4EF6\u540D\uFF08\u8DEF\u5F84\u904D\u5386\uFF09");
  }
}
function compareVersions(a, b) {
  const pa = a.replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  }
  return 0;
}

export { assertInsideDir, compareVersions };
