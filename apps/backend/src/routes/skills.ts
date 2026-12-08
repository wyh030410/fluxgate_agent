// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { refreshSkillWorkspaces, skillsManagerWorkspace } from "../agents/skills";
import { badRequest, success } from "../utils/response";
import { Hono } from "hono";

var app13 = new Hono(), fsm3 = () => skillsManagerWorkspace.filesystem, LANGS2 = ["zh", "en"], normalizeLang2 = (v10) => v10 && LANGS2.includes(v10) ? v10 : "zh", skillFile = (id, lang) => `skills/${id}/SKILL${lang && lang !== "zh" ? `.${lang}` : ""}.md`, SKILL_ID_SEGMENT = /^[a-z0-9-]+$/;
app13.get("/", async (c10) => {
  let lang = normalizeLang2(c10.req.query("lang")), metas = await skillsManagerWorkspace.skills?.list() || [], out2 = [];
  for (let meta3 of metas) {
    let id = meta3.path.replace(/^skills\//, ""), name40 = meta3.name, description = meta3.description || "";
    if (lang !== "zh" && await fsm3().exists(skillFile(id, lang))) {
      let raw2 = String(await fsm3().readFile(skillFile(id, lang), { encoding: "utf-8" })), fm2 = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw2)?.[1] || "", n = /^name:\s*(.+)$/m.exec(fm2)?.[1]?.trim(), d = /^description:\s*(.+)$/m.exec(fm2)?.[1]?.trim();
      n && (name40 = n), d && (description = d);
    }
    out2.push({ id, name: name40, description });
  }
  return success(c10, out2);
});
app13.get("/*", async (c10) => {
  let id = c10.req.path.slice(15), lang = normalizeLang2(c10.req.query("lang"));
  if (!await fsm3().exists(skillFile(id))) return badRequest(c10, "\u6280\u80FD\u4E0D\u5B58\u5728");
  let variantExists = lang !== "zh" && await fsm3().exists(skillFile(id, lang)), content = await fsm3().readFile(skillFile(id, variantExists ? lang : void 0), { encoding: "utf-8" });
  return success(c10, { id, lang, content, is_default: lang !== "zh" && !variantExists });
});
app13.put("/*", async (c10) => {
  let id = c10.req.path.slice(15), body6 = await c10.req.json(), lang = normalizeLang2(c10.req.query("lang") ?? body6.lang);
  return lang !== "zh" && !await fsm3().exists(skillFile(id)) ? badRequest(c10, "\u6280\u80FD\u4E0D\u5B58\u5728") : (await fsm3().writeFile(skillFile(id, lang), body6.content, { recursive: !0 }), lang === "zh" && await refreshSkillWorkspaces(), success(c10));
});
app13.post("/", async (c10) => {
  let body6 = await c10.req.json(), { id, description } = body6;
  if (!id) return badRequest(c10, "Skill id \u5FC5\u586B");
  let segments2 = String(id).split("/");
  if (!segments2.every((seg) => SKILL_ID_SEGMENT.test(seg)))
    return badRequest(c10, "Skill id \u6BCF\u6BB5\u53EA\u80FD\u5305\u542B\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u548C\u8FDE\u5B57\u7B26");
  if (await fsm3().exists(skillFile(id))) return badRequest(c10, "\u6280\u80FD\u5DF2\u5B58\u5728");
  let name40 = segments2[segments2.length - 1], content = `---
name: ${name40}
description: ${description || ""}
---

# ${name40}

Write your skill content here.
`;
  return await fsm3().writeFile(skillFile(id), content, { recursive: !0, overwrite: !1 }), await refreshSkillWorkspaces(), success(c10, { id, name: name40, description: description || "" });
});
app13.delete("/*", async (c10) => {
  let id = c10.req.path.slice(15);
  return await fsm3().exists(`skills/${id}`) ? (await fsm3().rmdir(`skills/${id}`, { recursive: !0 }), await refreshSkillWorkspaces(), success(c10)) : badRequest(c10, "\u6280\u80FD\u4E0D\u5B58\u5728");
});
var skills_default = app13;

export { LANGS2, SKILL_ID_SEGMENT, app13, fsm3, normalizeLang2, skillFile, skills_default };
