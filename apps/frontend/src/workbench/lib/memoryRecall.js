/** Injected by the session: name => text of a memory file of its project. */
export const MEMORY_READER = Symbol('workbench-memory-reader');

/** Name of a memory file inside the project's memory folder, or null for a file elsewhere. */
export function memoryName(path) {
  return typeof path === 'string' ? /[\\/]memory[\\/](.+)$/.exec(path)?.[1].replace(/\\/g, '/') ?? null : null;
}
