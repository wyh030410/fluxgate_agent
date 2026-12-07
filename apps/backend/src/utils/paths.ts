// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path6 from "path";
import { fileURLToPath as fileURLToPath4 } from "url";
let __dirname4, repoRoot2, DATA_ROOT, STORAGE_ROOT;

    __dirname4 = path6.dirname(fileURLToPath4(import.meta.url)), repoRoot2 = path6.resolve(__dirname4, "../../.."), DATA_ROOT = (process.env.FLUXGATE_STUDIO_DATA_DIR || process.env.HUOBAO_DATA_DIR) ?? (process.env.STORAGE_PATH ? path6.dirname(path6.resolve(process.env.STORAGE_PATH)) : path6.join(repoRoot2, "data")), STORAGE_ROOT = process.env.STORAGE_PATH ?? path6.join(DATA_ROOT, "static");

export { DATA_ROOT, STORAGE_ROOT, __dirname4, repoRoot2 };
