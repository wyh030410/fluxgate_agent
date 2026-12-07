// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isValidSha256, isValidVersion } from "./engine-manifest";

function nodeArchiveName(version4, platform2, format) {
  return `node-v${version4}-${platform2}.${format}`;
}
function nodeTopDir(version4, platform2) {
  return `node-v${version4}-${platform2}`;
}
function nodeArchiveUrl(source, version4, artifact) {
  return `${source.base.replace(/\/+$/, "")}/v${version4}/${artifact.file}`;
}
function isNodePlatform(v10) {
  return NODE_PLATFORMS.includes(v10);
}
function validateNodeManifest(m) {
  let problems = [];
  isValidVersion(m.version) || problems.push(`invalid version ${m.version}`), (!Number.isInteger(m.minSystemMajor) || m.minSystemMajor < 1) && problems.push("invalid minSystemMajor");
  for (let p of NODE_PLATFORMS)
    for (let f of NODE_FORMATS) {
      let a = m.artifacts[p]?.[f];
      if (!a) {
        problems.push(`missing ${p} ${f}`);
        continue;
      }
      isValidSha256(a.sha256) || problems.push(`invalid sha256 for ${p} ${f}`), a.file !== nodeArchiveName(m.version, p, f) && problems.push(`unexpected file name ${a.file}`), a.sizeBytes !== null && !(Number.isInteger(a.sizeBytes) && a.sizeBytes > 0) && problems.push(`invalid size for ${p} ${f}`);
    }
  m.sources.length === 0 && problems.push("no sources");
  for (let s of m.sources) isApprovedSourceBase(s.base) || problems.push(`invalid source ${s.id}`);
  return problems;
}
function isApprovedSourceBase(base7) {
  return /^https:\/\/[A-Za-z0-9.-]+(\/[A-Za-z0-9._~/-]*)?$/.test(base7) || /^http:\/\/127\.0\.0\.1:\d{1,5}(\/[A-Za-z0-9._~/-]*)?$/.test(base7);
}
let NODE_PLATFORMS, NODE_FORMATS, PINNED_NODE_VERSION, art2, PINNED_NODE, NODE_MAX_ARCHIVE_BYTES, NODE_REQUIRED_BYTES, NODE_MIN_GLIBC;

    NODE_PLATFORMS = ["linux-x64", "linux-arm64", "darwin-x64", "darwin-arm64"], NODE_FORMATS = ["tar.xz", "tar.gz"], PINNED_NODE_VERSION = "24.22.3", art2 = (platform2, format, sha2566) => ({
      file: nodeArchiveName(PINNED_NODE_VERSION, platform2, format),
      sha256: sha2566,
      sizeBytes: null
    }), PINNED_NODE = {
      version: PINNED_NODE_VERSION,
      minSystemMajor: 18,
      artifacts: {
        "linux-x64": {
          "tar.xz": art2("linux-x64", "tar.xz", "4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb"),
          "tar.gz": art2("linux-x64", "tar.gz", "061ec3e3062115705b56b51fa9cc330ab50d34b6969387d4e4b1a50c6809acc2")
        },
        "linux-arm64": {
          "tar.xz": art2("linux-arm64", "tar.xz", "6e51a2ada00f0011cc266f65d98922b403d7ad88f809ca2aa615a5fe1ce6e86c"),
          "tar.gz": art2("linux-arm64", "tar.gz", "261af2af250dfd7e9f25cf151d1b2713a0adf8f10a9ad116c4947f68627affe8")
        },
        "darwin-x64": {
          "tar.xz": art2("darwin-x64", "tar.xz", "4daeec962855c1a6e66cda398a25037319dc1bbd4a0939188b3547afbbfb6490"),
          "tar.gz": art2("darwin-x64", "tar.gz", "977614af0504c81045e7fd85596dbca0e5f951b96681516dadafedcca8c447f7")
        },
        "darwin-arm64": {
          "tar.xz": art2("darwin-arm64", "tar.xz", "1d64136c8a43d648d1b3bad10797a4c995b1ca032d2bde8799de43b37f058fe5"),
          "tar.gz": art2("darwin-arm64", "tar.gz", "ff6e17d4874b76d272212b908cc020d6e815fba5a6c7eaaa06add725840307fd")
        }
      },
      sources: [
        { id: "nodejs", base: "https://nodejs.org/dist" },
        // Reachable from mainland China (owner-in-us-serves-mainland); same archives, same hashes.
        { id: "npmmirror", base: "https://npmmirror.com/mirrors/node" }
      ]
    }, NODE_MAX_ARCHIVE_BYTES = 160 * 1024 ** 2, NODE_REQUIRED_BYTES = 320 * 1024 ** 2, NODE_MIN_GLIBC = [2, 28];

export { NODE_FORMATS, NODE_MAX_ARCHIVE_BYTES, NODE_MIN_GLIBC, NODE_PLATFORMS, NODE_REQUIRED_BYTES, PINNED_NODE, PINNED_NODE_VERSION, art2, isApprovedSourceBase, isNodePlatform, nodeArchiveName, nodeArchiveUrl, nodeTopDir, validateNodeManifest };
