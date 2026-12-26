/** Which files Claude may put in front of the user (send_file): those it may read without asking, and no secrets. */
import fs from "node:fs";
import path from "node:path";
import { ProjectFileError } from "../preview-servers/project-files";
import { checkSessionFiles } from "../preview-servers/page-upload";

const SECRET_FOLDER = /(^|\/)\.(ssh|aws|gnupg|azure|kube)(\/|$)/i;
const SECRET_NAME = /^(id_(rsa|dsa|ecdsa|ed25519)|\.npmrc|\.netrc|_netrc|\.pgpass|\.git-credentials|credentials(\.json)?|secrets?\.(json|ya?ml|toml|txt|env))$/i;
const SECRET_TYPE = /\.(pem|pfx|p12|ppk|jks|keystore|kdbx)$/i;

function holdsPrivateKey(real: string) {
  const fd = fs.openSync(real, "r"), head = Buffer.alloc(4096);
  try {
    return head.toString("latin1", 0, fs.readSync(fd, head, 0, head.length, 0)).includes("PRIVATE KEY-----");
  } finally {
    fs.closeSync(fd);
  }
}

/** All or nothing: the first file that may not be shown stops the call. */
export function checkSendFiles(asked: string[], cwd: string, access: any) {
  const files = checkSessionFiles(asked, cwd, access, { verb: "shown", none: "Nothing was shown." });
  for (const file of files) {
    const real = file.real.replace(/\\/g, "/"), name = path.basename(real);
    if (SECRET_FOLDER.test(real) || SECRET_NAME.test(name) || SECRET_TYPE.test(name) || holdsPrivateKey(file.real)) throw new ProjectFileError(`${name} cannot be shown: it looks like a key or a password file. Nothing was shown.`);
  }
  return files;
}
