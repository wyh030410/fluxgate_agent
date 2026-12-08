// Fluxgate workbench SSH askpass launcher (generated from backend/src/workbench/ssh/askpass-native.ts).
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
