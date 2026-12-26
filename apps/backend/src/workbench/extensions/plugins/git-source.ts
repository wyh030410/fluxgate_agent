// Fetches one commit of a repository for the plugin marketplaces. Never with a prompt, without
// hooks, submodules, LFS downloads or links; what arrives is only read, nothing of it runs.
import { execFile } from "node:child_process";
import fs from "node:fs";
import { WorkbenchError } from "../../errors";
import { gitDetail } from "../../worktree/git";
import type { GitRef } from "./marketplace-format";

export interface GitHost { binary(): Promise<{ path: string }>; env(): Record<string, string>; hardeningArgs(): string[] }
export interface GitSourceOptions { git: () => GitHost; proxyEnv?: () => Record<string, string> | null | undefined; log?: (message: string, fields?: unknown) => void; timeoutMs?: number }

const FAILURES: [RegExp, string][] = [
  [/couldn't find remote ref|not our ref|unadvertised object|no such remote ref/i, "marketplace_ref_not_found"],
  [/could not read (?:username|password)|authentication failed|terminal prompts disabled|permission denied|host key verification failed|repository .*not found|does not exist|returned error: (?:401|403|404)/i, "marketplace_not_accessible"],
  [/could not resolve|failed to connect|couldn't connect|timed out|connection|ssl|network|unexpected disconnect|early eof|unable to access/i, "marketplace_unreachable"]
];

export class GitSource {
  constructor(private opts: GitSourceOptions) {}

  private async git(cwd: string, args: string[], net = false): Promise<string> {
    const git = this.opts.git(), bin = await git.binary(), env: Record<string, string | undefined> = { ...git.env(), ...this.opts.proxyEnv?.(), GIT_LFS_SKIP_SMUDGE: "1" };
    // ssh would wait for an answer to its questions on a console that nobody sees.
    if (net && !env.GIT_SSH_COMMAND && !env.GIT_SSH && !await this.ownSshCommand(cwd, env)) env.GIT_SSH_COMMAND = "ssh -oBatchMode=yes -oConnectTimeout=20";
    return new Promise((resolve, reject) => {
      execFile(bin.path, [...git.hardeningArgs(), "-c", "core.symlinks=false", "-c", "core.autocrlf=false", "-c", "protocol.ext.allow=never", ...args], { cwd, env: env as NodeJS.ProcessEnv, timeout: this.opts.timeoutMs ?? 120_000, windowsHide: true, maxBuffer: 64 * 1024 * 1024, encoding: "utf8" }, (err, stdout, stderr) => {
        if (!err) return resolve(stdout);
        const killed = (err as { killed?: boolean }).killed === true;
        this.opts.log?.("git failed", { command: args[0], detail: killed ? "timeout" : gitDetail(String(stderr)) });
        const hint = killed ? "marketplace_unreachable" : FAILURES.find(([re]) => re.test(String(stderr)))?.[1] ?? "marketplace_fetch_failed";
        reject(new WorkbenchError(hint === "marketplace_unreachable" ? "NETWORK_ERROR" : "INVALID_COMMAND", "the repository could not be fetched", { hint }));
      });
    });
  }
  private async ownSshCommand(cwd: string, env: Record<string, string | undefined>): Promise<boolean> {
    const bin = await this.opts.git().binary();
    return new Promise((resolve) => execFile(bin.path, ["config", "--global", "--get", "core.sshCommand"], { cwd, env: env as NodeJS.ProcessEnv, windowsHide: true, timeout: 10_000 }, (err, out) => resolve(!err && !!String(out).trim())));
  }
  /** Puts the files of one commit into `dest` (a new folder) and returns the commit. */
  async download(src: GitRef, dest: string): Promise<string> {
    fs.mkdirSync(dest, { recursive: true });
    await this.git(dest, ["init", "--quiet"]);
    await this.git(dest, ["fetch", "--quiet", "--depth", "1", "--no-tags", "--no-recurse-submodules", "--", src.url, src.sha ?? src.ref ?? "HEAD"], true);
    await this.git(dest, ["checkout", "--quiet", "--detach", "FETCH_HEAD"]);
    const commit = (await this.git(dest, ["rev-parse", "HEAD"])).trim();
    if (src.sha && commit !== src.sha) throw new WorkbenchError("INVALID_COMMAND", "the repository answered with another commit", { hint: "marketplace_ref_not_found" });
    return commit;
  }
  /** The commit a branch or tag (or the default branch) points to now, without fetching it. Null: cannot be told. */
  async head(src: GitRef, cwd: string): Promise<string | null> {
    const lines = (await this.git(cwd, ["ls-remote", "--quiet", "--", src.url, ...src.ref ? [src.ref, `${src.ref}^{}`] : ["HEAD"]], true)).split("\n").map((l) => l.trim().split(/\s+/)), of = (name: string) => lines.find((l) => l[1] === name)?.[0];
    // The order in which git itself reads a name when it fetches.
    return (src.ref ? of(`refs/tags/${src.ref}^{}`) ?? of(`refs/tags/${src.ref}`) ?? of(`refs/heads/${src.ref}`) : of("HEAD")) ?? null;
  }
  /** Links are checked out as small text files; a plugin that has any is refused like one from a folder. */
  async hasLinks(repo: string, sub: string | null): Promise<boolean> {
    const list = await this.git(repo, ["ls-tree", "-r", "-z", "HEAD", ...sub ? ["--", sub] : []]);
    return list.split("\0").some((line) => line.startsWith("120000 "));
  }
}
