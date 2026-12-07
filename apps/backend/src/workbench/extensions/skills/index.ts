// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SkillsManager } from "./manager";

function createSkillsService(opts) {
  return new SkillsManager(opts);
}

export { createSkillsService };
