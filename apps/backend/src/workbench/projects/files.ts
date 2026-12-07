// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";

import fs23 from "node:fs";
import path26 from "node:path";
import { randomUUID as randomUUID12 } from "node:crypto";
function invalid(message) {
  throw new WorkbenchError("INVALID_COMMAND", message);
}
function leaf(name40) {
  return (!name40 || name40.length > 200 || /[<>:"/\\|?*\x00-\x1f]/.test(name40) || /[. ]$/.test(name40) || /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(name40) || name40.startsWith(".")) && invalid("Invalid project file name"), name40;
}
function directory(parent, name40) {
  let dir = path26.join(parent, name40);
  try {
    fs23.mkdirSync(dir);
  } catch (e10) {
    if (e10.code !== "EEXIST") throw e10;
  }
  return (fs23.lstatSync(dir).isSymbolicLink() || !fs23.lstatSync(dir).isDirectory()) && invalid("Invalid project directory"), dir;
}
let MEMORY_LIMIT, LIBRARY_LIMIT, ProjectFiles;


    MEMORY_LIMIT = 1024 * 1024, LIBRARY_LIMIT = 16 * 1024 * 1024;
    ProjectFiles = class {
      constructor(dataRoot) {
        this.dataRoot = dataRoot;
      }
      dataRoot;
      root(id) {
        return isUuid(id) || invalid("Invalid project id"), fs23.mkdirSync(this.dataRoot, { recursive: !0 }), directory(directory(directory(fs23.realpathSync(this.dataRoot), "workbench"), "projects"), id);
      }
      projectRoot(id) {
        return this.root(id);
      }
      folder(id, collection) {
        let root2 = this.root(id), fresh = !fs23.existsSync(path26.join(root2, collection)), dir = directory(root2, collection);
        return fresh && collection === "memory" && fs23.writeFileSync(path26.join(dir, "MEMORY.md"), "", { flag: "wx" }), dir;
      }
      list(id, collection) {
        let dir = this.folder(id, collection);
        return fs23.readdirSync(dir, { withFileTypes: !0 }).filter((f) => f.isFile() && !f.name.startsWith(".")).flatMap((f) => {
          try {
            leaf(f.name);
          } catch {
            return [];
          }
          let stat3 = fs23.lstatSync(path26.join(dir, f.name));
          return stat3.isFile() && stat3.nlink === 1 ? [{ name: f.name, size: stat3.size }] : [];
        }).sort((a, b) => a.name.localeCompare(b.name));
      }
      read(id, collection, name40) {
        let file4 = path26.join(this.folder(id, collection), leaf(name40)), stat3 = fs23.lstatSync(file4);
        (!stat3.isFile() || stat3.nlink !== 1 || stat3.size > (collection === "memory" ? MEMORY_LIMIT : LIBRARY_LIMIT)) && invalid("Unsupported project file");
        let fd2 = fs23.openSync(file4, fs23.constants.O_RDONLY | (fs23.constants.O_NOFOLLOW ?? 0));
        try {
          let opened = fs23.fstatSync(fd2);
          return (opened.ino !== stat3.ino || opened.dev !== stat3.dev || opened.nlink !== 1) && invalid("Project file changed"), fs23.readFileSync(fd2);
        } finally {
          fs23.closeSync(fd2);
        }
      }
      write(id, collection, name40, bytes) {
        bytes.length > (collection === "memory" ? MEMORY_LIMIT : LIBRARY_LIMIT) && invalid("Project file too large");
        let dir = this.folder(id, collection), target = path26.join(dir, leaf(name40)), tmp = path26.join(dir, "." + randomUUID12());
        fs23.writeFileSync(tmp, bytes, { flag: "wx" });
        try {
          fs23.renameSync(tmp, target);
        } finally {
          fs23.rmSync(tmp, { force: !0 });
        }
      }
      remove(id, collection, name40) {
        fs23.rmSync(path26.join(this.folder(id, collection), leaf(name40)), { force: !0 });
      }
      clear(id) {
        let root2 = this.root(id);
        for (let name40 of ["memory", "library", ".memory-migrated.json"]) fs23.rmSync(path26.join(root2, name40), { recursive: !0, force: !0 });
      }
    };

export { LIBRARY_LIMIT, MEMORY_LIMIT, ProjectFiles, directory, invalid, leaf };
