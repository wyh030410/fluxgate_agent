// Certificate authorities for the downloads this process makes itself (updates, Git): those of this computer, and the
// company's own one that the backend checked and copied (apps/backend/src/workbench/company-network.ts). Certificates
// are still checked, only against more authorities.
import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";

type TlsApi = { getCACertificates?: (type: string) => string[]; setDefaultCACertificates?: (list: string[]) => void };
export function createOwnAuthorities(ctx: { dataDir: () => string; api?: TlsApi; log?: (line: string) => void }) {
  const api: TlsApi = ctx.api ?? (tls as TlsApi);
  let base: string[] | null = null, used: string | null = null;
  /** Reads the copy again; call it when it may have changed. */
  return function refresh(): void {
    if (!api.getCACertificates || !api.setDefaultCACertificates) return;
    try {
      let pem = "";
      try { pem = fs.readFileSync(path.join(ctx.dataDir(), "workbench", "network", "company-ca.pem"), "utf8"); } catch {}
      if (pem === used) return;
      if (!base) {
        let system: string[] = [];
        try { system = api.getCACertificates("system"); } catch {}
        base = [...new Set([...api.getCACertificates("default"), ...system])];
      }
      api.setDefaultCACertificates([...base, ...(pem.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) ?? [])]);
      used = pem;
    } catch (err) {
      ctx.log?.(`certificates: not read: ${(err as Error)?.message ?? err}`);
    }
  };
}
