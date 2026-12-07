// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { HELPER_VERSION } from "./protocol";

import fs82 from "node:fs";
function readHelperBundle(file4) {
  try {
    return { version: HELPER_VERSION, bytes: fs82.readFileSync(file4) };
  } catch {
    return null;
  }
}

export { readHelperBundle };
