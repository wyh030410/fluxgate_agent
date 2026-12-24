// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentRegistry } from "../agents/index";
import { Mastra } from "../agents/framework";

var mastra = new Mastra({
  agents: agentRegistry,
  logger: !1
});

export { mastra };
