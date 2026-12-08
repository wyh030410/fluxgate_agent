# Reconstruction notes — pass 1

Completed: monorepo scaffold; runnable desktop entry, hardened Fluxgate login-window controller, recovered source artifact for all 58 split `main/src` and `preload/src` modules, backend login/integration slice, mock gateway and test. The six backend modules inlined by the original Electron main are represented by the clean backend integration slice rather than copied into Electron code.

Partial: the recovered desktop artifacts retain esbuild's flattened scope; their original import graph requires a later pass. Backend routes beyond auth and the remaining backend modules are TODO. The current backend persistence is an in-memory compatibility implementation; replace it with the recovered Drizzle/better-sqlite schema in a later pass.

Dependencies are inferred as TypeScript, esbuild, Electron, Hono, Drizzle ORM and better-sqlite3. `npm install` and npm-script invocation could not complete in this sandbox because process spawning is denied (`EPERM`), even with its cache relocated; the no-dependency login-flow test passed directly with Node's TypeScript stripping. No signing key is included; configure one externally.

## Pass 3

- Replaced the obsolete stub-only login test with a test bundle of the reconstructed integration modules.  It exercises loopback PKCE callback, authorization-code exchange, `/me`, catalog sync, `aiServiceConfigs` platform rows, refresh, 429 retry, 401 key re-ensure, 409 cached-key removal, and logout disablement against `tools/mock-gateway`.
- `FLUXGATE_SITE_ORIGIN` now configures the site/gateway origin (default: `https://fluxgate.example`), and the test asserts that it controls the authorization URL.
- Added real `drizzle-orm`, `dotenv`, `zod`, Hono, and Hono Node-server package declarations needed by the recovered database and build paths.  `npm run typecheck`, `npm test`, and `npm run build` pass on this checkout.
- Restored and rebranded the extracted prebuilt SPA, extension, remote host, workspace template, workbench helpers, and licenses into their target layout. Development desktop and backend static paths now point at `apps/frontend/prebuilt`.
- The built backend smoke launch still stops before binding a port because several mechanically split workbench/agent modules retain missing third-party imports (first unresolved runtime symbol: `Workspace` in `src/agents/skills.ts`). This is a reconstruction gap, not a gateway/login failure; do not ship until those original imports have been restored.
- `@ts-nocheck` is still present in mechanically recovered backend integration/db/routes modules. The repository-level typecheck passes because those files are explicitly exempt; restoring their declarations remains a follow-up reconstruction task.
