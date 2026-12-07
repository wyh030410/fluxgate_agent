// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import { defaultMachinePolicyPath, defaultUserPolicyPath } from "../../policies/reader";
import { splitSshHost, validateRemoteFolder } from "../connection-form";
import { SshFailure } from "../errors";
import { checkHostAndJumpsAllowlist, isHostAllowedByList } from "./allowlist";
import { buildDeactivateMachinePlan } from "./deactivate";
import { assertProposalConfirmable, buildDeepLinkProposal } from "./deeplink";
import { WINDOWS_WRAPPER_CMD_EXAMPLE, buildMachineCostWarning, buildWindowsWrapperCmd, executeHostCommandProcess, parseHostCommand, parseHostCommandOutput } from "./host-commands";
import { initSshProvisionSchema } from "./schema";
import { evaluateTeamProvision } from "./team-config";
import { execSshG, ssh_config_exports } from "../ssh-config";
import { sshChildEnv } from "../transport";

import fs83 from "node:fs";
import os18 from "node:os";
import path101 from "node:path";
function assertAccount4(accountId) {
  if (!isAccountId(accountId)) throw new WorkbenchError("INVALID_COMMAND", "invalid account id");
}
function defaultReadFileSync(filePath) {
  try {
    return fs83.readFileSync(filePath, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}
function createSshProvisionService(opts) {
  initSshProvisionSchema(opts.db);
  let platform2 = opts.platform ?? process.platform, now5 = opts.now ?? (() => Date.now()), hourlyThreshold = opts.hourlyConfirmThreshold ?? 3, readFile2 = opts.readFile ?? defaultReadFileSync, proposals = /* @__PURE__ */ new Map(), runs2 = /* @__PURE__ */ new Map();
  function readDefaultSources() {
    let out2 = [], machinePath = opts.machinePolicyPath ?? defaultMachinePolicyPath(), userPath = opts.userSettingsPath ?? path101.join(os18.homedir(), ".claude", "settings.json"), fallbackUserPolicy = defaultUserPolicyPath();
    for (let [filePath, source] of [
      [machinePath, "machine"],
      [userPath, "user"],
      ...userPath !== fallbackUserPolicy ? [[fallbackUserPolicy, "user"]] : []
    ]) {
      let text9 = null;
      try {
        text9 = readFile2(filePath);
      } catch (err) {
        out2.push({
          source,
          label: filePath,
          raw: null,
          parseError: !0,
          errorMessage: `Cannot read file "${filePath}": ${err.message}`
        });
        continue;
      }
      if (text9 !== null)
        try {
          let parsed = JSON.parse(text9);
          if (typeof parsed != "object" || parsed === null || Array.isArray(parsed)) {
            out2.push({
              source,
              label: filePath,
              raw: null,
              parseError: !0,
              errorMessage: `Settings file "${filePath}" root must be a JSON object`
            });
            continue;
          }
          out2.push({
            source,
            label: filePath,
            raw: parsed
          });
        } catch (err) {
          out2.push({
            source,
            label: filePath,
            raw: null,
            parseError: !0,
            errorMessage: `Invalid JSON in "${filePath}": ${err.message}`
          });
        }
    }
    return out2;
  }
  async function loadSources() {
    return opts.getConfigSources ? await opts.getConfigSources() : [...opts.extraSources?.() ?? [], ...readDefaultSources()];
  }
  function loadCommandStates(accountId) {
    let windowStart = now5() - 36e5, rows = opts.db.prepare("SELECT * FROM workbench_ssh_provision_entries WHERE account_id = ?").all(accountId), countStmt = opts.db.prepare(
      "SELECT COUNT(*) AS cnt FROM workbench_ssh_provision_runs WHERE account_id = ? AND entry_id = ? AND started_at_ms >= ?"
    ), map3 = /* @__PURE__ */ new Map();
    for (let r of rows) {
      let earlier = [];
      try {
        let parsed = JSON.parse(r.earlier_connection_ids_json);
        Array.isArray(parsed) && (earlier = parsed.filter((x2) => typeof x2 == "string"));
      } catch {
        earlier = [];
      }
      let cntRow = countStmt.get(accountId, r.entry_id, windowStart);
      map3.set(r.entry_id, {
        entryId: r.entry_id,
        currentConnectionId: r.current_connection_id,
        earlierConnectionIds: earlier,
        lastSavedAtMs: r.last_saved_at_ms,
        runsInLastHour: cntRow?.cnt ?? 0
      });
    }
    let distinctRunEntries = opts.db.prepare(
      "SELECT entry_id, COUNT(*) AS cnt FROM workbench_ssh_provision_runs WHERE account_id = ? AND started_at_ms >= ? GROUP BY entry_id"
    ).all(accountId, windowStart);
    for (let r of distinctRunEntries)
      map3.has(r.entry_id) || map3.set(r.entry_id, {
        entryId: r.entry_id,
        currentConnectionId: null,
        earlierConnectionIds: [],
        lastSavedAtMs: null,
        runsInLastHour: r.cnt
      });
    return map3;
  }
  function loadWorktreeOverrides(accountId) {
    let rows = opts.db.prepare("SELECT config_id, worktree_folder FROM workbench_ssh_provision_overrides WHERE account_id = ?").all(accountId);
    return new Map(rows.map((r) => [r.config_id, r.worktree_folder]));
  }
  async function resolveRunG() {
    if (opts.runG) return opts.runG;
    try {
      let diag = await opts.ssh.clientDiagnostics();
      if (!diag.chosen) return null;
      let { execSshG: execSshG2 } = await Promise.resolve().then(() => (init_ssh_config(), ssh_config_exports));
      return execSshG2(diag.chosen.path, sshChildEnv(process.env));
    } catch {
      return null;
    }
  }
  let service2 = {
    async getOverview(accountId) {
      assertAccount4(accountId);
      let [sources, diag, runG] = await Promise.all([
        loadSources(),
        opts.ssh.clientDiagnostics().catch(() => ({ chosen: null })),
        resolveRunG()
      ]), savedConnections = opts.ssh.listConnections(accountId), commandStates = loadCommandStates(accountId), worktreeOverrides = loadWorktreeOverrides(accountId);
      return evaluateTeamProvision({
        sources,
        savedConnections,
        commandStates,
        worktreeOverrides,
        platform: platform2,
        nowMs: now5(),
        hourlyConfirmThreshold: hourlyThreshold,
        hasOpenSshClient: !!(diag.chosen || opts.runG),
        policyLoading: opts.isPolicyLoading?.() ?? !1,
        worktreeFolderLockedByPolicy: opts.isWorktreeFolderLocked?.() ?? !1,
        localUsername: opts.localUsername,
        runG
      });
    },
    async assertLocalSessionAllowed(accountId) {
      if ((await service2.getOverview(accountId)).localSessions.disabled)
        throw new WorkbenchError(
          "FORBIDDEN",
          "Local sessions are disabled on this device by your organization\u2019s managed settings.",
          { hint: "local_sessions_disabled" }
        );
    },
    async checkHostAllowlist(accountId, conn) {
      assertAccount4(accountId);
      let overview = await service2.getOverview(accountId), runG = await resolveRunG() ?? (async (args) => {
        let dest = args[args.length - 1] ?? conn.sshHost, split = splitSshHost(dest);
        return {
          stdout: `hostname ${split.host}
user ${split.user ?? "user"}
port ${conn.port ?? 22}
`,
          stderr: "",
          exitCode: 0
        };
      });
      return checkHostAndJumpsAllowlist({
        conn,
        runG,
        allowlist: overview.sshSessions.allowlistRestricted ? overview.sshSessions.allowlistPatterns : null,
        allowlistSource: overview.sshSessions.allowlistSource,
        allowlistSourceLabel: overview.sshSessions.allowlistSourceLabel,
        isComputerLocalSource: overview.sshSessions.allowlistSource === "machine"
      });
    },
    async hostPolicyForAttempt(accountId, host) {
      assertAccount4(accountId);
      let overview = await service2.getOverview(accountId);
      if (overview.sshSessions.disabled)
        return {
          allowed: !1,
          reason: "SSH sessions are disabled by your organization's managed settings."
        };
      if (!overview.sshSessions.allowlistRestricted)
        return { allowed: !0 };
      if (isHostAllowedByList(host.hostname, overview.sshSessions.allowlistPatterns)) return { allowed: !0 };
      if (host.role === "jump") {
        let targetSuffix = host.targetLabel ? ` It is a jump host on the way to "${host.targetLabel}".` : "";
        return {
          allowed: !1,
          reason: `SSH host "${host.hostname}" is not allowed by your organization's managed settings.${targetSuffix}`
        };
      }
      return {
        allowed: !1,
        reason: `SSH host "${host.hostname}" is not allowed by your organization's managed settings.`
      };
    },
    async prepareDeepLink(accountId, input2) {
      assertAccount4(accountId);
      let overview = await service2.getOverview(accountId), proposal = buildDeepLinkProposal({
        accountId,
        rawUrl: input2.url,
        signedIn: input2.signedIn ?? !0,
        dialogOpen: input2.dialogOpen ?? !1,
        sshDisabled: overview.sshSessions.disabled,
        previousEnvironmentId: input2.previousEnvironmentId ?? null,
        savedConnections: overview.savedConnections,
        sshConfigs: overview.sshConfigs
      });
      return proposals.set(proposal.proposalId, proposal), structuredClone(proposal);
    },
    async confirmDeepLink(accountId, proposalId, overrides = {}) {
      assertAccount4(accountId);
      let proposal = assertProposalConfirmable(proposals.get(proposalId), accountId), sshHost = proposal.sshHost, sshPort = proposal.sshPort, allowlistCheck = await service2.checkHostAllowlist(accountId, {
        sshHost,
        port: sshPort,
        identityFile: overrides.identityFile ?? null
      });
      if (!allowlistCheck.allowed)
        throw new SshFailure("HOST_NOT_ALLOWED", allowlistCheck.errorMessage ?? "SSH host is not allowed", {
          params: {
            host: allowlistCheck.blockedHost ?? sshHost,
            role: allowlistCheck.blockedRole ?? "target"
          }
        }).toWorkbenchError();
      let connection;
      if (proposal.status === "confirm_existing" && proposal.matchedConnection) {
        let existingSaved = opts.ssh.store.getConnection(accountId, proposal.matchedConnection.id);
        existingSaved ? connection = existingSaved : connection = opts.ssh.addConnection(accountId, {
          name: proposal.matchedConnection.name,
          sshHost: proposal.matchedConnection.sshHost,
          port: proposal.matchedConnection.port,
          identityFile: overrides.identityFile ?? null,
          worktreeFolder: overrides.worktreeFolder ?? null
        });
      } else
        connection = opts.ssh.addConnection(accountId, {
          name: overrides.name ?? sshHost,
          sshHost,
          port: sshPort,
          identityFile: overrides.identityFile ?? null,
          worktreeFolder: overrides.worktreeFolder ?? null
        });
      return proposal.status = "confirmed", proposal.savedConnectionId = connection.id, proposal.selectedEnvironmentChanged = !0, {
        proposal: structuredClone(proposal),
        connection,
        allowlistCheck
      };
    },
    cancelDeepLink(accountId, proposalId) {
      assertAccount4(accountId);
      let proposal = proposals.get(proposalId);
      if (!proposal || proposal.accountId !== accountId)
        throw new WorkbenchError("INVALID_COMMAND", "deep-link proposal not found", { hint: "ssh_deeplink_not_found" });
      return proposal.status = "cancelled", proposal.savedConnectionId = null, proposal.selectedEnvironmentChanged = !1, structuredClone(proposal);
    },
    async runHostCommand(accountId, input2) {
      assertAccount4(accountId);
      let overview = await service2.getOverview(accountId);
      if (overview.hostCommandsHiddenReason)
        throw new WorkbenchError("FORBIDDEN", `SSH host commands are unavailable: ${overview.hostCommandsHiddenReason}`, {
          hint: `ssh_host_commands_${overview.hostCommandsHiddenReason}`
        });
      let item = overview.hostCommands.find((h) => h.id === input2.entryId);
      if (!item)
        throw new WorkbenchError("INVALID_COMMAND", `Unknown sshHostCommands entry "${input2.entryId}"`, {
          hint: "ssh_host_command_not_found"
        });
      if (item.gray) {
        let code = item.grayReason === "cooldown" ? "SESSION_BUSY" : "FORBIDDEN";
        throw new WorkbenchError(code, item.grayDetail ?? `Entry "${item.name}" is unavailable (${item.grayReason})`, {
          hint: `ssh_host_command_${item.grayReason ?? "gray"}`
        });
      }
      if (item.requiresHourlyConfirm && input2.confirmedCommand !== !0)
        return {
          status: "confirmation_required",
          entryId: item.id,
          entryName: item.name,
          command: item.command,
          runsInLastHour: item.runsInLastHour,
          threshold: item.hourlyConfirmThreshold
        };
      let parsedCmd = parseHostCommand(item.command, platform2);
      if (!parsedCmd.ok)
        throw new WorkbenchError("INVALID_COMMAND", parsedCmd.message, { hint: "ssh_host_command_invalid" });
      let runId = newUuid(), startedMs = now5(), startedIso = new Date(startedMs).toISOString();
      opts.db.prepare(
        `INSERT INTO workbench_ssh_provision_runs (id, account_id, entry_id, started_at_ms, status)
           VALUES (?, ?, ?, ?, 'running')`
      ).run(runId, accountId, item.id, startedMs);
      let progress = {
        runId,
        entryId: item.id,
        entryName: item.name,
        status: "running",
        startedAt: startedIso,
        finishedAt: null,
        lastStderrLine: null,
        failureCode: null,
        failureMessage: null,
        savedConnection: null,
        effectiveStartDirectory: item.startDirectory,
        unreachableRetryDeadline: null,
        costWarning: null
      }, activeEntry = {
        accountId,
        progress,
        cancel: null,
        promise: null
      };
      runs2.set(runId, activeEntry);
      let finishRunRecord = (status2, printedHost, connectionId) => {
        opts.db.prepare(
          `UPDATE workbench_ssh_provision_runs
             SET finished_at_ms = ?, status = ?, printed_host = ?, connection_id = ?
             WHERE id = ? AND account_id = ?`
        ).run(now5(), status2, printedHost, connectionId, runId, accountId);
      }, execPromise = (async () => {
        let procResult = await executeHostCommandProcess({
          executable: parsedCmd.executable,
          args: parsedCmd.args,
          isWindowsBatch: parsedCmd.isWindowsBatch,
          platform: platform2,
          timeoutMs: opts.commandTimeoutMs ?? 6e5,
          maxStdoutBytes: opts.maxStdoutBytes ?? 65536,
          // S-06: explicit scrubbed environment (no FLUXGATE_STUDIO_SECRET_KEY / API token / engine keys).
          env: sshChildEnv(process.env),
          spawnFn: opts.spawnFn,
          killTreeFn: opts.killTreeFn,
          onCancelRegister: (cancelFn) => {
            activeEntry.cancel = cancelFn;
          }
        });
        progress.finishedAt = new Date(now5()).toISOString(), progress.lastStderrLine = procResult.lastStderrLine;
        let failWithWarning = (code, message, warningReason, printedHost = null, status2 = "failed") => (progress.status = status2, progress.failureCode = code, progress.failureMessage = message, progress.costWarning = buildMachineCostWarning({
          reason: warningReason,
          entry: item,
          printedHost
        }), finishRunRecord(status2, printedHost, null), structuredClone(progress));
        if (procResult.outcome === "cancelled")
          return failWithWarning("COMMAND_CANCELLED", "Command was cancelled by the user.", "cancelled", null, "cancelled");
        if (procResult.outcome === "timeout")
          return failWithWarning("COMMAND_TIMEOUT", "Command timed out after 10 minutes and was stopped.", "timeout");
        if (procResult.outcome === "too_large")
          return failWithWarning("OUTPUT_TOO_LARGE", "Command output exceeded the maximum allowed size and was truncated.", "output_too_large");
        if (procResult.outcome === "spawn_error")
          return failWithWarning("COMMAND_SPAWN_FAILED", procResult.spawnError ?? "Failed to start command.", "command_failed");
        if (procResult.exitCode !== 0)
          return failWithWarning(
            "COMMAND_EXIT_NONZERO",
            `Command exited with code ${procResult.exitCode}.`,
            "command_failed"
          );
        let parsedOut = parseHostCommandOutput(procResult.stdout, item.startDirectory);
        if (!parsedOut.ok)
          return failWithWarning(parsedOut.code, parsedOut.message, "invalid_output");
        let printedHostLower = splitSshHost(parsedOut.sshHost).host.toLowerCase(), myState = loadCommandStates(accountId).get(item.id), myConnIds = /* @__PURE__ */ new Set([
          ...myState?.currentConnectionId ? [myState.currentConnectionId] : [],
          ...myState?.earlierConnectionIds ?? []
        ]), conflictingConn = opts.ssh.listConnections(accountId).find((c10) => !myConnIds.has(c10.id) && splitSshHost(c10.sshHost).host.toLowerCase() === printedHostLower && (c10.port ?? 22) === (parsedOut.sshPort ?? 22));
        if (conflictingConn)
          return failWithWarning(
            "HOST_ALREADY_EXISTS",
            `Another SSH connection ("${conflictingConn.name}") already uses host "${parsedOut.sshHost}".`,
            "duplicate_host",
            parsedOut.sshHost
          );
        let allowCheck = await service2.checkHostAllowlist(accountId, {
          sshHost: parsedOut.sshHost,
          port: parsedOut.sshPort,
          identityFile: item.sshIdentityFile
        });
        if (!allowCheck.allowed)
          return failWithWarning(
            "HOST_NOT_ALLOWED",
            allowCheck.errorMessage ?? `SSH host "${parsedOut.sshHost}" is not allowed by managed settings.`,
            "policy_disallowed",
            parsedOut.sshHost
          );
        let savedConn = opts.ssh.addConnection(accountId, {
          name: item.name,
          sshHost: parsedOut.sshHost,
          port: parsedOut.sshPort,
          identityFile: item.sshIdentityFile,
          worktreeFolder: null
        }), savedAtMs = now5(), retryDeadlineMs = savedAtMs + 6e5, previousCurrentId = myState?.currentConnectionId ?? null, earlierIds = [...myState?.earlierConnectionIds ?? []];
        if (previousCurrentId && !earlierIds.includes(previousCurrentId) && earlierIds.push(previousCurrentId), opts.db.prepare(
          `INSERT INTO workbench_ssh_provision_entries
               (id, account_id, entry_id, current_connection_id, earlier_connection_ids_json, last_saved_at_ms, retry_deadline_ms, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (account_id, entry_id) DO UPDATE SET
               current_connection_id = excluded.current_connection_id,
               earlier_connection_ids_json = excluded.earlier_connection_ids_json,
               last_saved_at_ms = excluded.last_saved_at_ms,
               retry_deadline_ms = excluded.retry_deadline_ms,
               updated_at = excluded.updated_at`
        ).run(
          newUuid(),
          accountId,
          item.id,
          savedConn.id,
          JSON.stringify(earlierIds),
          savedAtMs,
          retryDeadlineMs,
          new Date(savedAtMs).toISOString()
        ), progress.status = "succeeded", progress.savedConnection = savedConn, progress.effectiveStartDirectory = parsedOut.startDirectory, progress.unreachableRetryDeadline = new Date(retryDeadlineMs).toISOString(), previousCurrentId) {
          let prevConn = opts.ssh.store.getConnection(accountId, previousCurrentId);
          progress.costWarning = buildMachineCostWarning({
            reason: "replaced_machine",
            entry: item,
            printedHost: prevConn?.sshHost ?? null
          });
        }
        return finishRunRecord("succeeded", parsedOut.sshHost, savedConn.id), structuredClone(progress);
      })();
      return activeEntry.promise = execPromise, {
        status: "completed",
        run: await execPromise
      };
    },
    getCommandRun(accountId, runId) {
      assertAccount4(accountId);
      let entry2 = runs2.get(runId);
      if (!entry2 || entry2.accountId !== accountId)
        throw new WorkbenchError("INVALID_COMMAND", "host command run not found", { hint: "ssh_host_command_run_not_found" });
      return structuredClone(entry2.progress);
    },
    async cancelCommandRun(accountId, runId) {
      assertAccount4(accountId);
      let entry2 = runs2.get(runId);
      if (!entry2 || entry2.accountId !== accountId)
        throw new WorkbenchError("INVALID_COMMAND", "host command run not found", { hint: "ssh_host_command_run_not_found" });
      return entry2.cancel && await entry2.cancel(), entry2.promise && await entry2.promise, structuredClone(entry2.progress);
    },
    async setSshConfigWorktreeFolder(accountId, configId, worktreeFolder) {
      assertAccount4(accountId);
      let cfg = (await service2.getOverview(accountId)).sshConfigs.find((c10) => c10.id === configId);
      if (!cfg)
        throw new WorkbenchError("INVALID_COMMAND", `Unknown sshConfigs entry "${configId}"`, {
          hint: "ssh_config_not_found"
        });
      if (!cfg.canEditWorktreeFolder)
        throw new WorkbenchError("FORBIDDEN", "Worktree folder is locked by managed policy", {
          hint: "ssh_config_worktree_locked"
        });
      let cleaned = worktreeFolder?.trim() || null;
      if (cleaned !== null && !validateRemoteFolder(cleaned))
        throw new WorkbenchError("INVALID_COMMAND", 'worktreeFolder must start with "/", "~/", or be "~"', {
          hint: "ssh_folder_invalid"
        });
      let ts2 = new Date(now5()).toISOString();
      return opts.db.prepare(
        `INSERT INTO workbench_ssh_provision_overrides (id, account_id, config_id, worktree_folder, updated_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (account_id, config_id) DO UPDATE SET
             worktree_folder = excluded.worktree_folder,
             updated_at = excluded.updated_at`
      ).run(newUuid(), accountId, configId, cleaned, ts2), { configId, worktreeFolder: cleaned };
    },
    async deleteSshConfig(accountId, configId) {
      assertAccount4(accountId);
      let cfg = (await service2.getOverview(accountId)).sshConfigs.find((c10) => c10.id === configId);
      throw cfg ? cfg.managed ? new WorkbenchError("FORBIDDEN", "Managed sshConfigs connections cannot be deleted in the app", {
        hint: "ssh_config_managed_readonly"
      }) : new WorkbenchError(
        "INVALID_COMMAND",
        "Remove user sshConfigs entries by editing ~/.claude/settings.json",
        { hint: "ssh_config_edit_in_file" }
      ) : new WorkbenchError("INVALID_COMMAND", `Unknown sshConfigs entry "${configId}"`, {
        hint: "ssh_config_not_found"
      });
    },
    async getDeactivateMachinePlan(accountId, input2) {
      assertAccount4(accountId);
      let overview = await service2.getOverview(accountId), conn = null;
      input2.connectionId && (conn = opts.ssh.store.getConnection(accountId, input2.connectionId));
      let sshHost = (input2.sshHost ?? conn?.sshHost ?? "").trim();
      if (!sshHost)
        throw new WorkbenchError("INVALID_COMMAND", "connectionId or sshHost is required", {
          hint: "ssh_deactivate_target_required"
        });
      let commandStates = loadCommandStates(accountId), commandEntry = null;
      for (let hc2 of overview.hostCommands) {
        let st2 = commandStates.get(hc2.id);
        if (conn && (st2?.currentConnectionId === conn.id || st2?.earlierConnectionIds.includes(conn.id))) {
          commandEntry = {
            id: hc2.id,
            name: hc2.name,
            command: hc2.command,
            currentConnectionId: st2?.currentConnectionId ?? null
          };
          break;
        }
      }
      let sessions = opts.listSessions?.(accountId) ?? [];
      return buildDeactivateMachinePlan({
        connectionId: conn?.id ?? input2.connectionId ?? null,
        sshHost,
        commandEntry,
        sessions,
        savedConnections: overview.savedConnections,
        sshConfigs: overview.sshConfigs
      });
    },
    async deactivateMachineLocally(accountId, input2) {
      let plan = await service2.getDeactivateMachinePlan(accountId, input2), archivedSessionIds = [];
      if (input2.archiveSessions !== !1 && opts.archiveSession)
        for (let s of plan.activeSessions)
          await opts.archiveSession(accountId, s.sessionId), archivedSessionIds.push(s.sessionId);
      let deletedConnectionId = null;
      input2.deleteSavedConnection && plan.connectionId && opts.ssh.deleteConnection(accountId, plan.connectionId) && (deletedConnectionId = plan.connectionId);
      let updatedPlan = await service2.getDeactivateMachinePlan(accountId, {
        connectionId: deletedConnectionId ? null : plan.connectionId,
        sshHost: plan.sshHost
      });
      return {
        archivedSessionIds,
        deletedConnectionId,
        plan: updatedPlan
      };
    },
    windowsWrapperGuide(toolExePath, args) {
      if (!toolExePath)
        return { example: WINDOWS_WRAPPER_CMD_EXAMPLE, generated: null };
      let gen = buildWindowsWrapperCmd(toolExePath, args);
      return {
        example: WINDOWS_WRAPPER_CMD_EXAMPLE,
        generated: gen.ok ? { ok: !0, script: gen.script } : { ok: !1, reason: gen.reason, message: gen.message }
      };
    }
  };
  return service2;
}

export { assertAccount4, createSshProvisionService, defaultReadFileSync };
