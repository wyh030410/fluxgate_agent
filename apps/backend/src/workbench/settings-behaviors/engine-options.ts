// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { OUTPUT_STYLE_CHOICES as OUTPUT_STYLE_CHOICES2, outputStyleCheck } from "../contracts/settings";

import { createHash as createHash28 } from "node:crypto";
import fs71 from "node:fs";
import path86 from "node:path";
function isOutputStyleChoice(value) {
  return outputStyleCheck(value, "$") === null;
}
function customStyleName(text9) {
  return `fluxgate-custom-${createHash28("sha256").update(text9, "utf8").digest("hex").slice(0, 12)}`;
}
function customStyleFileContent(name40, text9) {
  return [
    "---",
    `name: ${name40}`,
    "description: Custom output style written by the user in the workbench settings",
    // Keep Claude Code's coding instructions: the workbench is a coding agent first.
    "keep-coding-instructions: true",
    "---",
    "",
    text9.trim(),
    ""
  ].join(`
`);
}
function ensureCustomOutputStyle(configDir, text9) {
  let body6 = text9.trim().slice(0, CUSTOM_STYLE_MAX), name40 = customStyleName(body6), dir = path86.join(configDir, OUTPUT_STYLES_DIR), file4 = path86.join(dir, `${name40}.md`);
  if (!fs71.existsSync(file4)) {
    fs71.mkdirSync(dir, { recursive: !0 });
    let tmp = `${file4}.${process.pid}.tmp`;
    fs71.writeFileSync(tmp, customStyleFileContent(name40, body6), "utf8"), fs71.renameSync(tmp, file4);
  }
  return name40;
}
function engineOptionsFor(input2) {
  let disallowedTools = input2.dynamicWorkflows ? [] : [...DYNAMIC_WORKFLOW_TOOLS], outputStyle = null, { choice: choice3, customText } = input2.outputStyle;
  return choice3.startsWith("style:") ? outputStyle = choice3.slice(6) : choice3 !== "default" && ENGINE_OUTPUT_STYLE_NAMES[choice3] ? outputStyle = ENGINE_OUTPUT_STYLE_NAMES[choice3] : choice3 === "custom" && customText && customText.trim() && (outputStyle = ensureCustomOutputStyle(input2.configDir, customText)), { disallowedTools, outputStyle };
}
let ENGINE_OUTPUT_STYLE_NAMES, DYNAMIC_WORKFLOW_TOOLS, OUTPUT_STYLES_DIR, CUSTOM_STYLE_MAX;

    ENGINE_OUTPUT_STYLE_NAMES = {
      default: "default",
      proactive: "Proactive",
      concise: "Concise",
      explanatory: "Explanatory",
      learning: "Learning"
    }, // Only the workflow scripts: sub-agents (Agent, SendMessage) are a part of Claude Code of their own.
    DYNAMIC_WORKFLOW_TOOLS = ["Workflow"], OUTPUT_STYLES_DIR = "output-styles", CUSTOM_STYLE_MAX = 2e4;

export { CUSTOM_STYLE_MAX, DYNAMIC_WORKFLOW_TOOLS, ENGINE_OUTPUT_STYLE_NAMES, OUTPUT_STYLES_DIR, OUTPUT_STYLE_CHOICES2, customStyleFileContent, customStyleName, engineOptionsFor, ensureCustomOutputStyle, isOutputStyleChoice };
