// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function withEngineOptions(spec, extra) {
  let out2 = { ...spec };
  return extra.disallowedTools.length > 0 && (out2.disallowedTools = [...extra.disallowedTools]), extra.outputStyle && (out2.outputStyle = extra.outputStyle), out2;
}
function wrapRunner(inner, deps) {
  return {
    kind: inner.kind,
    capabilities: () => inner.capabilities(),
    async start(spec) {
      let extra = { disallowedTools: [], outputStyle: null };
      try {
        extra = deps.engineOptions(spec);
      } catch (err) {
        deps.log?.(`settings-behaviors engine options failed: ${String(err?.message ?? err)}`);
      }
      let session = await inner.start(withEngineOptions(spec, extra)), hooks2;
      try {
        hooks2 = deps.observe(spec);
      } catch (err) {
        return deps.log?.(`settings-behaviors observer not attached: ${String(err?.message ?? err)}`), session;
      }
      return new ObservedSession(session, hooks2, deps.log);
    }
  };
}
let ObservedSession;

    ObservedSession = class {
      constructor(inner, hooks2, log2) {
        this.inner = inner;
        this.hooks = hooks2;
        this.log = log2;
        this.kind = inner.kind, this.engineSessionId = inner.engineSessionId, this.events = this.pass(), inner.supportedModels && (this.supportedModels = () => inner.supportedModels()), inner.stopTask && (this.stopTask = (taskId) => inner.stopTask(taskId)), inner.backgroundTool && (this.backgroundTool = (toolUseId) => inner.backgroundTool(toolUseId)), inner.setUltracode && (this.setUltracode = (on) => inner.setUltracode(on)), inner.readTaskOutput && (this.readTaskOutput = (taskId, maxBytes) => inner.readTaskOutput(taskId, maxBytes)), inner.addDirectories && (this.addDirectories = (directories) => inner.addDirectories(directories)), inner.rewindFiles && (this.rewindFiles = (messageId, opts) => inner.rewindFiles(messageId, opts)), inner.idleHold && (this.idleHold = () => inner.idleHold()), inner.addApprovalRules && (this.addApprovalRules = (rules) => inner.addApprovalRules(rules)), inner.reloadPlugins && (this.reloadPlugins = (next) => inner.reloadPlugins(next)), inner.setOutputStyle && (this.setOutputStyle = (style) => inner.setOutputStyle(style)), inner.refreshSkills && (this.refreshSkills = (overrides) => inner.refreshSkills(overrides)), inner.needsRestartFor && (this.needsRestartFor = (file) => inner.needsRestartFor(file)), inner.setRestrictiveRules && (this.setRestrictiveRules = (rules) => inner.setRestrictiveRules(rules));
        for (let name40 of ["mcpStatus", "reconnectMcp", "toggleMcp", "syncMcpServers", "allowOnce", "backgroundCount", "turnAhead"]) inner[name40] && (this[name40] = (...args) => inner[name40](...args));
      }
      inner;
      hooks;
      log;
      kind;
      engineSessionId;
      events;
      supportedModels;
      stopTask;
      // W4-INTEG: every optional runner method is forwarded (task output tail W2, live folders C4, OB-D2 rules).
      backgroundTool;
      setUltracode;
      readTaskOutput;
      addDirectories;
      addApprovalRules;
      setOutputStyle;
      reloadPlugins;
      refreshSkills;
      needsRestartFor;
      setRestrictiveRules;
      rewindFiles;
      idleHold;
      mcpStatus;
      reconnectMcp;
      toggleMcp;
      syncMcpServers;
      allowOnce;
      backgroundCount;
      turnAhead;
      safe(fn) {
        try {
          fn();
        } catch (err) {
          this.log?.(`settings-behaviors observer failed: ${String(err?.message ?? err)}`);
        }
      }
      async *pass() {
        try {
          for await (let event of this.inner.events)
            this.safe(() => this.hooks.onEvent(event)), yield event;
        } finally {
          this.safe(() => this.hooks.onEnd());
        }
      }
      send(message) {
        return this.safe(() => this.hooks.onUserMessage(message, "send")), this.inner.send(message);
      }
      steer(message, priority) {
        return this.safe(() => this.hooks.onUserMessage(message, "steer")), this.inner.steer(message, priority);
      }
      interrupt() {
        return this.inner.interrupt();
      }
      async setPermissionMode(mode) {
        await this.inner.setPermissionMode(mode), this.safe(() => this.hooks.onPermissionMode?.(mode));
      }
      setModel(model) {
        return this.inner.setModel(model);
      }
      setEffort(effort) {
        return this.inner.setEffort(effort);
      }
      respondPermission(requestId, response) {
        return this.safe(() => this.hooks.onPermissionAnswer(requestId, response)), this.inner.respondPermission(requestId, response);
      }
      requestContextUsage() {
        return this.inner.requestContextUsage();
      }
      close() {
        return this.inner.close();
      }
      diagnostics() {
        return this.inner.diagnostics();
      }
    };

export { ObservedSession, withEngineOptions, wrapRunner };
