// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { splitSshHost } from "../connection-form";
import { buildMachineCostWarning } from "./host-commands";

function sameMachineHost(a, b) {
  let sa2 = splitSshHost(a.trim()), sb2 = splitSshHost(b.trim());
  return sa2.host.toLowerCase() === sb2.host.toLowerCase();
}
function buildDeactivateMachinePlan(input2) {
  let targetHost = input2.sshHost.trim(), activeSessions = input2.sessions.filter(
    (s) => input2.connectionId && s.connectionId === input2.connectionId || sameMachineHost(s.sshHost, targetHost)
  ).filter((s) => !s.archived), isCurrentCommandHost = !!(input2.commandEntry && input2.connectionId && input2.commandEntry.currentConnectionId === input2.connectionId), otherMatchingConnections = [];
  for (let c10 of input2.savedConnections)
    c10.id !== input2.connectionId && sameMachineHost(c10.sshHost, targetHost) && otherMatchingConnections.push({ id: c10.id, name: c10.name, kind: "saved" });
  for (let cfg of input2.sshConfigs)
    sameMachineHost(cfg.sshHost, targetHost) && otherMatchingConnections.push({ id: cfg.id, name: cfg.name, kind: "ssh_config" });
  let entryForWarning = input2.commandEntry ?? {
    id: input2.connectionId ?? "manual-connection",
    name: targetHost,
    command: "<your-provisioning-tool>"
  };
  return {
    connectionId: input2.connectionId,
    sshHost: targetHost,
    commandEntryId: input2.commandEntry?.id ?? null,
    isCurrentCommandHost,
    activeSessions,
    otherMatchingConnections,
    steps: [
      {
        step: 1,
        id: "find_sessions",
        completed: !0
      },
      {
        step: 2,
        id: "archive_sessions",
        completed: activeSessions.length === 0
      },
      {
        step: 3,
        id: "replace_or_remove_entry",
        completed: !isCurrentCommandHost
      },
      {
        step: 4,
        id: "delete_other_connections",
        completed: otherMatchingConnections.length === 0
      },
      {
        step: 5,
        id: "restart_app",
        completed: !1
      },
      {
        step: 6,
        id: "delete_with_tool",
        completed: !1
      }
    ],
    costWarning: buildMachineCostWarning({
      reason: "entry_removed",
      entry: entryForWarning,
      printedHost: targetHost
    }),
    cloudControl: {
      supported: !1,
      grayReason: "fluxgate_cloud_not_configured"
    }
  };
}

export { buildDeactivateMachinePlan, sameMachineHost };
