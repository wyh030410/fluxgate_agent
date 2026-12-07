# Reconstruction notes — pass 1

Completed: monorepo scaffold; runnable desktop entry, hardened Fluxgate login-window controller, recovered source artifact for all 58 split `main/src` and `preload/src` modules, backend login/integration slice, mock gateway and test. The six backend modules inlined by the original Electron main are represented by the clean backend integration slice rather than copied into Electron code.

Partial: the recovered desktop artifacts retain esbuild's flattened scope; their original import graph requires a later pass. Backend routes beyond auth and the remaining backend modules are TODO. The current backend persistence is an in-memory compatibility implementation; replace it with the recovered Drizzle/better-sqlite schema in a later pass.

Dependencies are inferred as TypeScript, esbuild, Electron, Hono, Drizzle ORM and better-sqlite3. `npm install` and npm-script invocation could not complete in this sandbox because process spawning is denied (`EPERM`), even with its cache relocated; the no-dependency login-flow test passed directly with Node's TypeScript stripping. No signing key is included; configure one externally.
