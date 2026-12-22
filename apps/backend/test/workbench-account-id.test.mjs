// QA f783566 F2: the prebuilt workbench client validates account ids and refused the pending: form as a
// protocol error, so the workbench showed "无法连接到工作台服务" while the backend answered 200.
// The pattern is read from the shipped bundle (tools/media-retire/qa064-edits.json).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve("..", "..");
const runtime = fs.readFileSync(path.join(repo, "apps/frontend/prebuilt/_nuxt/qfC2JFMx.js"), "utf8");

test("workbench client accepts every account id form the backend issues", () => {
  const src = /nP=(\/\^[^/]+\/)/.exec(runtime)?.[1];
  assert.ok(src, "account id pattern found");
  const re = new RegExp(src.slice(1, -1));
  // Forms from apps/backend/src/workbench/account.ts.
  for (const id of ["fluxgate:", "local:k.", "pending:fluxgate."].map((p) => p + "0123456789abcdef".repeat(2))) {
    assert.ok(re.test(id), `${id} accepted`);
  }
  for (const id of ["", "pending", "other:1", "fluxgate:", "fluxgate:a b", `local:${"x".repeat(129)}`]) assert.ok(!re.test(id), `${JSON.stringify(id)} refused`);
  // The backend still issues exactly these prefixes.
  const account = fs.readFileSync(path.join(repo, "apps/backend/src/workbench/account.ts"), "utf8");
  for (const prefix of ["`fluxgate:${", "`pending:fluxgate.${", "`local:k.${"]) assert.ok(account.includes(prefix), `backend issues ${prefix}`);
});
