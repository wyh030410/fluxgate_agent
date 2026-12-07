// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

import { readFileSync as readFileSync4 } from "node:fs";
function approvedSettingsReader(file4) {
  return () => {
    let raw2;
    try {
      raw2 = readFileSync4(file4, "utf8");
    } catch (err) {
      if (err.code === "ENOENT") return {};
      throw new WorkbenchError("WORKSPACE_IO_ERROR", "Cannot read approved environment settings");
    }
    try {
      let data = JSON.parse(raw2.replace(/^\uFEFF/, ""));
      if (!data || typeof data != "object" || Array.isArray(data)) throw Error();
      if (data.env === void 0) return {};
      if (!data.env || typeof data.env != "object" || Array.isArray(data.env)) throw Error();
      return Object.fromEntries(Object.entries(data.env).filter((pair) => typeof pair[1] == "string"));
    } catch {
      throw new WorkbenchError("INVALID_COMMAND", "Invalid approved environment settings", { hint: "invalid_variables" });
    }
  };
}

export { approvedSettingsReader };
