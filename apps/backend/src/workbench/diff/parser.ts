// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash14 } from "node:crypto";
import { createTwoFilesPatch, structuredPatch } from "diff";
function getFileLang(filePath) {
  if (!filePath || filePath === "/dev/null") return null;
  let ext = filePath.split(".").pop()?.toLowerCase() || "";
  return LANG_MAP[ext] || ext || null;
}
function computeDiffVersion(input2) {
  let hash2 = createHash14("sha256");
  if (Array.isArray(input2))
    for (let part of input2)
      hash2.update(part), hash2.update("\0");
  else
    hash2.update(input2);
  return hash2.digest("hex").slice(0, 16);
}
function detectBinaryMime(filePath, buffer) {
  let ext = (filePath.split(".").pop() || "").toLowerCase(), extMime = BINARY_EXT_MIMES[ext] ?? null;
  if (!buffer || buffer.length === 0)
    return extMime ? { isBinary: !0, mimeType: extMime } : { isBinary: !1, mimeType: null };
  if (buffer.length >= 8 && buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71)
    return { isBinary: !0, mimeType: "image/png" };
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255)
    return { isBinary: !0, mimeType: "image/jpeg" };
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "GIF8")
    return { isBinary: !0, mimeType: "image/gif" };
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-")
    return { isBinary: !0, mimeType: "application/pdf" };
  if (buffer.length >= 4 && buffer[0] === 80 && buffer[1] === 75 && (buffer[2] === 3 || buffer[2] === 5))
    return { isBinary: !0, mimeType: extMime ?? "application/zip" };
  if (buffer.length >= 4 && buffer[0] === 0 && buffer[1] === 97 && buffer[2] === 115 && buffer[3] === 109)
    return { isBinary: !0, mimeType: "application/wasm" };
  let checkLen = Math.min(buffer.length, BINARY_CHECK_SIZE);
  for (let i = 0; i < checkLen; i++)
    if (buffer[i] === 0)
      return { isBinary: !0, mimeType: extMime ?? "application/octet-stream" };
  return extMime ? { isBinary: !0, mimeType: extMime } : { isBinary: !1, mimeType: null };
}
function buildFileDiffFromContents(opts) {
  let path107 = opts.path.replace(/\\/g, "/"), oldRel = (opts.oldPath ?? path107).replace(/\\/g, "/"), isNewFile = opts.status === "added" || opts.status === "untracked" || opts.originalBuffer === null, isDeletedFile = opts.status === "deleted" || opts.modifiedBuffer === null, oldPath = isNewFile ? "/dev/null" : oldRel, newPath = isDeletedFile ? "/dev/null" : path107, key = `${oldPath}->${newPath}`, fileLang = getFileLang(path107), origBin = detectBinaryMime(oldRel, opts.originalBuffer), modBin = detectBinaryMime(path107, opts.modifiedBuffer);
  if (origBin.isBinary || modBin.isBinary) {
    let binaryMimeType = modBin.mimeType ?? origBin.mimeType ?? "application/octet-stream", binarySize = opts.modifiedBuffer?.length ?? opts.originalBuffer?.length ?? 0, diffText2 = [
      `diff --git a/${oldRel} b/${path107}`,
      `Binary files ${isNewFile ? "/dev/null" : `a/${oldRel}`} and ${isDeletedFile ? "/dev/null" : `b/${path107}`} differ`
    ].join(`
`), diffVersion2 = computeDiffVersion([
      path107,
      opts.status,
      "binary",
      opts.originalBuffer ?? Buffer.alloc(0),
      opts.modifiedBuffer ?? Buffer.alloc(0)
    ]);
    return {
      key,
      path: path107,
      oldPath,
      newPath,
      status: opts.status,
      diffText: diffText2,
      diffVersion: diffVersion2,
      isBinary: !0,
      binaryMimeType,
      binarySize,
      additions: 0,
      deletions: 0,
      isValid: !0,
      fileLang,
      isNewFile,
      isDeletedFile,
      externallyDeleted: opts.externallyDeleted ?? !1,
      hunks: []
    };
  }
  let origText = (opts.originalBuffer ? opts.originalBuffer.toString("utf8") : "").replace(/\r\n/g, `
`), modText = (opts.modifiedBuffer ? opts.modifiedBuffer.toString("utf8") : "").replace(/\r\n/g, `
`), context2 = opts.contextLines ?? 3, patch = structuredPatch(
    isNewFile ? "/dev/null" : `a/${oldRel}`,
    isDeletedFile ? "/dev/null" : `b/${path107}`,
    origText,
    modText,
    "",
    "",
    { context: context2 }
  ), hunks = [], additions = 0, deletions = 0;
  for (let h of patch.hunks) {
    let header5 = `@@ -${h.oldStart},${h.oldLines} +${h.newStart},${h.newLines} @@`, oldLine = h.oldStart, newLine = h.newStart, lines = [];
    for (let rawLine of h.lines) {
      if (rawLine.startsWith("\\ No newline at end of file")) continue;
      let prefix = rawLine[0], content = rawLine.slice(1);
      prefix === "+" ? (lines.push({
        type: "add",
        content,
        oldLineNumber: null,
        newLineNumber: newLine,
        commentSide: "new",
        commentLineNumber: newLine
      }), newLine += 1, additions += 1) : prefix === "-" ? (lines.push({
        type: "del",
        content,
        oldLineNumber: oldLine,
        newLineNumber: null,
        commentSide: "old",
        commentLineNumber: oldLine
      }), oldLine += 1, deletions += 1) : (lines.push({
        type: "context",
        content,
        oldLineNumber: oldLine,
        newLineNumber: newLine,
        commentSide: "new",
        commentLineNumber: newLine
      }), oldLine += 1, newLine += 1);
    }
    hunks.push({
      header: header5,
      oldStart: h.oldStart,
      oldLines: h.oldLines,
      newStart: h.newStart,
      newLines: h.newLines,
      lines
    });
  }
  let bodyLines = createTwoFilesPatch(
    isNewFile ? "/dev/null" : `a/${oldRel}`,
    isDeletedFile ? "/dev/null" : `b/${path107}`,
    origText,
    modText,
    "",
    "",
    { context: context2 }
  ).split(`
`).filter((_11, idx) => idx > 1), diffText = [`diff --git a/${oldRel} b/${path107}`, ...bodyLines].join(`
`).trim(), diffVersion = computeDiffVersion([path107, opts.status, origText, modText]);
  return {
    key,
    path: path107,
    oldPath,
    newPath,
    status: opts.status,
    diffText,
    diffVersion,
    isBinary: !1,
    binaryMimeType: null,
    binarySize: null,
    additions,
    deletions,
    isValid: hunks.length > 0 || origText === modText,
    fileLang,
    isNewFile,
    isDeletedFile,
    externallyDeleted: opts.externallyDeleted ?? !1,
    hunks
  };
}
function findDiffLine(hunks, side2, lineNumber) {
  for (let hunk of hunks)
    for (let line of hunk.lines)
      if ((side2 === "old" ? line.oldLineNumber : line.newLineNumber) === lineNumber)
        return { line, hunkHeader: hunk.header };
  return null;
}
function findSuggestedLine(hunks, lineContent, preferredSide, originalLineNumber, diffVersion) {
  let trimmed = lineContent.trim();
  if (!trimmed) return null;
  let candidates = [];
  for (let hunk of hunks)
    for (let line of hunk.lines) {
      if (line.content.trim() !== trimmed) continue;
      let side2 = preferredSide === "old" && line.oldLineNumber !== null ? "old" : line.newLineNumber !== null ? "new" : "old", num2 = side2 === "old" ? line.oldLineNumber : line.newLineNumber;
      num2 !== null && candidates.push({
        side: side2,
        lineNumber: num2,
        lineContent: line.content,
        distance: Math.abs(num2 - originalLineNumber) + (side2 === preferredSide ? 0 : 1e3)
      });
    }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.distance - b.distance);
  let best = candidates[0];
  return {
    side: best.side,
    lineNumber: best.lineNumber,
    lineContent: best.lineContent,
    diffVersion
  };
}
function reconcileCommentWithFile(comment, currentFile) {
  if (comment.status === "submitted")
    return { ...comment, staleReason: null, suggestedLine: null };
  if (!currentFile)
    return {
      ...comment,
      status: "stale",
      staleReason: "file_unchanged",
      suggestedLine: null
    };
  if (currentFile.isDeletedFile && comment.side === "new")
    return {
      ...comment,
      status: "stale",
      staleReason: "file_deleted",
      suggestedLine: findSuggestedLine(currentFile.hunks, comment.lineContent, "old", comment.lineNumber, currentFile.diffVersion)
    };
  let found = findDiffLine(currentFile.hunks, comment.side, comment.lineNumber);
  if (comment.diffVersion === currentFile.diffVersion && found)
    return {
      ...comment,
      status: "draft",
      staleReason: null,
      suggestedLine: null
    };
  if (found && comment.lineContent.trim().length > 0 && found.line.content.trim() === comment.lineContent.trim() && comment.diffVersion === currentFile.diffVersion)
    return { ...comment, status: "draft", staleReason: null, suggestedLine: null };
  let suggested = findSuggestedLine(
    currentFile.hunks,
    comment.lineContent,
    comment.side,
    comment.lineNumber,
    currentFile.diffVersion
  );
  return {
    ...comment,
    status: "stale",
    staleReason: suggested ? "line_moved" : "line_changed",
    suggestedLine: suggested
  };
}
let BINARY_CHECK_SIZE, LANG_MAP, BINARY_EXT_MIMES;

    BINARY_CHECK_SIZE = 8192, LANG_MAP = {
      ts: "typescript",
      tsx: "typescript",
      js: "javascript",
      jsx: "javascript",
      mjs: "javascript",
      cjs: "javascript",
      css: "css",
      scss: "scss",
      less: "less",
      json: "json",
      md: "markdown",
      mdx: "markdown",
      html: "html",
      htm: "html",
      xml: "xml",
      svg: "xml",
      yaml: "yaml",
      yml: "yaml",
      py: "python",
      rb: "ruby",
      rs: "rust",
      go: "go",
      java: "java",
      kt: "kotlin",
      swift: "swift",
      c: "c",
      cpp: "cpp",
      h: "c",
      hpp: "cpp",
      cs: "csharp",
      php: "php",
      sh: "bash",
      bash: "bash",
      zsh: "bash",
      sql: "sql",
      graphql: "graphql",
      gql: "graphql",
      vue: "vue",
      svelte: "svelte"
    }, BINARY_EXT_MIMES = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      webp: "image/webp",
      ico: "image/x-icon",
      bmp: "image/bmp",
      pdf: "application/pdf",
      zip: "application/zip",
      gz: "application/gzip",
      tar: "application/x-tar",
      "7z": "application/x-7z-compressed",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      mp4: "video/mp4",
      webm: "video/webm",
      mov: "video/quicktime",
      woff: "font/woff",
      woff2: "font/woff2",
      ttf: "font/ttf",
      otf: "font/otf",
      wasm: "application/wasm",
      exe: "application/vnd.microsoft.portable-executable",
      dll: "application/vnd.microsoft.portable-executable",
      sqlite: "application/vnd.sqlite3",
      db: "application/vnd.sqlite3"
    };

export { BINARY_CHECK_SIZE, BINARY_EXT_MIMES, LANG_MAP, buildFileDiffFromContents, computeDiffVersion, detectBinaryMime, findDiffLine, findSuggestedLine, getFileLang, reconcileCommentWithFile };
