// What is left of the agent framework of the retired script agents. Nothing in the app asks a model by itself any
// more (services/engine-only.ts), but the agents' definitions are still read: their prompts and skills can be edited.
// @mastra/core and the @ai-sdk providers only served those agents and were two thirds of the backend bundle, loaded
// at every start (docs/RECONSTRUCTION-NOTES.md, "Start-up time and memory").
import fs from "node:fs";
import path from "node:path";
import { assertDirectModelCall } from "../services/engine-only";

export const createTool = <T>(tool: T): T => tool;

export class RequestContext extends Map<string, unknown> {}

export class Agent {
  id?: string;
  name?: string;
  constructor(options: Record<string, unknown>) {
    Object.assign(this, options);
  }
  async generate(): Promise<never> {
    return assertDirectModelCall();
  }
  async stream(): Promise<never> {
    return assertDirectModelCall();
  }
}

export class Mastra {
  #agents: Record<string, Agent>;
  constructor({ agents }: { agents: Record<string, Agent> }) {
    this.#agents = agents;
  }
  getAgent(id: string): Agent {
    const agent = this.#agents[id];
    if (!agent) throw new Error(`Agent with name ${id} not found`);
    return agent;
  }
}

/** Files below one folder; a path that leaves it, also through a link, is refused. */
export class LocalFilesystem {
  readonly basePath: string;
  constructor({ basePath }: { basePath: string; instructions?: string }) {
    this.basePath = path.resolve(basePath);
  }
  #resolve(relative: string): string {
    const full = path.resolve(this.basePath, relative);
    if (!inside(full, this.basePath)) throw new Error("path outside the workspace");
    let existing = full;
    while (!fs.existsSync(existing) && path.dirname(existing) !== existing) existing = path.dirname(existing);
    if (inside(existing, this.basePath) && !inside(fs.realpathSync(existing), fs.realpathSync(this.basePath))) throw new Error("path outside the workspace");
    return full;
  }
  async exists(file: string): Promise<boolean> {
    return fs.existsSync(this.#resolve(file));
  }
  async readFile(file: string, options?: { encoding?: BufferEncoding }): Promise<string | Buffer> {
    return fs.promises.readFile(this.#resolve(file), options ?? {});
  }
  async writeFile(file: string, content: string, options: { recursive?: boolean; overwrite?: boolean } = {}): Promise<void> {
    const full = this.#resolve(file);
    if (options.recursive) await fs.promises.mkdir(path.dirname(full), { recursive: true });
    await fs.promises.writeFile(full, content, { flag: options.overwrite === false ? "wx" : "w" });
  }
  async deleteFile(file: string): Promise<void> {
    await fs.promises.unlink(this.#resolve(file));
  }
  async rmdir(dir: string, options: { recursive?: boolean } = {}): Promise<void> {
    const full = this.#resolve(dir);
    if (full === this.basePath) throw new Error("the workspace itself is not removed");
    await fs.promises.rm(full, { recursive: options.recursive === true });
  }
}
function inside(child: string, parent: string): boolean {
  const rel = path.relative(parent, child);
  return rel === "" || !rel.startsWith("..") && !path.isAbsolute(rel);
}

export type Skill = { name: string; description: string; path: string; instructions: string };

export class Workspace {
  readonly filesystem: LocalFilesystem;
  readonly skills: { list(): Promise<Skill[]>; get(skillPath: string): Promise<Skill | null>; refresh(): Promise<void>; maybeRefresh(): Promise<void> };
  constructor({ filesystem, skills }: { id: string; name: string; filesystem: LocalFilesystem; skills: () => string[] }) {
    this.filesystem = filesystem;
    const read = async (skillPath: string): Promise<Skill | null> => {
      try {
        return parseSkill(skillPath, String(await filesystem.readFile(`${skillPath}/SKILL.md`, { encoding: "utf-8" })));
      } catch {
        return null;
      }
    };
    this.skills = {
      // Read when asked for: these lists are short and only an editor page wants them.
      list: async () => (await Promise.all(skills().map(read))).filter((s) => s !== null),
      get: async (skillPath) => skills().includes(skillPath) ? read(skillPath) : null,
      refresh: async () => {},
      maybeRefresh: async () => {}
    };
  }
}
/** A skill whose header has no name and description is not a skill. */
function parseSkill(skillPath: string, raw: string): Skill | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  const field = (key: string) => m && new RegExp(`^${key}:[ \\t]*(.*?)[ \\t]*$`, "m").exec(m[1].replace(/\r/g, ""))?.[1].replace(/^(["'])(.*)\1$/, "$2");
  const name = field("name"), description = field("description");
  return m && name && description ? { name, description, path: skillPath, instructions: raw.slice(m[0].length).trim() } : null;
}
