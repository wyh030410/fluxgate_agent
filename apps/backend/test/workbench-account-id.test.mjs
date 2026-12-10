// QA f783566 F2: after "离线进入" during a start-up restore the backend's current account is
// pending:fluxgate.<id> (or pending:session.<tag>, PR #30/#31). The prebuilt workbench client
// validated account ids against /^(fluxgate|local):…/ and refused /workbench/info and events as a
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
  for (const id of ["fluxgate:9101", "local:0123456789abcdef0123456789abcdef", "pending:fluxgate.9101", "pending:session.0123456789abcdef0123456789abcdef"]) {
    assert.ok(re.test(id), `${id} accepted`);
  }
  for (const id of ["", "pending", "other:1", "fluxgate:", "fluxgate:a b", `local:${"x".repeat(129)}`]) assert.ok(!re.test(id), `${JSON.stringify(id)} refused`);
  // The backend still issues exactly these prefixes.
  const account = fs.readFileSync(path.join(repo, "apps/backend/src/workbench/account.ts"), "utf8");
  for (const prefix of ["`fluxgate:${", "`pending:fluxgate.${", "`pending:session.${", "`local:${"]) assert.ok(account.includes(prefix), `backend issues ${prefix}`);
});
