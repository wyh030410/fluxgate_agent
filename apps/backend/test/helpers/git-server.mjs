// Repositories of a scratch folder over http on 127.0.0.1, through git's own server program. Nothing leaves the computer.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const env = { ...process.env, GIT_CONFIG_GLOBAL: path.join(import.meta.dirname, "no-such-config"), GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid" };
export const git = (cwd, ...args) => execFileSync("git", ["-c", "core.autocrlf=false", ...args], { cwd, env, encoding: "utf8", windowsHide: true }).trim();

/** Makes `dir` a repository (if it is none), commits everything in it and returns the commit. `links`: { path: target }. */
export function commitAll(dir, message = "change", links = {}) {
  if (!fs.existsSync(path.join(dir, ".git"))) git(dir, "init", "-q", "-b", "main");
  git(dir, "add", "-A");
  for (const [at, target] of Object.entries(links)) {
    const id = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: dir, env, input: target, encoding: "utf8", windowsHide: true }).trim();
    git(dir, "update-index", "--add", "--cacheinfo", `120000,${id},${at}`);
  }
  git(dir, "commit", "-q", "--allow-empty", "-m", message);
  return git(dir, "rev-parse", "HEAD");
}
export async function gitServer(root) {
  const requests = [];
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, "http://x");
    requests.push(u.pathname);
    const p = spawn("git", ["http-backend"], { windowsHide: true, env: { ...env, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "safe.directory", GIT_CONFIG_VALUE_0: "*", GIT_PROJECT_ROOT: root, GIT_HTTP_EXPORT_ALL: "1", PATH_INFO: u.pathname, QUERY_STRING: u.search.slice(1), REQUEST_METHOD: q.method, CONTENT_TYPE: q.headers["content-type"] ?? "", HTTP_CONTENT_ENCODING: q.headers["content-encoding"] ?? "", GIT_PROTOCOL: q.headers["git-protocol"] ?? "" } });
    p.on("error", () => { r.writeHead(500); r.end(); });
    p.stdin.on("error", () => {});
    q.pipe(p.stdin);
    let head = Buffer.alloc(0), sent = false;
    p.stdout.on("data", (d) => {
      if (sent) return r.write(d);
      head = Buffer.concat([head, d]);
      const end = head.indexOf("\r\n\r\n");
      if (end < 0) return;
      sent = true;
      const headers = Object.fromEntries(head.subarray(0, end).toString().split("\r\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()])), status = Number(headers.Status?.slice(0, 3) ?? 200);
      delete headers.Status;
      r.writeHead(status, headers);
      r.write(head.subarray(end + 4));
    });
    p.on("close", () => r.end());
  });
  await new Promise((d) => srv.listen(0, "127.0.0.1", d));
  return { url: `http://127.0.0.1:${srv.address().port}`, requests, close: () => (srv.closeAllConnections(), srv.close()) };
}
