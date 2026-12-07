// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var CLI_FLAG_HELP = [
  {
    flag: "--model, -m",
    uiEquivalent: "Session bar \u2192 model selector (bottom-right of the input area)",
    available: !0
  },
  {
    flag: "--resume, --continue, -r, -c",
    uiEquivalent: "/resume command in the input box \u2192 search and resume a CLI session",
    available: !0
  },
  {
    flag: "--permission-mode",
    uiEquivalent: "Session bar \u2192 permission mode selector (default / acceptEdits / plan / bypass)",
    available: !0
  },
  {
    flag: "--dangerously-skip-permissions (bypass)",
    uiEquivalent: 'Session bar \u2192 permission mode \u2192 "Bypass permissions" (requires the account setting to be enabled first)',
    available: !0
  },
  {
    flag: "--add-dir",
    uiEquivalent: "Session settings \u2192 Additional directories",
    available: !0
  },
  {
    flag: "--verbose",
    uiEquivalent: 'Transcript view \u2192 "Verbose" mode (shows all tool calls and thinking)',
    available: !0
  },
  {
    flag: "--thinking",
    uiEquivalent: "Session bar \u2192 thinking / effort level selector",
    available: !0
  },
  {
    flag: "--output-format, --print, -p",
    uiEquivalent: "(not available \u2014 non-interactive scripting mode does not apply to the workbench)",
    available: !1,
    note: "The workbench is an interactive tool; use the CLI directly for scripting."
  },
  {
    flag: "--allowedTools / --disallowedTools",
    uiEquivalent: "(not available as a session-level UI; use the per-request approval system instead)",
    available: !1,
    note: "The permission approval cards let you allow or deny each tool call with the same fine-grained control."
  }
];
function searchFlagHelp(query) {
  let q10 = query.trim().toLowerCase();
  return q10 ? CLI_FLAG_HELP.filter(
    (e10) => e10.flag.toLowerCase().includes(q10) || e10.uiEquivalent.toLowerCase().includes(q10)
  ) : [...CLI_FLAG_HELP];
}

export { CLI_FLAG_HELP, searchFlagHelp };
