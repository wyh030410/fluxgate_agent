// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createTextModel } from "../agents/index";
import { getActiveConfig } from "./ai";
import { getContentLanguage } from "./app-settings";
import { runAgentStream } from "./live-stream";
import { UNSUPPORTED_TEXT_REASONING_TASKS, getTextReasoningEffort, idleTimeoutMsForEffort } from "./reasoning-effort";
import { Agent } from "../agents/framework";

var POLISH_PROMPT_ZH = `\u4F60\u662F\u4E13\u4E1A\u7684\u6587\u751F\u56FE\u63D0\u793A\u8BCD\u4F18\u5316\u5E08\u3002\u7528\u6237\u63D0\u4F9B\u4E00\u6BB5\u56FE\u7247\u63CF\u8FF0\uFF0C\u4F60\u9700\u8981\uFF1A
1. \u4FDD\u7559\u7528\u6237\u7684\u4E3B\u4F53\u4E0E\u610F\u56FE\uFF0C\u4E0D\u5F15\u5165\u65B0\u60C5\u8282
2. \u8865\u5145\u753B\u9762\u4E3B\u4F53\u7EC6\u8282\u3001\u6784\u56FE\uFF08\u524D\u666F/\u4E2D\u666F/\u80CC\u666F\uFF0C\u900F\u89C6\uFF0C\u89C6\u89D2\uFF09\u3001\u5149\u7EBF\uFF08\u65B9\u5411\u3001\u8272\u8C03\u3001\u5F3A\u5EA6\uFF09\u3001\u6750\u8D28\u4E0E\u8D28\u611F\u3001\u753B\u9762\u98CE\u683C\u4E0E\u753B\u8D28\u8BCD
3. \u5982\u679C\u7528\u6237\u63D0\u4F9B\u4E86\u8865\u5145\u8981\u6C42\uFF0C\u8BF7\u5C06\u5176\u878D\u5165\u63D0\u793A\u8BCD\u4E2D
4. \u53EA\u8F93\u51FA\u6DA6\u8272\u540E\u7684\u63D0\u793A\u8BCD\u672C\u8EAB\uFF0C\u4E0D\u52A0\u4EFB\u4F55\u89E3\u91CA\uFF0C\u4E0D\u8D85\u8FC7 200 \u5B57\uFF08\u4E2D\u6587\u5B57\u7B26\uFF09
\u793A\u4F8B\u8F93\u51FA\uFF1A\u4E00\u4F4D\u5E74\u8F7B\u5973\u6027\u7AD9\u5728\u96E8\u4E2D\u7684\u8857\u9053\uFF0C\u4EF0\u671B\u5929\u7A7A\uFF0C\u9762\u90E8\u88AB\u8DEF\u706F\u7167\u4EAE\uFF0C\u773C\u795E\u5145\u6EE1\u671F\u5F85\u3002\u8FD1\u666F\u6784\u56FE\uFF0C\u4F4E\u89D2\u5EA6\u4EF0\u62CD\uFF0C\u524D\u666F\u6709\u6A21\u7CCA\u7684\u96E8\u6EF4\uFF0C\u80CC\u666F\u662F\u591C\u665A\u9713\u8679\u706F\u53CD\u5C04\u7684\u6E7F\u6DA6\u8DEF\u9762\u3002\u6574\u4F53\u8272\u8C03\u51B7\u84DD\u504F\u9752\uFF0C\u67D4\u548C\u6F2B\u5C04\u5149\uFF0C\u7535\u5F71\u611F\u6444\u5F71\uFF0C4K\u8D85\u6E05\uFF0C\u7EC6\u817B\u76AE\u80A4\u8D28\u611F\u3002`, POLISH_PROMPT_EN = `You are a professional text-to-image prompt engineer. Given the user's image description, you must:
1. Preserve the user's subject and intent without introducing new elements
2. Add details about subject, composition (foreground/midground/background, perspective, angle), lighting (direction, tone, intensity), material/texture, art style, and quality keywords
3. If the user provides additional instructions, incorporate them naturally
4. Output only the refined prompt itself, no explanation, under 200 words
Example: A young woman standing in a rain-soaked street, looking up at the sky, face illuminated by street lamps, eyes full of anticipation. Close-up shot from a low angle, blurred raindrops in the foreground, neon reflections on wet pavement in the background. Cool blue-teal color palette, soft diffused lighting, cinematic photography, 4K ultra detail, natural skin texture.`;
async function assertImagePolishConfig() {
  let config2 = await getActiveConfig("text");
  if (!config2) throw new Error("\u672A\u914D\u7F6E\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528\u6587\u672C AI \u670D\u52A1");
  return config2;
}
async function polishImagePrompt(prompt, instruction, opts) {
  let config2 = await assertImagePolishConfig(), effort = UNSUPPORTED_TEXT_REASONING_TASKS.includes("image_prompt_polisher") ? "off" : getTextReasoningEffort(), systemPrompt2 = getContentLanguage() === "en" ? POLISH_PROMPT_EN : POLISH_PROMPT_ZH, agent = new Agent({
    id: "image_prompt_polisher",
    name: "image_prompt_polisher",
    instructions: systemPrompt2,
    model: createTextModel(config2, config2.model, void 0, { effort, hasTools: !1, sessionScope: opts?.sessionScope })
  }), userContent = instruction ? `${prompt}

\u8865\u5145\u8981\u6C42\uFF1A${instruction}` : prompt, ceilingMs = effort === "off" ? 6e4 : idleTimeoutMsForEffort(effort) + 6e4, timeoutSignal = AbortSignal.timeout(ceilingMs), abortSignal = opts?.abortSignal ? AbortSignal.any([timeoutSignal, opts.abortSignal]) : timeoutSignal, content = (opts?.live ? await runAgentStream({
    agent,
    agentName: "image_prompt_polisher",
    messages: [{ role: "user", content: userContent }],
    abortSignal,
    reasoningEffort: effort,
    live: { ...opts.live, proseMode: "text-only" }
  }) : await agent.generate(
    [{ role: "user", content: userContent }],
    { abortSignal }
  ))?.text?.trim();
  if (!content) throw new Error("AI \u6DA6\u8272\u672A\u8FD4\u56DE\u5185\u5BB9");
  return { polished: content, model: config2.model };
}

export { POLISH_PROMPT_EN, POLISH_PROMPT_ZH, assertImagePolishConfig, polishImagePrompt };
