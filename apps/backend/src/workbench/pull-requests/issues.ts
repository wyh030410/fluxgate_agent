// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { gitCommand } from "../worktree/git";
import { ghChildEnv } from "./gh";

import { execFile as execFile7 } from "node:child_process";
import { promisify as promisify4 } from "node:util";
async function defaultIssuesExec(cmd, args, cwd, timeoutMs, maxBuffer) {
  let { stdout, stderr } = await execFileAsync4(cmd === "git" ? await gitCommand() : cmd, [...args], {
    cwd,
    timeout: timeoutMs,
    maxBuffer,
    env: ghChildEnv(),
    windowsHide: !0,
    encoding: "utf8"
  });
  return { stdout: stdout ?? "", stderr: stderr ?? "" };
}
function extractGithubRemoteUrl(gitRemoteOutput) {
  for (let line of gitRemoteOutput.split(/\r?\n/)) {
    let match2 = line.match(GITHUB_REMOTE_RE);
    if (match2) return match2[0].replace(/\.git$/, "");
  }
  return null;
}
let execFileAsync4, GITHUB_ISSUE_LIMIT, GITHUB_ISSUE_BODY_MAX, GITHUB_ISSUES_TIMEOUT_MS, GITHUB_ISSUES_MAX_BUFFER, GITHUB_REMOTE_RE, GithubIssuesService;


    execFileAsync4 = promisify4(execFile7), GITHUB_ISSUE_LIMIT = 30, GITHUB_ISSUE_BODY_MAX = 8e3, GITHUB_ISSUES_TIMEOUT_MS = 15e3, GITHUB_ISSUES_MAX_BUFFER = 2 * 1024 * 1024;
    GITHUB_REMOTE_RE = /(?:https?:\/\/|ssh:\/\/git@|git@)(?:[^@\s/]+@)?github\.com[:/][^\s]+/i;
    GithubIssuesService = class {
      exec;
      constructor(options4 = {}) {
        this.exec = options4.exec ?? defaultIssuesExec;
      }
      async status(cwd) {
        let remoteOutput = "";
        try {
          remoteOutput = (await this.exec("git", ["remote", "-v"], cwd, 5e3, 262144)).stdout;
        } catch {
          return { available: !1, reason: "not_github_repo", remoteUrl: null };
        }
        let remoteUrl = extractGithubRemoteUrl(remoteOutput);
        if (!remoteUrl)
          return { available: !1, reason: "not_github_repo", remoteUrl: null };
        try {
          await this.exec("gh", ["--version"], cwd, 5e3, 64 * 1024);
        } catch {
          return { available: !1, reason: "gh_unavailable", remoteUrl };
        }
        try {
          await this.exec("gh", ["auth", "status"], cwd, 5e3, 128 * 1024);
        } catch {
          return { available: !1, reason: "gh_not_authenticated", remoteUrl };
        }
        return { available: !0, reason: null, remoteUrl };
      }
      async listOpenIssues(cwd, query) {
        let status2 = await this.status(cwd);
        if (!status2.available) return { status: status2, issues: [] };
        let stdout = "";
        try {
          stdout = (await this.exec(
            "gh",
            ["issue", "list", "--state", "open", "--limit", String(GITHUB_ISSUE_LIMIT), "--json", "number,title,url,body"],
            cwd,
            GITHUB_ISSUES_TIMEOUT_MS,
            GITHUB_ISSUES_MAX_BUFFER
          )).stdout;
        } catch (err) {
          let e10 = err;
          throw e10?.killed || e10?.signal === "SIGTERM" || /timed?\s*out/i.test(String(e10?.message ?? "")) ? new WorkbenchError("NETWORK_ERROR", "GitHub CLI timed out while loading issues", { hint: "gh_timeout" }) : new WorkbenchError("NETWORK_ERROR", "Failed to list GitHub issues", { hint: "gh_failed", detail: String(e10?.message ?? "unknown").slice(0, 200) });
        }
        let raw2;
        try {
          raw2 = JSON.parse(stdout);
        } catch {
          throw new WorkbenchError("INTERNAL", "Invalid JSON returned by GitHub CLI", { hint: "invalid_json" });
        }
        if (!Array.isArray(raw2))
          throw new WorkbenchError("INTERNAL", "Unexpected response shape from GitHub CLI", { hint: "invalid_shape" });
        let items = [];
        for (let entry2 of raw2.slice(0, GITHUB_ISSUE_LIMIT)) {
          if (!entry2 || typeof entry2 != "object") continue;
          let row = entry2, num2 = typeof row.number == "number" && Number.isInteger(row.number) && row.number > 0 ? row.number : null, title2 = typeof row.title == "string" ? row.title.trim() : "", url2 = typeof row.url == "string" ? row.url.trim() : "";
          if (num2 === null || !title2 || !url2) continue;
          let fullBody = typeof row.body == "string" ? row.body : "", bodyTruncated = fullBody.length > GITHUB_ISSUE_BODY_MAX;
          items.push({
            number: num2,
            title: title2,
            url: url2,
            body: bodyTruncated ? fullBody.slice(0, GITHUB_ISSUE_BODY_MAX) : fullBody,
            bodyTruncated
          });
        }
        let q10 = query?.trim().toLowerCase() ?? "", filtered = q10 ? items.filter((item) => `#${item.number}`.includes(q10) || item.title.toLowerCase().includes(q10) || item.body.toLowerCase().includes(q10)) : items;
        return { status: status2, issues: filtered };
      }
    };

export { GITHUB_ISSUES_MAX_BUFFER, GITHUB_ISSUES_TIMEOUT_MS, GITHUB_ISSUE_BODY_MAX, GITHUB_ISSUE_LIMIT, GITHUB_REMOTE_RE, GithubIssuesService, defaultIssuesExec, execFileAsync4, extractGithubRemoteUrl };
