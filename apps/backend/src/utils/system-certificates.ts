// Certificates the computer trusts (a company's own authority, a security product) count for requests of this
// process too, next to the bundled ones, as in Claude Code and in every browser. Checking itself stays strict.
import tls from "node:tls";

interface CertificateApi {
  getCACertificates?: (type?: "default" | "system" | "bundled") => string[];
  setDefaultCACertificates?: (certs: string[]) => void;
}

/** Returns how many certificates of the computer were added, or null when they could not be read. */
export function trustSystemCertificates(api: CertificateApi = tls as CertificateApi, log: (line: string) => void = (line) => console.log(line)): number | null {
  if (!api.getCACertificates || !api.setDefaultCACertificates) return null;
  try {
    const known = new Set(api.getCACertificates("default"));
    const added = api.getCACertificates("system").filter((cert) => !known.has(cert));
    if (added.length) api.setDefaultCACertificates([...known, ...added]);
    return added.length;
  } catch (err) {
    log(`[startup] certificates of this computer not read: ${(err as Error)?.message ?? err}`);
    return null;
  }
}
