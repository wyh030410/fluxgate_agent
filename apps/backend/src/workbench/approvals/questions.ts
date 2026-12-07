// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPlainObject5 } from "../contracts/common";

function str7(value) {
  return typeof value == "string" ? value : "";
}
function parseQuestions(input2) {
  if (!isPlainObject5(input2) || !Array.isArray(input2.questions)) return [];
  let out2 = [];
  for (let q10 of input2.questions) {
    if (!isPlainObject5(q10)) continue;
    let question = str7(q10.question).trim();
    if (!question) continue;
    let options4 = [];
    if (Array.isArray(q10.options))
      for (let o of q10.options) {
        if (!isPlainObject5(o)) continue;
        let label = str7(o.label).trim();
        label && options4.push({ label, description: str7(o.description), preview: typeof o.preview == "string" ? o.preview : null });
      }
    out2.push({ question, header: str7(q10.header), multiSelect: q10.multiSelect === !0, options: options4 });
  }
  return out2;
}
function checkAnswers(questions, answers) {
  if (!answers || Object.keys(answers).length === 0) return { ok: !1, hint: "answers_required", detail: "answers are required to answer a question card" };
  let known = new Set(questions.map((q10) => q10.question));
  for (let key of Object.keys(answers))
    if (!known.has(key)) return { ok: !1, hint: "unknown_question", detail: key.slice(0, 200) };
  for (let q10 of questions) {
    let value = answers[q10.question];
    if (typeof value != "string" || value.trim() === "") return { ok: !1, hint: "answer_missing", detail: q10.question.slice(0, 200) };
    if (value.length > ANSWER_MAX) return { ok: !1, hint: "answer_too_long", detail: q10.question.slice(0, 200) };
  }
  return { ok: !0 };
}
let ANSWER_MAX, QUESTION_DECLINED_MESSAGE;

    ANSWER_MAX = 1e4, QUESTION_DECLINED_MESSAGE = "The user declined to answer and will reply in the chat instead.";

export { ANSWER_MAX, QUESTION_DECLINED_MESSAGE, checkAnswers, parseQuestions, str7 };
