// What a company network may ask for: its own certificate authority, given as a file, and a client certificate that
// says which computer calls. Both come from Settings (workbench/company-network.ts) and hold for the requests of this
// process; the engine gets them as the variables Claude Code reads. Checking of servers is never relaxed.
import { X509Certificate, createPrivateKey } from "node:crypto";
import fs from "node:fs";
import tls from "node:tls";

export type CertificateProblem =
  | "file_missing" | "file_unreadable" | "file_too_large" | "not_a_certificate" | "not_an_authority" | "certificate_expired"
  | "is_pfx" | "not_pem" | "not_a_key" | "key_password_needed" | "key_password_wrong" | "key_does_not_match";
export class CertificateFileError extends Error {
  constructor(public code: CertificateProblem) { super(code); }
}
export interface CertificateInfo { name: string; expires: string }
export interface ClientTls { cert: string; key: string; passphrase?: string }

const MAX_FILE = 1024 * 1024;
const PEM = /-----BEGIN (?:TRUSTED |X509 )?CERTIFICATE-----[\s\S]+?-----END (?:TRUSTED |X509 )?CERTIFICATE-----/g;

function readFile(file: string): Buffer {
  let fd: number | null = null;
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile()) throw new CertificateFileError("file_unreadable");
    if (stat.size > MAX_FILE) throw new CertificateFileError("file_too_large");
    fd = fs.openSync(file, "r");
    return fs.readFileSync(fd);
  } catch (err) {
    if (err instanceof CertificateFileError) throw err;
    throw new CertificateFileError((err as NodeJS.ErrnoException)?.code === "ENOENT" ? "file_missing" : "file_unreadable");
  } finally {
    if (fd !== null) fs.closeSync(fd);
  }
}
const isPfx = (file: string) => /\.(?:pfx|p12)$/i.test(file);
/** "Example Corp Root CA" of a subject like "C=DE\nO=Example\nCN=Example Corp Root CA". */
function nameOf(cert: X509Certificate): string {
  const parts = new Map((cert.subject ?? "").split("\n").map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)] as [string, string]));
  return (parts.get("CN") || parts.get("O") || parts.get("OU") || cert.serialNumber).slice(0, 200);
}
const infoOf = (cert: X509Certificate): CertificateInfo => ({ name: nameOf(cert), expires: new Date(cert.validTo).toISOString() });
const expired = (cert: X509Certificate) => Date.parse(cert.validTo) < Date.now();

/** The authorities in a file, as text blocks or as Windows exports it (.cer, binary). Only certificates are taken from it. */
export function readAuthorities(file: string): { pem: string; certificates: CertificateInfo[] } {
  if (isPfx(file)) throw new CertificateFileError("is_pfx");
  const raw = readFile(file), blocks = raw.toString("latin1").match(PEM);
  let certs: X509Certificate[];
  try {
    certs = (blocks ?? [raw]).map((b) => new X509Certificate(b));
  } catch {
    throw new CertificateFileError("not_a_certificate");
  }
  certs = certs.filter((c) => c.ca || c.checkIssued(c));
  if (!certs.length) throw new CertificateFileError("not_an_authority");
  certs = certs.filter((c) => !expired(c));
  if (!certs.length) throw new CertificateFileError("certificate_expired");
  return { pem: certs.map((c) => c.toString().trim()).join("\n") + "\n", certificates: certs.map(infoOf) };
}

/** A client certificate and its key. Both stay where they are: only the paths are kept. */
export function readClientCertificate(certFile: string, keyFile: string, passphrase?: string | null): { tls: ClientTls; certificate: CertificateInfo } {
  if (isPfx(certFile) || isPfx(keyFile)) throw new CertificateFileError("is_pfx");
  const raw = readFile(certFile), cert = raw.toString("utf8"), key = readFile(keyFile).toString("utf8");
  const first = cert.match(PEM)?.[0];
  if (!first) {
    try { new X509Certificate(raw); } catch { throw new CertificateFileError("not_a_certificate"); }
    throw new CertificateFileError("not_pem");
  }
  let own: X509Certificate;
  try { own = new X509Certificate(first); } catch { throw new CertificateFileError("not_a_certificate"); }
  const block = /-----BEGIN ((?:[A-Z0-9]+ )*)PRIVATE KEY-----[\s\S]+?-----END (?:[A-Z0-9]+ )*PRIVATE KEY-----/.exec(key);
  if (!block) throw new CertificateFileError("not_a_key");
  const locked = block[1].includes("ENCRYPTED") || /Proc-Type:[^\n]*ENCRYPTED/i.test(block[0]);
  if (locked && !passphrase) throw new CertificateFileError("key_password_needed");
  let secret;
  try {
    secret = createPrivateKey(locked ? { key: block[0], passphrase: passphrase! } : { key: block[0] });
  } catch {
    throw new CertificateFileError(locked ? "key_password_wrong" : "not_a_key");
  }
  if (!own.checkPrivateKey(secret)) throw new CertificateFileError("key_does_not_match");
  if (expired(own)) throw new CertificateFileError("certificate_expired");
  return { tls: { cert, key: block[0], ...(locked ? { passphrase: passphrase! } : {}) }, certificate: infoOf(own) };
}

let client: ClientTls | null = null, version = 0;
let base: string[] | null = null;
/** Counts the authorities of `pem` for the requests of this process, in place of the ones given before. */
export function trustAuthorities(pem: string | null, api: Pick<typeof tls, never> & { getCACertificates?: any; setDefaultCACertificates?: any } = tls as any): boolean {
  if (!api.getCACertificates || !api.setDefaultCACertificates) return pem === null;
  if (!pem && !base) return true;
  base ??= api.getCACertificates("default") as string[];
  api.setDefaultCACertificates([...base, ...(pem?.match(PEM) ?? [])]);
  version++;
  return true;
}

export function useClientCertificate(value: ClientTls | null): void {
  if (value !== client) client = value, version++;
}
export const clientCertificate = () => client;
/** Changes with every change here, so that a connection made before is not used again. */
export const certificatesVersion = () => version;

/** What a refused TLS connection means for the user, or null when it is about something else. */
export function certificateFailure(err: unknown): "SERVER_CERTIFICATE_UNKNOWN" | "CLIENT_CERTIFICATE_REFUSED" | null {
  let e = err as { code?: unknown; message?: unknown; cause?: unknown } | null;
  if (e?.cause && typeof e.cause === "object") e = e.cause as typeof e;
  const code = String(e?.code ?? "");
  if (/^(?:SELF_SIGNED_CERT_IN_CHAIN|DEPTH_ZERO_SELF_SIGNED_CERT|UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT(?:_LOCALLY)?)$/.test(code)) return "SERVER_CERTIFICATE_UNKNOWN";
  return /ALERT_(?:CERTIFICATE_REQUIRED|BAD_CERTIFICATE|UNKNOWN_CA|CERTIFICATE_UNKNOWN|CERTIFICATE_EXPIRED|UNSUPPORTED_CERTIFICATE)/.test(`${code} ${String(e?.message ?? "").toUpperCase().replace(/ /g, "_")}`) ? "CLIENT_CERTIFICATE_REFUSED" : null;
}
