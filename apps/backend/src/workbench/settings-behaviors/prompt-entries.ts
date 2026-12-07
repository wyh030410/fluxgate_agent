// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PROMPT_ADDITIONS, buildPromptAppend } from "../prompt-additions";

function buildPromptAppendWithBehaviors(input2) {
  return buildPromptAppend(input2);
}
let BEHAVIOR_PROMPT_ADDITIONS;


    BEHAVIOR_PROMPT_ADDITIONS = PROMPT_ADDITIONS.filter((e10) => e10.when === "summaries_on" || e10.when === "unrelated_ask" || e10.when === "unrelated_new_session").map((e10) => ({ ...e10, reason: e10.reason ?? "" }));

export { BEHAVIOR_PROMPT_ADDITIONS, buildPromptAppendWithBehaviors };
