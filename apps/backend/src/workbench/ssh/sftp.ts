// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sftpCmd } from "./classify";
import { SshFailure, isSshFailure, stderrDetail } from "./errors";

function sftpInitPacket(version4 = 3) {
  let b = Buffer.alloc(9);
  return b.writeUInt32BE(5, 0), b.writeUInt8(SSH_FXP_INIT, 4), b.writeUInt32BE(version4, 5), b;
}
function parseVersionPacket(buf) {
  if (buf.length < 9) return null;
  let len = buf.readUInt32BE(0);
  return len < 5 || len > 256 * 1024 || buf.readUInt8(4) !== SSH_FXP_VERSION ? null : { version: buf.readUInt32BE(5) };
}
async function probeSftp(transport, ctx, timeoutMs = 2e4) {
  let guidance = [{ label: "check_sftp", command: sftpCmd(ctx) }], channel;
  try {
    channel = await transport.subsystem("sftp", sftpInitPacket());
  } catch (err) {
    throw isSshFailure(err) ? err.code === "SFTP_UNAVAILABLE" ? (err.commands = guidance, err) : CONNECTION_CODES.has(err.code) ? err : new SshFailure("SFTP_NOT_STARTED", "sftp server did not start", { detail: err.detail, params: { host: ctx.sshHost }, commands: guidance }) : err;
  }
  try {
    let first2 = await new Promise((resolve10, reject3) => {
      let acc = Buffer.alloc(0), timer = setTimeout(() => reject3(new Error("timeout")), timeoutMs);
      channel.stdout.on("data", (d) => {
        acc = Buffer.concat([acc, Buffer.isBuffer(d) ? d : Buffer.from(d)]), acc.length >= 9 && (clearTimeout(timer), resolve10(acc));
      }), channel.stdout.once("end", () => {
        clearTimeout(timer), resolve10(acc);
      });
    }), parsed = parseVersionPacket(first2);
    if (!parsed) {
      let text9 = first2.toString("utf8").replace(/[^\x20-\x7e\n]/g, "?");
      throw new SshFailure("SFTP_NOT_STARTED", "unexpected bytes instead of an SFTP version packet", {
        detail: stderrDetail(text9) ?? `received ${first2.length} bytes`,
        params: { host: ctx.sshHost },
        commands: guidance
      });
    }
    return parsed;
  } catch (err) {
    throw isSshFailure(err) ? err : new SshFailure("SFTP_NOT_STARTED", "no SFTP answer", { params: { host: ctx.sshHost }, commands: guidance });
  } finally {
    await channel.close();
  }
}
let SSH_FXP_INIT, SSH_FXP_VERSION, CONNECTION_CODES;


    SSH_FXP_INIT = 1, SSH_FXP_VERSION = 2;
    CONNECTION_CODES = /* @__PURE__ */ new Set([
      "HOST_KEY_UNKNOWN",
      "HOST_KEY_CHANGED",
      "HOST_KEY_UNVERIFIABLE",
      "HOST_KEY_REJECTED",
      "AUTH_FAILED",
      "CONNECT_TIMEOUT",
      "LOGIN_SILENT_TIMEOUT",
      "CONNECTION_REFUSED",
      "HOST_UNRESOLVED",
      "OPENSSH_CLIENT_MISSING",
      "PROMPT_CANCELLED",
      "SFTP_UNAVAILABLE"
    ]);

export { CONNECTION_CODES, SSH_FXP_INIT, SSH_FXP_VERSION, parseVersionPacket, probeSftp, sftpInitPacket };
