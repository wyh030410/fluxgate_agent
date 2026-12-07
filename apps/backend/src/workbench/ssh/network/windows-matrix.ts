// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function findWindowsEntry(arch, shell3) {
  return WINDOWS_REMOTE_MATRIX.find((e10) => e10.arch === arch && e10.shell === shell3) ?? null;
}
function testedEntries() {
  return WINDOWS_REMOTE_MATRIX.filter((e10) => e10.tested);
}
function testedSupportedEntries() {
  return WINDOWS_REMOTE_MATRIX.filter((e10) => e10.tested && e10.status !== "untested");
}
let COMMON_WINDOWS_LIMITATIONS, WINDOWS_REMOTE_MATRIX, WINDOWS_REMOTE_NOTES;

    COMMON_WINDOWS_LIMITATIONS = [
      "No native sandbox: the remote engine runs as the SSH user without OS-level isolation.",
      'Windows-illegal file names: plugin/skill files must not use reserved names (CON, PRN, AUX, NUL, COM1\u2013COM9, LPT1\u2013LPT9) or characters <>:"|?*; a trailing dot or space in a name is also illegal.',
      "Default remote worktree path is C:\\Users\\<user>\\worktrees (not ~/worktrees); set it explicitly in the connection."
    ], WINDOWS_REMOTE_MATRIX = [
      // ── x64 / cmd ───────────────────────────────────────────────────────────────────────────────
      {
        arch: "x64",
        shell: "cmd",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "cmd.exe terminal: no POSIX command set; the engine's Bash tool requires Git for Windows on PATH.",
          "cmd.exe does not support job control, background processes (& operator), or many POSIX utilities.",
          "Line endings in scripts may need explicit \\r\\n handling; heredocs are not supported."
        ]
      },
      // ── x64 / powershell51 ──────────────────────────────────────────────────────────────────────
      {
        arch: "x64",
        shell: "powershell51",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "PowerShell 5.1 terminal: the engine's Bash tool requires Git for Windows on PATH to run POSIX commands.",
          "PowerShell uses different path separators (\\) and quoting rules; shell scripts must be adapted.",
          "ExecutionPolicy may block unsigned scripts; must be set to RemoteSigned or Bypass."
        ]
      },
      // ── x64 / git_bash ─────────────────────────────────────────────────────────────────────────
      {
        arch: "x64",
        shell: "git_bash",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "Git Bash (MSYS2) provides a POSIX shell and standard Unix utilities; the engine's Bash tool works.",
          "Git for Windows must be installed with git.exe on PATH.",
          "Some POSIX system calls (fork, signals, /dev/fd) have MSYS2 compatibility shims; edge cases may differ from Linux.",
          "File paths: Git Bash mounts C: as /c/; the engine must use Windows paths for Windows-native tools."
        ]
      },
      // ── arm64 / cmd ─────────────────────────────────────────────────────────────────────────────
      {
        arch: "arm64",
        shell: "cmd",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "cmd.exe terminal: no POSIX command set; the engine's Bash tool requires Git for Windows on PATH.",
          "Windows on ARM64: x64 Git for Windows runs under emulation; a native ARM64 Git for Windows build is preferred.",
          "cmd.exe does not support job control, background processes (& operator), or many POSIX utilities."
        ]
      },
      // ── arm64 / powershell51 ────────────────────────────────────────────────────────────────────
      {
        arch: "arm64",
        shell: "powershell51",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "PowerShell 5.1 terminal: the engine's Bash tool requires Git for Windows on PATH.",
          "Windows on ARM64: PowerShell 5.1 runs as x64 under emulation on some builds; prefer PowerShell 7+ (pwsh) if available.",
          "ExecutionPolicy may block unsigned scripts; must be set to RemoteSigned or Bypass."
        ]
      },
      // ── arm64 / git_bash ────────────────────────────────────────────────────────────────────────
      {
        arch: "arm64",
        shell: "git_bash",
        tested: !1,
        status: "untested",
        limitations: [
          ...COMMON_WINDOWS_LIMITATIONS,
          "Git Bash (MSYS2) provides a POSIX shell and standard Unix utilities; the engine's Bash tool works.",
          "Windows on ARM64: use the native ARM64 Git for Windows build; x64 builds run under emulation.",
          "Some POSIX system calls (fork, signals, /dev/fd) have MSYS2 compatibility shims; edge cases may differ from Linux."
        ]
      }
    ], WINDOWS_REMOTE_NOTES = [
      {
        environment: "WSL 2",
        note: "WSL 2 runs a Linux kernel; use the W5-WSL connection path, not the Windows matrix."
      },
      {
        environment: "Azure VM (Windows)",
        note: "Azure Windows VMs follow the same arch \xD7 shell rules. NSG rules must allow port 22. Azure Bastion avoids opening port 22."
      },
      {
        environment: "AWS EC2 (Windows)",
        note: "EC2 Windows AMIs follow the same arch \xD7 shell rules. Security Groups must allow port 22. AWS SSM Session Manager avoids opening port 22."
      }
    ];

export { COMMON_WINDOWS_LIMITATIONS, WINDOWS_REMOTE_MATRIX, WINDOWS_REMOTE_NOTES, findWindowsEntry, testedEntries, testedSupportedEntries };
