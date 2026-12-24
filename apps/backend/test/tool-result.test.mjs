// Images and patches of tool results: the event has ids and line numbers, the attachment store has the bytes.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";

// Next to the sources, so that the native packages are found.
const dir = fs.mkdtempSync(path.join(fileURLToPath(new URL("..", import.meta.url)), ".tmp-tool-result-"));
const store = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-tool-result-"));
let lib;
before(async () => {
  await buildBackend(path.join(dir, "lib.mjs"), { entry: "test/tool-result-entry.ts" });
  lib = await import(pathToFileURL(path.join(dir, "lib.mjs")));
});
after(() => { for (const d of [dir, store]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); });

const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const ACCOUNT = "11111111-1111-4111-8111-111111111111", OTHER = "22222222-2222-4222-8222-222222222222", SESSION = "33333333-3333-4333-8333-333333333333";
const image = (data = PNG) => ({ type: "image", source: { type: "base64", media_type: "image/png", data } });
const result = (content, more = {}, block = {}) => {
  const events = new lib.SdkEventMapper({ authMode: "platform" }).map({ type: "user", parent_tool_use_id: null, message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content, ...block }] }, ...more });
  return events.find((e) => e.kind === "tool.result").payload;
};
const service = (maxBytes) => ({ attachments: new lib.WorkbenchAttachmentService({ storageDir: store, maxBytes, sessionBelongsToAccount: (a, s) => a === ACCOUNT && s === SESSION }), logger: { warn() {} } });
const stored = (payload, host = service()) => lib.SessionService.prototype.toolResultPayload.call(host, { accountId: ACCOUNT, id: SESSION }, payload);

test("an image of a tool result is stored; the event names it and has no bytes", async () => {
  const mapped = result([{ type: "text", text: "shot" }, image()]);
  assert.equal(mapped.content, "shot\n[image]");
  assert.ok(!JSON.stringify(mapped).includes(PNG) && !JSON.stringify({ ...mapped }).includes("imageData"));
  const host = service(), payload = stored(mapped, host);
  assert.equal(lib.checkEventPayload("tool.result", payload), null);
  assert.ok(!JSON.stringify(payload).includes(PNG));
  assert.deepEqual(payload.images.map(({ name, mimeType }) => ({ name, mimeType })), [{ name: "image.png", mimeType: "image/png" }]);
  const { attachmentId } = payload.images[0];
  // After a restart too, and only for the account that owns it.
  assert.equal(Buffer.from((await service().attachments.readImage(ACCOUNT, attachmentId)).data).toString("base64"), PNG);
  await assert.rejects(host.attachments.readImage(OTHER, attachmentId));
});
test("what is no picture, or too large, stays the text it was", () => {
  for (const [data, max] of [[Buffer.from("<svg onload=alert(1)>").toString("base64")], [Buffer.from("%PDF-1.4").toString("base64")], [PNG, 10]]) {
    const payload = stored(result([image(data)]), service(max));
    assert.equal(payload.content, "[image]");
    assert.equal(payload.images, undefined);
    assert.equal(lib.checkEventPayload("tool.result", payload), null);
  }
  assert.equal(stored(result(Array(20).fill(image()))).images.length, 8);
  assert.equal(result([{ type: "image", source: { type: "url", url: "https://example.com/a.png" } }]).imageData, undefined);
});
test("an edit brings the line numbers and context of the file", () => {
  const patch = [{ oldStart: 41, oldLines: 3, newStart: 41, newLines: 3, lines: [" a", "-b", "+c", " d"] }];
  const payload = result("The file was updated.", { tool_use_result: { filePath: "/x", structuredPatch: patch } });
  assert.deepEqual(payload.diff, [{ oldStart: 41, newStart: 41, lines: [" a", "-b", "+c", " d"] }]);
  assert.equal(lib.checkEventPayload("tool.result", payload), null);
  for (const [more, block] of [[{}], [{ tool_use_result: "text" }], [{ tool_use_result: { structuredPatch: [] } }], [{ tool_use_result: { structuredPatch: [{ lines: [1] }] } }], [{ tool_use_result: { structuredPatch: patch } }, { is_error: true }]]) assert.equal(result("x", more, block).diff, undefined);
});
test("a huge patch is cut, and a token in a patch is masked like in all events", () => {
  const huge = result("x", { tool_use_result: { structuredPatch: [{ oldStart: 1, newStart: 1, lines: Array(5000).fill("+x") }, { oldStart: 9000, newStart: 9000, lines: ["+y"] }] } });
  assert.deepEqual(huge.diff.map((h) => h.lines.length), [2000]);
  const long = result("x", { tool_use_result: { structuredPatch: [{ oldStart: 1, newStart: 1, lines: ["+a", `+${"b".repeat(100_000)}`] }] } });
  assert.deepEqual(long.diff[0].lines, ["+a"]);
  const key = `ghp_${"a1b2c3d4".repeat(5)}`;
  assert.ok(!JSON.stringify(lib.redactEventSecrets(result("x", { tool_use_result: { structuredPatch: [{ oldStart: 1, newStart: 1, lines: [`+KEY=${key}`] }] } }))).includes(key));
});
