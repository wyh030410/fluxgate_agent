// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { classifyContainerError, containerProxyCommandTemplates, parseContainerProxyCommand } from "./container";
import { runMatchHostComparison } from "./match-host";
import { buildDynamicForwardCommand, buildLocalForwardCommand, buildPortForwardCommands, buildRemoteForwardCommand, classifyPortForwardError } from "./port-forward";
import { buildFail2banGuidance, detectProbeLines } from "./probe-diagnosis";
import { validateCaFile, validateProxyUrl } from "./proxy";
import { parseRemoteProxyVars, remoteProxyDiagScript } from "./remote-diag";
import { detectAwsCredentials } from "./shell-env";
import { WINDOWS_REMOTE_MATRIX, WINDOWS_REMOTE_NOTES, findWindowsEntry, testedEntries, testedSupportedEntries } from "./windows-matrix";

function createSshNetworkService(opts = {}) {
  let runSshG = opts.runSshG ?? (async () => ({ stdout: "", stderr: "runSshG not configured" }));
  return {
    // SSH-07
    validateCaFile,
    validateProxyUrl,
    // SSH-08
    remoteProxyDiagScript,
    parseRemoteProxyVars,
    // SSH-13/14
    parseContainerProxyCommand,
    containerProxyCommandTemplates,
    classifyContainerError,
    // SSH-15/16
    detectAwsCredentials,
    // SSH-18
    runMatchHostComparison: (host, matchOpts) => runMatchHostComparison(runSshG, host, matchOpts),
    // SSH-20
    buildLocalForwardCommand,
    buildRemoteForwardCommand,
    buildDynamicForwardCommand,
    buildPortForwardCommands,
    classifyPortForwardError,
    // SSH-21
    getWindowsMatrix: () => WINDOWS_REMOTE_MATRIX,
    getWindowsNotes: () => WINDOWS_REMOTE_NOTES,
    findWindowsEntry,
    testedEntries,
    testedSupportedEntries,
    // SSH-43
    detectProbeLines,
    // SSH-44
    buildFail2banGuidance
  };
}

export { createSshNetworkService };
