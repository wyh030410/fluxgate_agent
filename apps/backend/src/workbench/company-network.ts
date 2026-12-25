// Settings > Desktop > Network: a certificate authority of the user's own network and a client certificate.
// Kept as rows of the machine settings that the settings interface neither lists nor sets: paths only, and the password
// of the key encrypted (the key for that is protected by the operating system). Read again at every start, so a
// renewed file counts from then on. The engine reads the same files through the variables of Claude Code.
import fs from "node:fs";
import path from "node:path";
import { CertificateFileError, readAuthorities, readClientCertificate, trustAuthorities, useClientCertificate, type CertificateInfo, type CertificateProblem } from "../utils/own-certificates";
import { derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret } from "./credentials/crypto";
import { WorkbenchError } from "./errors";

const CA = "network.companyCa", CLIENT = "network.clientCertificate", PURPOSE = "network-client-key";
interface Store {
  getSetting(scope: string, owner: string, key: string): any;
  setSetting(scope: string, owner: string, key: string, value: unknown): void;
}
type Problem = CertificateProblem | "password_unreadable";
export interface CompanyNetworkStatus {
  ca: { file: string; certificates: CertificateInfo[]; problem: Problem | null } | null;
  client: { certFile: string; keyFile: string; certificate: CertificateInfo | null; /** Claude Code shows it too, in its own requests (reading web pages). */ engine: boolean; problem: Problem | null } | null;
}

export class CompanyNetwork {
  #status: CompanyNetworkStatus = { ca: null, client: null };
  #env: Record<string, string> = {};
  constructor(private readonly opts: {
    store: () => Store;
    /** Folder of our own for the authorities as the engine reads them. */
    dir: string;
    secretKey?: () => Buffer | null;
    /** Engines that run have the old variables. */
    changed?: () => void;
    log?: (line: string) => void;
  }) {}
  #get = (key: string) => this.opts.store().getSetting("machine", "machine", key) ?? null;
  #set = (key: string, value: unknown) => this.opts.store().setSetting("machine", "machine", key, value);
  #key() {
    const master = (this.opts.secretKey ?? envSecretKeyProvider())();
    return master ? derivePurposeKey(master, PURPOSE) : null;
  }
  get caCopy() { return path.join(this.opts.dir, "company-ca.pem"); }

  /** Reads both files again and applies what can be used; what cannot is said in the status and left out. */
  load(): CompanyNetworkStatus {
    const env: Record<string, string> = {}, status: CompanyNetworkStatus = { ca: null, client: null };
    const problemOf = (err: unknown): Problem => (err instanceof CertificateFileError ? err.code : "file_unreadable");
    const ca = this.#get(CA), client = this.#get(CLIENT);
    let pem: string | null = null;
    if (ca?.file) {
      status.ca = { file: ca.file, certificates: [], problem: null };
      try {
        const read = readAuthorities(ca.file);
        // Our own copy: text form whatever the file is, and certificates only.
        fs.mkdirSync(this.opts.dir, { recursive: true });
        fs.writeFileSync(this.caCopy, read.pem);
        pem = read.pem, status.ca.certificates = read.certificates, env.NODE_EXTRA_CA_CERTS = this.caCopy;
      } catch (err) {
        status.ca.problem = problemOf(err);
      }
    }
    if (!pem) fs.rmSync(this.caCopy, { force: true });
    trustAuthorities(pem);
    let tls = null;
    if (client?.certFile && client?.keyFile) {
      status.client = { certFile: client.certFile, keyFile: client.keyFile, certificate: null, engine: false, problem: null };
      const key = client.password ? this.#key() : null, password = client.password && key ? openSecret(client.password, key, PURPOSE) : null;
      if (client.password && password === null) status.client.problem = "password_unreadable";
      else
        try {
          const read = readClientCertificate(client.certFile, client.keyFile, password);
          tls = read.tls, status.client.certificate = read.certificate;
          // The engine hands its variables to every command it runs, so it never gets a password
          // (CLAUDE_CODE_CLIENT_KEY_PASSPHRASE): with a protected key only the app's own requests show the certificate.
          if (!read.tls.passphrase) env.CLAUDE_CODE_CLIENT_CERT = client.certFile, env.CLAUDE_CODE_CLIENT_KEY = client.keyFile, status.client.engine = true;
        } catch (err) {
          status.client.problem = problemOf(err);
        }
    }
    useClientCertificate(tls);
    this.#env = env;
    for (const [what, part] of Object.entries(status)) if (part?.problem) this.opts.log?.(`company network: ${what} not used: ${part.problem}`);
    return (this.#status = status);
  }
  status = () => this.#status;
  /** For an engine on this computer. */
  engineEnv = (): Record<string, string> => ({ ...this.#env });

  #save(key: string, value: unknown): CompanyNetworkStatus {
    this.#set(key, value);
    const status = this.load();
    this.opts.changed?.();
    return status;
  }
  /** Saved only when it can be used. */
  setAuthority(file: string | null): CompanyNetworkStatus {
    if (file !== null) this.#check(() => readAuthorities(this.#absolute(file)));
    return this.#save(CA, file === null ? null : { file });
  }
  setClient(value: { certFile: string; keyFile: string; password?: string | null } | null): CompanyNetworkStatus {
    if (value === null) return this.#save(CLIENT, null);
    const { certFile, keyFile } = value;
    const read = this.#check(() => readClientCertificate(this.#absolute(certFile), this.#absolute(keyFile), value.password));
    let password: string | null = null;
    if (read.tls.passphrase) {
      const key = this.#key();
      if (!key) throw new WorkbenchError("INVALID_COMMAND", "the password cannot be kept safely on this computer", { hint: "certificate_password_storage" });
      password = sealSecret(read.tls.passphrase, key, PURPOSE);
    }
    return this.#save(CLIENT, { certFile, keyFile, password });
  }
  #absolute(file: string) {
    if (!path.isAbsolute(file) || /[\x00-\x1f]/.test(file)) throw new CertificateFileError("file_missing");
    return file;
  }
  #check<T>(run: () => T): T {
    try {
      return run();
    } catch (err) {
      if (err instanceof CertificateFileError) throw new WorkbenchError("INVALID_COMMAND", "the certificate cannot be used", { hint: `certificate_${err.code}` });
      throw err;
    }
  }
}
