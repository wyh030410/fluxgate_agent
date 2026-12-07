// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { assertLocalAbsolutePath, assertNoLinksBelow, isInside3, isValidCliSessionId, isValidProjectHash, realLocalPath } from "./paths";
import { resolveSessionFile } from "./scanner";
import { WriterLockChecker } from "./writer-lock";
import { WorkbenchError } from "../errors";

import fs68 from "node:fs";
import path84 from "node:path";
async function prepareImport(params) {
  let { projectHash, cliSessionId } = params;
  if (!isValidCliSessionId(cliSessionId))
    throw new WorkbenchError("INVALID_COMMAND", "invalid CLI session id", { hint: "cli_session_id_invalid" });
  if (!isValidProjectHash(projectHash))
    throw new WorkbenchError("INVALID_COMMAND", "invalid project hash", { hint: "project_hash_invalid" });
  let sourceConfigDir = assertLocalAbsolutePath(params.sourceConfigDir, "CLI config dir"), destConfigDir = assertLocalAbsolutePath(params.destConfigDir, "engine config dir"), srcFilePath = resolveSessionFile(sourceConfigDir, projectHash, cliSessionId), lockResult = checker.check(srcFilePath);
  if (lockResult.state === "locked_by_other")
    throw new WorkbenchError(
      "SESSION_BUSY",
      "CLI session is currently in use by another process and cannot be imported. Please close the CLI session first.",
      { detail: lockResult.reason, hint: "cli_session_in_use" }
    );
  try {
    fs68.mkdirSync(destConfigDir, { recursive: !0 });
  } catch (err) {
    throw new WorkbenchError("WORKSPACE_IO_ERROR", "engine config dir cannot be created", { detail: err.code ?? null });
  }
  let realDest = realLocalPath(destConfigDir, "engine config dir"), realSource = realLocalPath(sourceConfigDir, "CLI config dir");
  if (isInside3(realSource, realDest) || isInside3(realDest, realSource))
    throw new WorkbenchError("FORBIDDEN", "engine config dir and CLI config dir must not overlap", { hint: "config_dir_overlap" });
  let destProjectDir = path84.join(realDest, "projects", projectHash);
  assertNoLinksBelow(realDest, destProjectDir, "engine project folder");
  try {
    fs68.mkdirSync(destProjectDir, { recursive: !0 });
  } catch (err) {
    throw new WorkbenchError("WORKSPACE_IO_ERROR", "engine project folder cannot be created", { detail: err.code ?? null });
  }
  let realProjectDir = realLocalPath(destProjectDir, "engine project folder");
  if (!isInside3(realDest, realProjectDir))
    throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "engine project folder is outside the engine config dir", { hint: "link_refused" });
  let destFilePath = path84.join(realProjectDir, `${cliSessionId}.jsonl`);
  try {
    fs68.copyFileSync(srcFilePath, destFilePath, fs68.constants.COPYFILE_EXCL);
  } catch (err) {
    let code = err.code;
    throw code === "EEXIST" ? new WorkbenchError("INVALID_COMMAND", "this CLI session was already imported (file exists)", { hint: "already_imported" }) : new WorkbenchError("WORKSPACE_IO_ERROR", "CLI session could not be copied", { detail: code ?? null });
  }
  return { engineSessionId: cliSessionId, destFilePath };
}
function findImportedSession(destConfigDir, projectHash, cliSessionId) {
  if (!isValidProjectHash(projectHash) || !isValidCliSessionId(cliSessionId)) return null;
  let root2;
  try {
    root2 = assertLocalAbsolutePath(destConfigDir, "engine config dir");
  } catch {
    return null;
  }
  let destFilePath = path84.join(root2, "projects", projectHash, `${cliSessionId}.jsonl`);
  try {
    return fs68.lstatSync(destFilePath).isFile() ? (fs68.accessSync(destFilePath, fs68.constants.R_OK), destFilePath) : null;
  } catch {
    return null;
  }
}
let checker;




    checker = new WriterLockChecker();

export { checker, findImportedSession, prepareImport };
