// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DEFAULT_PROMPTS, validAgentTypes } from "../agents/index";
import { loadAgentPromptFile, promptFilePath, serializePromptFile } from "../agents/prompts";
import { skillsManagerWorkspace } from "../agents/skills";
import { badRequest, success } from "../utils/response";
import { Hono } from "hono";

var app10 = new Hono(), fsm2 = () => skillsManagerWorkspace.filesystem, checkType = (type) => validAgentTypes.includes(type), LANGS = ["zh", "en"], normalizeLang = (v10) => v10 && LANGS.includes(v10) ? v10 : "zh";
app10.get("/", async (c10) => {
  let list = await Promise.all(validAgentTypes.map(async (type) => {
    let file4 = await loadAgentPromptFile(type);
    return {
      agent_type: type,
      name: file4?.name || DEFAULT_PROMPTS[type].name,
      model: file4?.model || "",
      is_default: !file4
    };
  }));
  return success(c10, list);
});
app10.get("/:type", async (c10) => {
  let type = c10.req.param("type");
  if (!checkType(type)) return badRequest(c10, "\u672A\u77E5\u7684 Agent \u7C7B\u578B");
  let lang = normalizeLang(c10.req.query("lang")), [file4, base7] = await Promise.all([
    loadAgentPromptFile(type, lang),
    lang === "zh" ? Promise.resolve(null) : loadAgentPromptFile(type)
  ]), variantExists = lang !== "zh" && await fsm2().exists(promptFilePath(type, lang));
  return file4 ? success(c10, {
    agent_type: type,
    lang,
    name: base7?.name || file4.name || DEFAULT_PROMPTS[type].name,
    model: base7?.model || file4.model,
    system_prompt: file4.instructions,
    is_default: lang === "zh" ? !1 : !variantExists
  }) : success(c10, {
    agent_type: type,
    lang,
    name: DEFAULT_PROMPTS[type].name,
    model: "",
    system_prompt: DEFAULT_PROMPTS[type].instructions,
    is_default: !0
  });
});
app10.put("/:type", async (c10) => {
  let type = c10.req.param("type");
  if (!checkType(type)) return badRequest(c10, "\u672A\u77E5\u7684 Agent \u7C7B\u578B");
  let body6 = await c10.req.json(), lang = normalizeLang(c10.req.query("lang") ?? body6.lang), instructions2 = String(body6.system_prompt ?? "").trim();
  if (!instructions2) return badRequest(c10, "system_prompt \u5FC5\u586B");
  if (lang === "zh") {
    let name41 = String(body6.name || DEFAULT_PROMPTS[type].name), model = String(body6.model ?? "").trim();
    return await fsm2().writeFile(promptFilePath(type), serializePromptFile({ name: name41, model, instructions: instructions2 }), { recursive: !0 }), success(c10, { agent_type: type, lang, name: name41, model, is_default: !1 });
  }
  let base7 = await loadAgentPromptFile(type), name40 = String(body6.name || base7?.name || DEFAULT_PROMPTS[type].name);
  return await fsm2().writeFile(promptFilePath(type, lang), serializePromptFile({ name: name40, model: "", instructions: instructions2 }), { recursive: !0 }), success(c10, { agent_type: type, lang, name: name40, is_default: !1 });
});
app10.post("/:type/reset", async (c10) => {
  let type = c10.req.param("type");
  if (!checkType(type)) return badRequest(c10, "\u672A\u77E5\u7684 Agent \u7C7B\u578B");
  let lang = normalizeLang(c10.req.query("lang")), path107 = promptFilePath(type, lang);
  return await fsm2().exists(path107) && await fsm2().deleteFile(path107), success(c10, { agent_type: type, lang, is_default: !0 });
});
var prompts_default = app10;

export { LANGS, app10, checkType, fsm2, normalizeLang, prompts_default };
