import { build } from "esbuild";
await Promise.all([build({entryPoints:["src/main.ts"],bundle:true,platform:"node",format:"cjs",outfile:"dist/main.js",external:["electron"],target:"node20"}),build({entryPoints:["src/preload.ts"],bundle:true,platform:"node",format:"cjs",outfile:"dist/preload.js",external:["electron"],target:"node20"})]);
