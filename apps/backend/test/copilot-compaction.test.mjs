import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/copilot-compaction");
const output = path.join(generated, "compaction-plan.mjs");

async function helper() {
  await mkdir(generated, { recursive: true });
  await build({ entryPoints: ["src/services/copilot/compaction-plan.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20" });
  return import(`${pathToFileURL(output).href}?${Date.now()}`);
}

test.after(async () => rm(generated, { recursive: true, force: true }));

// One turn = a user chat row + an assistant row whose blocksJson holds the whole tool loop.
function turn(id, userText, assistantBlocks, usage) {
  return [
    { id, role: "user", kind: "chat", content: userText, blocksJson: JSON.stringify([{ role: "user", content: [{ type: "text", text: userText }] }]) },
    { id: id + 1, role: "assistant", kind: "chat", content: "", blocksJson: JSON.stringify(assistantBlocks), usageJson: usage ? JSON.stringify(usage) : null }
  ];
}
const pad = (n) => "x".repeat(n * 3); // ~n tokens with the bytes/3 estimate

test("threshold = floor(min(0.8W, W - O - 20000)) and retain = 16% of (W - O)", async () => {
  const { compactionThreshold, retainBudget, COMPACTION_HEADROOM_TOKENS } = await helper();
  assert.equal(COMPACTION_HEADROOM_TOKENS, 20000);
  assert.equal(compactionThreshold(200000, 16384), 160000);
  assert.equal(compactionThreshold(200000, 32768), 147232);
  assert.equal(compactionThreshold(1000000, 32768), 800000);
  assert.equal(retainBudget(200000, 16384), Math.floor(0.16 * 183616));
});

test("trigger uses measured tokens first, the estimate second, turns only as the last fallback", async () => {
  const { decideCompaction } = await helper();
  assert.equal(decideCompaction({ measured: 170000, estimate: 0, turns: 1, threshold: 160000 }), "pressure");
  assert.equal(decideCompaction({ measured: 20000, estimate: 999999, turns: 99, threshold: 160000 }), null, "a measurement overrides estimate and turns");
  assert.equal(decideCompaction({ measured: null, estimate: 165000, turns: 1, threshold: 160000 }), "pressure");
  assert.equal(decideCompaction({ measured: null, estimate: 1000, turns: 24, threshold: 160000 }), "turns");
  assert.equal(decideCompaction({ measured: null, estimate: 1000, turns: 3, threshold: 160000 }), null);
});

test("measured tokens come from the latest stored response and go stale after a compaction", async () => {
  const { measuredContextTokens } = await helper();
  const rows = [
    ...turn(1, "a", [], { context: { used_tokens: 1000, output_tokens: 10, compressed_upto_msg_id: 0 } }),
    ...turn(3, "b", [], { input_tokens: 5 }),
    ...turn(5, "c", [], { context: { used_tokens: 90000, output_tokens: 500, compressed_upto_msg_id: 0 } })
  ];
  assert.equal(measuredContextTokens(rows, 0), 90500);
  assert.equal(measuredContextTokens(rows, 4), null, "taken under a different cutoff");
  assert.equal(measuredContextTokens(rows.slice(0, 4), 0), 1010, "skips responses without a context measurement");
  assert.equal(measuredContextTokens([], 0), null);
});

test("tail keeps the newest ~retain tokens verbatim and cuts only at turn starts", async () => {
  const { selectCompactableRange, selectByTurns } = await helper();
  const toolLoop = (n) => [
    { role: "assistant", content: [{ type: "tool_use", id: `t${n}`, name: "read_episode_context", input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: `t${n}`, content: pad(3000) }] },
    { role: "assistant", content: [{ type: "text", text: "ok" }] }
  ];
  const rows = [...turn(1, "t1", toolLoop(1)), ...turn(3, "t2", toolLoop(2)), ...turn(5, "t3", toolLoop(3)), ...turn(7, "t4", toolLoop(4))];
  const range = selectCompactableRange(rows, 5000);
  assert.equal(range.keepFromId, 5, "two newest turns (~6k tokens) are kept; the boundary is a user turn start");
  assert.equal(range.cutoff, 4);
  assert.deepEqual(range.shadowedIds, [1, 2, 3, 4]);
  assert.ok(range.shadowedTokens > 6000 && range.keptTokens > 6000);
  const all = selectCompactableRange(rows, 0);
  assert.equal(all.keepFromId, 7, "retain 0 = maximal head reduction, the latest turn stays");
  assert.equal(selectCompactableRange(rows, 10 ** 9), null, "nothing older than the tail");
  assert.equal(selectCompactableRange(rows.slice(0, 2), 0), null);
  // The cut never lands between an assistant tool_use row and its results: rows are whole turns.
  for (const r of [range, all]) assert.equal(rows.find((row) => row.id === r.keepFromId).role, "user");
  assert.equal(selectByTurns(rows, 2).keepFromId, 5);
  assert.equal(selectByTurns(rows, 6), null);
});

test("transcript is built from the original messages with oversized tool outputs pruned", async () => {
  const { buildCompactionTranscript } = await helper();
  const rows = [
    ...turn(1, "please shorten episode 2", [
      { role: "assistant", content: [{ type: "thinking", thinking: "secret" }, { type: "tool_use", id: "t1", name: "read_episode_context", input: { episode_number: 2 } }] },
      { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: "R".repeat(9000) }] },
      { role: "assistant", content: [{ type: "text", text: "Done, cut scene 3." }] }
    ]),
    { id: 3, role: "assistant", kind: "event", content: "[version] v2", blocksJson: null }
  ];
  const { text, omitted } = buildCompactionTranscript(rows, 100000);
  assert.match(text, /please shorten episode 2/);
  assert.match(text, /read_episode_context/);
  assert.match(text, /Done, cut scene 3\./);
  assert.doesNotMatch(text, /secret/, "thinking blocks are not summarized");
  assert.doesNotMatch(text, /\[version\]/, "timeline events are not part of the conversation");
  assert.ok(!text.includes("R".repeat(1600)), "tool output pruned before summarizing");
  assert.deepEqual(omitted, []);
  const tight = buildCompactionTranscript([...turn(1, pad(400), []), ...turn(3, "newest question", [])], 50);
  assert.match(tight.text, /newest question/);
  assert.deepEqual(tight.omitted, [1, 2], "oldest entries are dropped first when over budget");
});

test("context overflow errors are recognized", async () => {
  const { isContextOverflowError } = await helper();
  assert.ok(isContextOverflowError({ status: 400, message: "prompt is too long: 210000 tokens > 200000 maximum", rawCode: "invalid_request_error" }));
  assert.ok(isContextOverflowError({ status: 400, message: "input exceeds the context window" }));
  assert.ok(isContextOverflowError({ status: 413, message: "maximum context length exceeded" }));
  assert.ok(!isContextOverflowError({ status: 429, message: "prompt is too long" }));
  assert.ok(!isContextOverflowError({ status: 400, message: "tools.0: invalid schema" }));
  assert.ok(!isContextOverflowError(null));
});
