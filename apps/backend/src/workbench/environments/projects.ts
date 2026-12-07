// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAbsoluteLocalPath } from "../contracts/commands";
import { WorkbenchError } from "../errors";

import { basename as basename2, relative as relative3 } from "node:path";
import { realpathSync as realpathSync4, statSync as statSync4 } from "node:fs";
function environmentProjects(store2, resolveHandle) {
  return {
    project(owner, id) {
      let project2 = store2.getProject(owner, id);
      if (!project2 || project2.workspaceKind !== "local") throw new WorkbenchError("PROJECT_NOT_FOUND", "Local project unavailable");
      return project2;
    },
    pickedFolders: {
      resolveHandle,
      register(owner, root2) {
        return store2.listProjects(owner).find((p) => p.workspaceKind === "local" && relative3(p.rootPath, root2) === "")?.id ?? store2.createProject({ accountId: owner, title: basename2(root2) || root2, rootPath: root2 }).id;
      }
    },
    verifyDirectory(root2) {
      try {
        if (isAbsoluteLocalPath(root2) && relative3(realpathSync4.native(root2), root2) === "" && statSync4(root2).isDirectory()) return;
      } catch {
      }
      throw new WorkbenchError("PROJECT_DIR_INVALID", "Choose the project folder again", { hint: "choose_folder_again" });
    }
  };
}

export { environmentProjects };
