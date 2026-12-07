// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SchedulerService } from "./service";

function registerScheduler(opts) {
  return new SchedulerService(opts);
}

export { registerScheduler };
