// Project pages for the browser pane: preview_navigate "index.html" opens the file from a read-only loopback server,
// so that Claude can look at it and use it like any local page. `file:` addresses stay refused.
//
// One server per session (its own origin), started when first needed, on 127.0.0.1 only. Every address carries a random
// token. What it serves follows the preview pane (apps/desktop/src/workbench/preview-protocol.ts): only web file types
// inside the session folder after links are resolved, never .git, .claude, .env and source maps.
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalizeLocalPath } from "../canonical-path";

const PAGE_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".bmp": "image/bmp", ".avif": "image/avif",
  ".mp4": "video/mp4", ".m4v": "video/mp4", ".webm": "video/webm", ".ogg": "video/ogg", ".ogv": "video/ogg", ".mov": "video/quicktime"
};
/** Only as part of a page. */
const PART_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".cjs": "text/javascript; charset=utf-8",
  ".ico": "image/x-icon", ".pdf": "application/pdf", ".mp3": "audio/mpeg", ".wav": "audio/wav",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".eot": "application/vnd.ms-fontobject"
};

export class ProjectFileError extends Error {}

function blocked(relative: string): boolean {
  const segments = relative.toLowerCase().split(/[\\/]+/).filter(Boolean);
  return segments.length === 0 || segments.some((s) => s === ".git" || s === ".claude" || s === ".env" || s.startsWith(".env.")) || segments[segments.length - 1] === ".mcp.json" || relative.toLowerCase().endsWith(".map");
}

/** The real file behind a path given relative to `root` (or an absolute one inside it); throws ProjectFileError. */
export function resolveProjectFile(root: string, asked: string): { real: string; relative: string; size: number } {
  const refuse = () => new ProjectFileError("Only files inside the session folder can be opened, and not .git, .claude or .env.");
  const absolute = path.resolve(root, asked);
  let real: string, realRoot: string;
  try {
    // Refuses device names, alternate streams and the like.
    real = canonicalizeLocalPath(absolute);
    realRoot = canonicalizeLocalPath(root);
  } catch {
    throw refuse();
  }
  const relative = path.relative(realRoot, real);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative) || blocked(relative) || blocked(path.relative(path.resolve(root), absolute))) throw refuse();
  const stat = fs.statSync(real, { throwIfNoEntry: false });
  if (!stat?.isFile()) throw new ProjectFileError(`There is no file ${asked} in the session folder.`);
  return { real, relative: relative.split(path.sep).join("/"), size: stat.size };
}

/** What preview_navigate was given, when it names a file and not a web address: the path and its "?…#…". */
export function projectPathOf(target: string): { file: string; suffix: string } | null {
  let file = target, suffix = "";
  if (/^file:/i.test(target)) {
    try {
      const url = new URL(target);
      suffix = url.search + url.hash;
      url.search = url.hash = "";
      file = fileURLToPath(url);
    } catch {
      return null;
    }
  } else {
    if (/^[a-z][a-z0-9+.-]+:/i.test(target) || /^[\\/]{2}/.test(target)) return null;
    const cut = target.search(/[?#]/);
    if (cut >= 0) [file, suffix] = [target.slice(0, cut), target.slice(cut)];
  }
  return file ? { file, suffix } : null;
}

interface Site { root: string; token: string; origin: string; server: http.Server }

export class ProjectFiles {
  private readonly sites = new Map<string, Promise<Site>>();

  /** Address of a project file for the browser pane of this session. */
  async open(sessionId: string, root: string, target: { file: string; suffix: string }): Promise<string> {
    const { relative } = resolveProjectFile(root, target.file);
    if (!PAGE_TYPES[path.extname(relative).toLowerCase()])
      throw new ProjectFileError("Only HTML pages, images and videos of the project can be opened in the browser pane.");
    let starting = this.sites.get(sessionId);
    if (starting && (await starting.catch(() => null))?.root !== root) {
      await this.close(sessionId);
      starting = undefined;
    }
    if (!starting) {
      starting = this.listen(root);
      this.sites.set(sessionId, starting);
      starting.catch(() => this.sites.delete(sessionId));
    }
    const site = await starting;
    return `${site.origin}/${site.token}/${relative.split("/").map(encodeURIComponent).join("/")}${target.suffix}`;
  }

  /** Whether `url` is a page of this session's project. */
  async owns(sessionId: string, url: string | null): Promise<boolean> {
    const site = await this.sites.get(sessionId)?.catch(() => null);
    return !!site && !!url?.startsWith(`${site.origin}/${site.token}/`);
  }

  async close(sessionId: string): Promise<void> {
    const site = await this.sites.get(sessionId)?.catch(() => null);
    this.sites.delete(sessionId);
    site?.server.closeAllConnections();
    site?.server.close();
  }

  async dispose(): Promise<void> {
    await Promise.all([...this.sites.keys()].map((id) => this.close(id)));
  }

  private listen(root: string): Promise<Site> {
    const token = randomBytes(24).toString("hex");
    const server = http.createServer((req, res) => {
      try {
        this.serve(root, token, req, res);
      } catch {
        if (!res.headersSent) res.writeHead(404);
        res.end();
      }
    });
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        server.unref();
        resolve({ root, token, server, origin: `http://127.0.0.1:${(server.address() as { port: number }).port}` });
      });
    });
  }

  private serve(root: string, token: string, req: http.IncomingMessage, res: http.ServerResponse) {
    const plain = (status: number) => void res.writeHead(status, { "content-type": "text/plain" }).end();
    // Another host name means that a site points its own name at this computer.
    if (req.headers.host !== `127.0.0.1:${req.socket.localPort}`) return plain(403);
    if (req.method !== "GET" && req.method !== "HEAD") return plain(405);
    const pathname = decodeURIComponent((req.url ?? "").split(/[?#]/, 1)[0]);
    if (!pathname.startsWith(`/${token}/`)) return plain(404);
    const asked = pathname.slice(token.length + 2);
    if (!asked || /[\0:]/.test(asked) || asked.split(/[\\/]/).includes("..") || /^[\\/]/.test(asked)) return plain(404);
    const file = resolveProjectFile(root, asked);
    const ext = path.extname(file.real).toLowerCase(), type = PAGE_TYPES[ext] ?? PART_TYPES[ext];
    if (!type) return plain(404);
    const headers: Record<string, string | number> = {
      "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff", "accept-ranges": "bytes",
      // The address holds the token: other sites learn neither it nor the files.
      "referrer-policy": "same-origin", "cross-origin-resource-policy": "same-origin"
    };
    let start = 0, end = file.size - 1, status = 200;
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
    if (range) {
      start = Number(range[1]);
      end = range[2] ? Math.min(Number(range[2]), end) : end;
      if (start > end) return void res.writeHead(416, { "content-range": `bytes */${file.size}` }).end();
      status = 206;
      headers["content-range"] = `bytes ${start}-${end}/${file.size}`;
    }
    res.writeHead(status, { ...headers, "content-length": end - start + 1 });
    if (req.method === "HEAD" || file.size === 0) return void res.end();
    fs.createReadStream(file.real, { start, end }).on("error", () => res.destroy()).pipe(res);
  }
}
