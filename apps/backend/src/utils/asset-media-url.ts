// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var ASSET_MEDIA_PREFIX = "/static-asset";
function libraryFileUrl(library, sha2566) {
  return `${ASSET_MEDIA_PREFIX}/library/${encodeURIComponent(library)}/${sha2566}`;
}
function myAssetFileUrl(id) {
  return `${ASSET_MEDIA_PREFIX}/mine/${id}/file`;
}
function myAssetThumbUrl(id) {
  return `${ASSET_MEDIA_PREFIX}/mine/${id}/thumb`;
}

export { ASSET_MEDIA_PREFIX, libraryFileUrl, myAssetFileUrl, myAssetThumbUrl };
