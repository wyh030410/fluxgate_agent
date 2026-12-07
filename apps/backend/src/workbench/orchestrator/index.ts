// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { LeadStore } from "./lead-store";
import { ProjectLeadService } from "./lead";
import { orchestratorEngineBinding } from "./mcp";
import { OrchestratorService } from "./service";
import { OrchestratorStore } from "./store";
import { ProjectDefaultsStore } from "../projects/defaults";
import { ProjectOperations } from "../projects/operations";
import { ProjectSessionService } from "../projects/session-service";
import { ProjectSettingsStore } from "../projects/settings";

function createOrchestrator(opts) {
  let store2 = new OrchestratorStore(opts.db), service2 = new OrchestratorService({ ...opts, store: store2, sessions: opts.sessions }), lead = null, defaults2 = null;
  return opts.lead !== !1 && (defaults2 = new ProjectDefaultsStore(opts.db), lead = new ProjectLeadService({
    projects: new ProjectOperations(opts.sessions instanceof ProjectSessionService ? opts.sessions.projects : new ProjectSettingsStore(opts.db, opts.projects), opts.sessions),
    sessions: opts.sessions,
    orch: service2,
    orchStore: store2,
    store: new LeadStore(opts.db),
    defaults: defaults2,
    catalog: opts.lead?.catalog,
    reportDelayMs: opts.lead?.reportDelayMs,
    logger: opts.logger
  }), service2.attachLead(lead)), {
    store: store2,
    service: service2,
    /** W5-PROJECT-LEAD service (null when disabled); call init() after the orchestrator's init(). */
    lead,
    projectDefaults: defaults2,
    engineBinding: (bindingOpts = {}) => orchestratorEngineBinding(service2, bindingOpts)
  };
}

export { createOrchestrator };
