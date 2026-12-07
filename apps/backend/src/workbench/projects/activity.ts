// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path28 from "node:path";
function add(to2, tokens, cost) {
  tokens !== null && (to2.tokens = (to2.tokens ?? 0) + tokens), cost !== null && (to2.costUsd = (to2.costUsd ?? 0) + cost);
}
function* events(store2, s, kinds) {
  let cursor2 = 0;
  for (; ; ) {
    let page = store2.listEvents(s.accountId, s.id, { afterSeq: cursor2, kinds, limit: 1e3 });
    for (let e10 of page)
      (!s.parentSessionId || e10.ts >= s.createdAt) && (yield e10), cursor2 = e10.seq;
    if (page.length < 1e3) return;
  }
}
function projectUsage(store2, sessions, leadId) {
  let models = /* @__PURE__ */ new Map(), rows = [];
  for (let s of sessions) {
    let row = { id: s.id, title: s.title, lead: s.id === leadId, ...total() }, model = null, turnModels = /* @__PURE__ */ new Set();
    for (let e10 of events(store2, s, ["session.created", "engine.ready", "session.config", "assistant.message", "turn.started", "turn.completed"])) {
      if ((e10.kind === "session.created" || e10.kind === "engine.ready") && (model = e10.payload.model), e10.kind === "session.config" && e10.payload.phase === "applied" && e10.payload.field === "model" && (model = e10.payload.value), e10.kind === "turn.started" && turnModels.clear(), e10.kind === "assistant.message" && e10.payload.model && turnModels.add(e10.payload.model), e10.kind !== "turn.completed") continue;
      let reportedModel = turnModels.size === 1 ? [...turnModels][0] : turnModels.size > 1 ? null : model;
      turnModels.clear();
      let { usage, costUsd } = e10.payload;
      if (usage === null && costUsd === null) continue;
      let tokens = usage === null ? null : usage.inputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens;
      add(row, tokens, costUsd);
      let group2 = models.get(reportedModel) ?? total();
      add(group2, tokens, costUsd), models.set(reportedModel, group2);
    }
    (row.tokens !== null || row.costUsd !== null) && rows.push(row);
  }
  return { sessions: rows.sort((a, b) => Number(b.lead) - Number(a.lead)), models: Array.from(models, ([model, sum2]) => ({ model, ...sum2 })) };
}
function sessionOutputs(store2, sessions) {
  let files = [];
  for (let s of sessions) {
    let pending = /* @__PURE__ */ new Map(), completed = /* @__PURE__ */ new Set();
    for (let e10 of events(store2, s, ["tool.input", "tool.result"]))
      if (e10.kind === "tool.input" && ["Write", "Edit", "MultiEdit", "NotebookEdit"].includes(e10.payload.name)) {
        let input2 = e10.payload.input, name40 = input2?.file_path ?? input2?.notebook_path;
        if (typeof name40 == "string") {
          let rel = path28.relative(s.cwd, path28.resolve(s.cwd, name40));
          rel && !rel.startsWith(".." + path28.sep) && rel !== ".." && !path28.isAbsolute(rel) && pending.set(e10.payload.toolUseId, rel);
        }
      } else if (e10.kind === "tool.result") {
        let name40 = pending.get(e10.payload.toolUseId);
        name40 && !e10.payload.isError && completed.add(name40), pending.delete(e10.payload.toolUseId);
      }
    for (let name40 of completed) files.push({ sessionId: s.id, name: path28.basename(name40), path: name40 });
  }
  return files;
}
let total;

    total = () => ({ tokens: null, costUsd: null });

export { add, events, projectUsage, sessionOutputs, total };
