// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WORKBENCH_ERRORS } from "../contracts/errors";
import { SUPPORT_LOG_IDS, availableSupportLogs, previewSupportLogs } from "./logs";
import { createSupportZip } from "./zip";

import { randomUUID as randomUUID20 } from "node:crypto";
import os14 from "node:os";
function version3(value) {
  return typeof value == "string" && /^\d{1,5}\.\d{1,5}\.\d{1,5}(?:[-+][0-9A-Za-z.-]{1,50})?$/.test(value) ? value : null;
}
function account(value) {
  if (!/^(?:fluxgate|local|pending):[^\s\x00-\x1f]{1,200}$/.test(value)) throw new SupportInputError("invalid_input");
}
function createSupportService(options4) {
  let now5 = options4.now ?? Date.now, previews = /* @__PURE__ */ new Map(), networkJobs = /* @__PURE__ */ new Map(), prune = () => {
    for (let [id, item] of previews) item.expires <= now5() && previews.delete(id);
  }, metadataFor = async (accountId) => {
    account(accountId);
    let metadata = await options4.metadata(accountId), applicationVersion = version3(metadata.applicationVersion);
    if (!applicationVersion) throw new Error("Application version unavailable");
    return { applicationVersion, engineVersion: version3(metadata.engineVersion), errorCodes: [...new Set(metadata.errorCodes.filter((code) => Object.hasOwn(WORKBENCH_ERRORS, code)))].slice(0, 30) };
  };
  return {
    async overview(accountId) {
      let metadata = await metadataFor(accountId), logs = [];
      try {
        logs = await availableSupportLogs(options4.logDirectory);
      } catch {
      }
      return { ...metadata, logs: logs.map((log2) => ({ id: log2.id, name: log2.name })), uploadByDefault: !1 };
    },
    async preview(accountId, selectedLogs = []) {
      if (!Array.isArray(selectedLogs) || selectedLogs.length > SUPPORT_LOG_IDS.length || new Set(selectedLogs).size !== selectedLogs.length || selectedLogs.some((id) => !SUPPORT_LOG_IDS.includes(id))) throw new SupportInputError("invalid_input");
      let metadata = await metadataFor(accountId), logs = selectedLogs.length ? await previewSupportLogs(options4.logDirectory, selectedLogs, options4.secrets?.()) : [], report = {
        v: 1,
        application: "Fluxgate",
        ...metadata,
        os: { platform: os14.platform(), release: os14.release(), arch: os14.arch() },
        createdAt: new Date(now5()).toISOString(),
        logs: logs.map(({ name: name40, truncated, omittedLines }) => ({ name: name40, truncated, omittedLines })),
        privacy: { upload: !1, projectContents: !1, credentials: !1, remoteHelperLogs: !1, logMessages: !1 }
      }, previewId = randomUUID20(), expires = now5() + 600 * 1e3, value = { previewId, expiresAt: new Date(expires).toISOString(), report, reportText: JSON.stringify(report, null, 2), logs };
      for (prune(); previews.size >= 20; ) previews.delete(previews.keys().next().value);
      return previews.set(previewId, { accountId, expires, value: structuredClone(value) }), value;
    },
    export(accountId, previewId, reviewed) {
      if (account(accountId), prune(), reviewed !== !0) throw new SupportInputError("review_required");
      let item = previews.get(previewId);
      if (!item || item.accountId !== accountId) throw new SupportInputError("preview_expired");
      let value = item.value, bytes = createSupportZip([
        { name: "report.json", text: value.reportText },
        { name: "README.txt", text: `Fluxgate local support bundle. Nothing was uploaded.
Only operational log metadata is retained; arbitrary messages and project content are omitted.
Review filenames and usernames before sharing. Remote helper logs are not included.
` },
        ...value.logs.map((log2) => ({ name: log2.name, text: log2.text }))
      ]);
      return { filename: `fluxgate-support-${value.report.createdAt.replace(/[:.]/g, "-")}.zip`, bytes };
    },
    diagnose(accountId) {
      account(accountId);
      let existing = networkJobs.get(accountId);
      if (existing) return existing;
      let job = options4.network(accountId).finally(() => networkJobs.delete(accountId));
      return networkJobs.set(accountId, job), job;
    },
    dispose() {
      previews.clear();
    }
  };
}
let SupportInputError;



    SupportInputError = class extends Error {
      constructor(reason) {
        super(reason);
        this.reason = reason;
      }
      reason;
    };

export { SupportInputError, account, createSupportService, version3 };
