// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { FILE_SEARCH_LIMIT_MAX, rankFiles, withFolders, workspaceEntries } from "../../workbench/workspace/search";
import { Hono } from "hono";

function filesQueryRoutes(deps) {
  let app36 = new Hono(), open2 = (c10) => deps.workspace(deps.accountId(), c10.req.query("projectId") ?? "", c10.req.query("sessionId") || null);
  return app36.get("/files", async (c10) => {
    try {
      let query = c10.req.query("query"), folderHandle = c10.req.query("folderHandle");
      // A folder the user has just chosen for a new session has no project yet: its signed handle stands for it.
      let workspace = query !== void 0 && folderHandle ? { kind: "local", realRoot: await deps.service().authorizeFolder(deps.accountId(), { folderHandle }) } : await open2(c10);
      if (query !== void 0) {
        // The `@` menu: ranked search over the whole project, so a file of a large repository is found too.
        let limit = Math.max(1, Math.min(Math.floor(Number(c10.req.query("limit"))) || 50, FILE_SEARCH_LIMIT_MAX)), entries;
        if (workspace.kind === "local") entries = await workspaceEntries(workspace.realRoot, deps.searchGit ? await deps.searchGit(deps.accountId(), workspace.realRoot) : null);
        else entries = withFolders((await workspace.list("", { recursive: !0, limit: 1e4 })).filter((f) => f.type === "file").map((f) => f.path));
        return c10.json({ ok: !0, data: rankFiles(entries, query.slice(0, 200), limit) });
      }
      return c10.json({ ok: !0, data: await workspace.list(c10.req.query("path") ?? "", { recursive: c10.req.query("recursive") === "1", limit: Number(c10.req.query("limit") || 1e3) }) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/files/stat", async (c10) => {
    try {
      let workspace = await open2(c10);
      return c10.json({ ok: !0, data: await workspace.stat(c10.req.query("path") ?? "") });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { filesQueryRoutes };
