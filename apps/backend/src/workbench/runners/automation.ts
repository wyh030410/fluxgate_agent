// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function automationToolAllowed(name40) {
  return AUTOMATION_TOOLS.includes(name40);
}
let AUTOMATION_TOOLS;

    AUTOMATION_TOOLS = ["Read", "Edit", "Write", "MultiEdit", "Glob", "Grep", "TodoWrite"];

export { AUTOMATION_TOOLS, automationToolAllowed };
