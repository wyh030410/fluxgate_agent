import { build } from "esbuild";
await build({entryPoints:["src/index.ts"],bundle:true,platform:"node",format:"esm",outfile:"build/backend.mjs",target:"node20"});
