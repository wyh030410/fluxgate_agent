// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SshFailure } from "./errors";

import { createHash as createHash18 } from "node:crypto";
import { execFile as execFile8 } from "node:child_process";
import fs40 from "node:fs";
import path51 from "node:path";
function cscCandidates(env2 = process.env) {
  let root2 = env2.SystemRoot || env2.SYSTEMROOT || env2.windir || "C:\\Windows";
  return [
    path51.win32.join(root2, "Microsoft.NET", "Framework64", "v4.0.30319", "csc.exe"),
    path51.win32.join(root2, "Microsoft.NET", "Framework", "v4.0.30319", "csc.exe")
  ];
}
async function buildNativeAskpass(dir, opts = {}) {
  fs40.mkdirSync(dir, { recursive: !0, mode: 448 });
  let exe2 = path51.join(dir, NATIVE_ASKPASS_EXE);
  if (fs40.existsSync(exe2) && fs40.statSync(exe2).size > 0) return { kind: "executable", path: exe2, env: {} };
  let env2 = opts.env ?? process.env, csc = opts.csc ?? cscCandidates(env2).find((p) => fs40.existsSync(p));
  if (!csc) throw new SshFailure("ASKPASS_UNAVAILABLE", "no C# compiler (.NET Framework 4.x) to build the askpass launcher", { params: { platform: "win32" } });
  let src = path51.join(dir, `fluxgate-askpass-${NATIVE_ASKPASS_VERSION}.cs`), tmpExe = path51.join(dir, `fluxgate-askpass-${NATIVE_ASKPASS_VERSION}.${process.pid}.tmp.exe`);
  fs40.writeFileSync(src, NATIVE_ASKPASS_SOURCE, { mode: 384 });
  let childEnv = {};
  for (let k2 of ["SystemRoot", "SYSTEMROOT", "windir", "TEMP", "TMP", "PATH", "Path", "USERPROFILE"]) env2[k2] !== void 0 && (childEnv[k2] = env2[k2]);
  let args = ["/nologo", "/noconfig", "/target:exe", "/optimize+", "/platform:anycpu", "/r:System.dll", `/out:${tmpExe}`, src], result2 = await new Promise((resolve10) => {
    execFile8(csc, args, { windowsHide: !0, timeout: opts.timeoutMs ?? 6e4, env: childEnv, maxBuffer: 1 << 20 }, (err, stdout, stderr) => {
      resolve10({ ok: !err, out: `${stdout ?? ""}${stderr ?? ""}`.slice(-2e3) });
    });
  });
  if (!result2.ok || !fs40.existsSync(tmpExe))
    throw fs40.rmSync(tmpExe, { force: !0 }), new SshFailure("ASKPASS_UNAVAILABLE", "building the askpass launcher failed", { detail: result2.out || null, params: { platform: "win32" } });
  try {
    fs40.renameSync(tmpExe, exe2);
  } catch {
    if (fs40.rmSync(tmpExe, { force: !0 }), !fs40.existsSync(exe2)) throw new SshFailure("ASKPASS_UNAVAILABLE", "askpass launcher could not be placed", { params: { platform: "win32" } });
  }
  return { kind: "executable", path: exe2, env: {} };
}
let NATIVE_ASKPASS_SOURCE, NATIVE_ASKPASS_VERSION, NATIVE_ASKPASS_EXE;

    NATIVE_ASKPASS_SOURCE = String.raw`// Fluxgate workbench SSH askpass launcher (generated from backend/src/workbench/ssh/askpass-native.ts).
// Forwards one ssh prompt to the workbench backend over 127.0.0.1 and prints the answer.
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;

static class FluxgateAskpass {
  static int Main(string[] args) {
    try {
      string portText = Environment.GetEnvironmentVariable("FLUXGATE_SSH_ASKPASS_PORT");
      string token = Environment.GetEnvironmentVariable("FLUXGATE_SSH_ASKPASS_TOKEN");
      string hint = Environment.GetEnvironmentVariable("SSH_ASKPASS_PROMPT");
      int port;
      if (portText == null || !int.TryParse(portText, out port) || port <= 0 || port > 65535) return 1;
      if (token == null || token.Length == 0) return 1;
      string prompt = string.Join(" ", args);
      StringBuilder sb = new StringBuilder();
      sb.Append("{\"token\":"); AppendJson(sb, token);
      sb.Append(",\"prompt\":"); AppendJson(sb, prompt);
      sb.Append(",\"argc\":").Append(args.Length);
      sb.Append(",\"hint\":"); if (hint == null || hint.Length == 0) sb.Append("null"); else AppendJson(sb, hint);
      sb.Append("}\n");
      UTF8Encoding utf8 = new UTF8Encoding(false);
      using (TcpClient client = new TcpClient()) {
        client.Connect(IPAddress.Loopback, port);
        client.ReceiveTimeout = 15 * 60 * 1000;
        client.SendTimeout = 60 * 1000;
        NetworkStream stream = client.GetStream();
        byte[] request = utf8.GetBytes(sb.ToString());
        stream.Write(request, 0, request.Length);
        MemoryStream reply = new MemoryStream();
        byte[] chunk = new byte[4096];
        while (true) {
          int n = stream.Read(chunk, 0, chunk.Length);
          if (n <= 0) break;
          reply.Write(chunk, 0, n);
          if (Array.IndexOf(chunk, (byte)10, 0, n) >= 0) break;
          if (reply.Length > 1048576) return 1;
        }
        string line = utf8.GetString(reply.ToArray());
        int nl = line.IndexOf('\n');
        if (nl < 0) return 1;
        string answer = ParseAnswer(line.Substring(0, nl));
        if (answer == null) return 1;
        byte[] output = utf8.GetBytes(answer + "\n");
        using (Stream stdout = Console.OpenStandardOutput()) {
          stdout.Write(output, 0, output.Length);
          stdout.Flush();
        }
        return 0;
      }
    } catch {
      return 1;
    }
  }

  static void AppendJson(StringBuilder sb, string s) {
    sb.Append('"');
    foreach (char c in s) {
      switch (c) {
        case '"': sb.Append("\\\""); break;
        case '\\': sb.Append("\\\\"); break;
        case '\n': sb.Append("\\n"); break;
        case '\r': sb.Append("\\r"); break;
        case '\t': sb.Append("\\t"); break;
        default:
          if (c < ' ') sb.Append("\\u").Append(((int)c).ToString("x4")); else sb.Append(c);
          break;
      }
    }
    sb.Append('"');
  }

  // The broker answers exactly {"ok":true,"answer":"<JSON string>"} or {"ok":false}.
  static string ParseAnswer(string line) {
    const string head = "{\"ok\":true,\"answer\":\"";
    if (!line.StartsWith(head, StringComparison.Ordinal) || !line.EndsWith("\"}", StringComparison.Ordinal)) return null;
    if (line.Length < head.Length + 2) return null;
    string body = line.Substring(head.Length, line.Length - head.Length - 2);
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < body.Length; i++) {
      char c = body[i];
      if (c == '"') return null;
      if (c != '\\') { sb.Append(c); continue; }
      if (++i >= body.Length) return null;
      switch (body[i]) {
        case '"': sb.Append('"'); break;
        case '\\': sb.Append('\\'); break;
        case '/': sb.Append('/'); break;
        case 'b': sb.Append('\b'); break;
        case 'f': sb.Append('\f'); break;
        case 'n': sb.Append('\n'); break;
        case 'r': sb.Append('\r'); break;
        case 't': sb.Append('\t'); break;
        case 'u':
          if (i + 4 >= body.Length) return null;
          int code;
          if (!int.TryParse(body.Substring(i + 1, 4), System.Globalization.NumberStyles.HexNumber, null, out code)) return null;
          sb.Append((char)code);
          i += 4;
          break;
        default: return null;
      }
    }
    string answer = sb.ToString();
    if (answer.IndexOf('\n') >= 0 || answer.IndexOf('\r') >= 0) return null;
    return answer;
  }
}
`, NATIVE_ASKPASS_VERSION = createHash18("sha256").update(NATIVE_ASKPASS_SOURCE).digest("hex").slice(0, 12), NATIVE_ASKPASS_EXE = `fluxgate-askpass-${NATIVE_ASKPASS_VERSION}.exe`;

export { NATIVE_ASKPASS_EXE, NATIVE_ASKPASS_SOURCE, NATIVE_ASKPASS_VERSION, buildNativeAskpass, cscCandidates };
