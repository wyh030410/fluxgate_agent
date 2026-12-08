// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs5 from "fs";
import path5 from "path";
import { fileURLToPath as fileURLToPath3 } from "url";
import { LocalFilesystem, Workspace } from "@mastra/core/workspace";
var __filename = fileURLToPath3(import.meta.url), __dirname3 = path5.dirname(__filename), WORKSPACE_DIR = process.env.WORKSPACE_PATH ? path5.resolve(process.env.WORKSPACE_PATH) : path5.resolve(__dirname3, "../../workspace"), SKILLS_DIR = path5.join(WORKSPACE_DIR, "skills"), FILESYSTEM_INSTRUCTIONS = "\u672C\u5730\u6587\u4EF6\u76EE\u5F55\uFF1A\u7528\u4E8E\u8BFB\u5199\u6280\u80FD\u5B9A\u4E49\u3001\u63D0\u793A\u8BCD\u7B49\u9879\u76EE\u6587\u4EF6\u3002\u76F8\u5BF9\u8DEF\u5F84\u5747\u4EE5\u6B64\u76EE\u5F55\u4E3A\u6839\u89E3\u6790\uFF1B\u6587\u4EF6\u8BBF\u95EE\u4EC5\u9650\u6B64\u76EE\u5F55\u4E4B\u5185\u3002", localFilesystem = () => new LocalFilesystem({ basePath: WORKSPACE_DIR, instructions: FILESYSTEM_INSTRUCTIONS });
try {
  fs5.mkdirSync(SKILLS_DIR, { recursive: !0 });
} catch (err) {
  console.warn(`[skills] \u5DE5\u4F5C\u76EE\u5F55\u521B\u5EFA\u5931\u8D25\uFF08\u53EA\u8BFB\u73AF\u5883\uFF1F\uFF09: ${err.message}`);
}
var AGENT_SKILL_MAP = {
  script_rewriter: ["script-rewriter"],
  extractor: ["extractor"],
  storyboard_breaker: ["storyboard-breaker"],
  prompt_generator: [
    "prompt-generator/character-prompt",
    "prompt-generator/scene-prompt",
    "prompt-generator/prop-prompt",
    "prompt-generator/video-prompt"
  ]
}, skillWorkspaces = Object.fromEntries(
  Object.entries(AGENT_SKILL_MAP).map(([agentType, prefixes]) => [
    agentType,
    new Workspace({
      id: `workspace-${agentType}`,
      name: `${agentType} workspace`,
      filesystem: localFilesystem(),
      skills: () => scanSkillPaths().filter((p) => prefixes.some((prefix) => p === `skills/${prefix}` || p.startsWith(`skills/${prefix}/`)))
    })
  ])
);
function scanSkillPaths() {
  let found = [], walk = (dir, prefix) => {
    if (fs5.existsSync(dir))
      for (let entry2 of fs5.readdirSync(dir, { withFileTypes: !0 })) {
        if (!entry2.isDirectory()) continue;
        let rel = prefix ? `${prefix}/${entry2.name}` : entry2.name, full = path5.join(dir, entry2.name);
        fs5.existsSync(path5.join(full, "SKILL.md")) && found.push(`skills/${rel}`), walk(full, rel);
      }
  };
  return walk(SKILLS_DIR, ""), found;
}
var skillsManagerWorkspace = new Workspace({
  id: "workspace-skills-manager",
  name: "skills manager",
  filesystem: localFilesystem(),
  skills: () => scanSkillPaths()
});
function formatSkillSection(skillId, content) {
  return [`## Skill: ${skillId}`, content].join(`
`);
}
function stripFrontmatter(raw2) {
  let m = raw2.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return (m ? raw2.slice(m[0].length) : raw2).trim();
}
async function readLocalizedSkill(relPath, lang) {
  let fsm4 = skillsManagerWorkspace.filesystem, p = `skills/${relPath}/SKILL.${lang}.md`;
  try {
    return await fsm4.exists(p) && stripFrontmatter(String(await fsm4.readFile(p, { encoding: "utf-8" }))) || null;
  } catch {
    return null;
  }
}
async function loadAgentSkills(agentType, lang) {
  let workspace = skillWorkspaces[agentType], prefixes = AGENT_SKILL_MAP[agentType] || [];
  if (!workspace || !prefixes.length) return "";
  let relPaths = scanSkillPaths().map((p) => p.replace(/^skills\//, "")).filter((p) => prefixes.some((prefix) => p === prefix || p.startsWith(prefix + "/"))), useLocalized = !!(lang && lang !== "zh"), contents = [];
  for (let relPath of relPaths) {
    let body6;
    useLocalized && (body6 = await readLocalizedSkill(relPath, lang)), body6 || (body6 = (await workspace.skills?.get(`skills/${relPath}`))?.instructions?.trim()), body6 && contents.push(formatSkillSection(relPath, body6));
  }
  return contents.length ? [
    "\u4EE5\u4E0B\u662F\u8BE5 Agent \u4E13\u5C5E\u7684\u9879\u76EE\u6280\u80FD\u89C4\u8303\uFF08SKILL.md\uFF09\u3002",
    "\u4E0D\u540C Agent \u4F1A\u52A0\u8F7D\u4E0D\u540C skill\uFF1B\u4F60\u53EA\u9700\u8981\u9075\u5B88\u5F53\u524D\u6CE8\u5165\u7684\u8FD9\u4E9B\u6280\u80FD\u3002",
    "\u4F60\u5FC5\u987B\u5728\u4E0D\u8FDD\u80CC\u5F53\u524D\u5DE5\u5177\u8FB9\u754C\u7684\u524D\u63D0\u4E0B\u4F18\u5148\u9075\u5B88\u8FD9\u4E9B\u89C4\u8303\uFF1B\u82E5\u4E0E\u7528\u6237\u660E\u786E\u8981\u6C42\u51B2\u7A81\uFF0C\u4EE5\u7528\u6237\u8981\u6C42\u4E3A\u51C6\u3002",
    "",
    contents.join(`

`)
  ].join(`
`) : "";
}
async function refreshSkillWorkspaces() {
  await Promise.all(
    [...Object.values(skillWorkspaces), skillsManagerWorkspace].map(async (workspace) => {
      await workspace.skills?.maybeRefresh(), await workspace.skills?.refresh();
    })
  );
}

export { AGENT_SKILL_MAP, FILESYSTEM_INSTRUCTIONS, SKILLS_DIR, WORKSPACE_DIR, __dirname3, __filename, formatSkillSection, loadAgentSkills, localFilesystem, readLocalizedSkill, refreshSkillWorkspaces, scanSkillPaths, skillWorkspaces, skillsManagerWorkspace, stripFrontmatter };
