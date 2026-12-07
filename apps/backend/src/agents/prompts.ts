// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { skillsManagerWorkspace } from "./skills";

var fsm = () => skillsManagerWorkspace.filesystem, promptFilePath = (agentType, lang) => `prompts/${agentType}${lang && lang !== "zh" ? `.${lang}` : ""}.md`, promptFragmentPath = (name40, lang) => `prompts/fragments/${name40}${lang === "en" ? ".en" : ""}.md`;
async function loadPromptFragment(name40, lang) {
  let paths = lang === "en" ? [promptFragmentPath(name40, "en"), promptFragmentPath(name40)] : [promptFragmentPath(name40)];
  for (let p of paths)
    try {
      if (!await fsm().exists(p)) continue;
      let body6 = parsePromptFile(String(await fsm().readFile(p, { encoding: "utf-8" }))).instructions;
      if (body6) return body6;
    } catch {
    }
  return null;
}
function parsePromptFile(raw2) {
  let fmMatch = raw2.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/), name40 = "", model = "", body6 = raw2;
  if (fmMatch) {
    let fm2 = fmMatch[1], get3 = (key) => (fm2.match(new RegExp(`^${key}:\\s*"?([^"\\n]*)"?\\s*$`, "m"))?.[1] || "").trim();
    name40 = get3("name"), model = get3("model"), body6 = raw2.slice(fmMatch[0].length);
  }
  return { name: name40, model, instructions: body6.trim() };
}
function serializePromptFile(file4) {
  return `---
name: ${file4.name}
model: "${file4.model}"
---

${file4.instructions.trim()}
`;
}
async function readPromptFile(path107) {
  try {
    if (!await fsm().exists(path107)) return null;
    let raw2 = String(await fsm().readFile(path107, { encoding: "utf-8" })), parsed = parsePromptFile(raw2);
    return parsed.instructions ? parsed : null;
  } catch {
    return null;
  }
}
function loadBasePromptFile(agentType) {
  return readPromptFile(promptFilePath(agentType));
}
async function loadAgentPromptFile(agentType, lang) {
  let base7 = await loadBasePromptFile(agentType);
  if (!lang || lang === "zh") return base7;
  let localized = await readPromptFile(promptFilePath(agentType, lang));
  return localized ? { ...localized, model: base7?.model || "" } : base7;
}

export { fsm, loadAgentPromptFile, loadBasePromptFile, loadPromptFragment, parsePromptFile, promptFilePath, promptFragmentPath, readPromptFile, serializePromptFile };
