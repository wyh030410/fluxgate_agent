import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

const { outputFiles: [bundle] } = await build({
  entryPoints: ["src/workbench/models/usage.ts"],
  platform: "node",
  format: "esm",
  write: false,
});
const { createAccountUsageReader } = await import(
  "data:text/javascript;base64," + Buffer.from(bundle.contents).toString("base64")
);

const context = { accountId: "fluxgate:401", authMode: "fluxgate", connectionId: "account-401" };
const asOf = "2026-12-09T12:00:00Z";
const readUsage = (amount, currency = "USD", responseContext = context) => createAccountUsageReader({
  now: () => Date.parse(asOf),
  fluxgateUsage: async () => ({
    ...responseContext,
    asOf,
    balance: { amount, currency },
    usage: null,
  }),
})(context);

test("represents gateway numeric balances as workbench decimal strings", async () => {
  for (const [amount, expected] of [[10, "10"], [0, "0"], [-1.25, "-1.25"], [1e-7, "0.0000001"], ["2.50", "2.50"]]) {
    const snapshot = await readUsage(amount);
    assert.equal(snapshot.status, "ready");
    assert.deepEqual(snapshot.balance, { amount: expected, currency: "USD" });
    assert.equal(snapshot.usage, null);
  }
});

test("rejects malformed balances and results scoped to another account or connection", async () => {
  for (const snapshot of [
    await readUsage(null),
    await readUsage(Infinity),
    await readUsage(10, "usd"),
    await readUsage(20, "USD", { ...context, accountId: "fluxgate:402" }),
    await readUsage(20, "USD", { ...context, connectionId: "other-connection" }),
  ]) {
    assert.equal(snapshot.status, "error");
    assert.equal(snapshot.balance, null);
  }
});
