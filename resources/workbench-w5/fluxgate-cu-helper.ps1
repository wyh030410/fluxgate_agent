# Fluxgate workbench computer-use helper (W5-CU, CU-03 / CU-04).
#
# Started by backend/src/workbench/computer-use/windows-driver.ts with
#   powershell.exe -NoProfile -NonInteractive -Command <bootstrap>
# The bootstrap reads this file once, checks its SHA-256 (LF-normalized) against the pinned value
# and runs exactly those bytes as a script block. No -File, no execution policy flag.
#
# Protocol: one JSON object per line on stdin; one JSON object per line on stdout (ASCII only,
# non-ASCII characters are \u-escaped). First line out: {"ready":true,...} or {"ready":false,...}.
#   {"id":"q1","op":"probe"}                      -> system checks (no window is touched)
#   {"id":"q2","op":"list"}                       -> visible top-level windows (read only)
#   {"id":"q3","op":"screenshot","hwnd":"123",...} -> PNG of that window only (never the full screen)
#                                                    with "crop":[x,y,w,h] only that part, in full resolution
#   {"id":"q4","op":"mouse","hwnd":"123",...}     -> click / move / scroll / drag inside that window
#   {"id":"q5","op":"keyboard","hwnd":"123",...}  -> type text / press keys into that window
#   {"id":"q6","op":"hide"|"restore","hwnds":[...]}
#   {"id":"q7","op":"apps"}                       -> apps of the Start menu (read only)
#   {"id":"q8","op":"app","app":"<id>"}           -> program and signer of one of them (read only)
#   {"id":"q9","op":"launch","app":"<id>","exe":"...","signer":"..."} -> starts it if it still is that program
#   {"op":"cancel"}                               -> abort every request received before it
#   {"op":"exit"}
# Input modes: "foreground" = real input (SendInput) after the target is the foreground window and
# owns the point under the cursor; "background" = window messages posted to the target window only
# (no cursor movement, no focus change). The helper never logs and never writes files.
# Security fix round: "list" also reports each executable's verified Authenticode signer and its
# version-resource OriginalFilename (app identity, review S-48; WinVerifyTrust without revocation or
# network). Mouse / keyboard requests may carry "strict":true (browsers): input then only lands on
# the target window itself, never on another top-level window of that process (extension popups,
# permission bubbles). Windows titled like a Fluxgate surface are never targets and never receive
# input (review S-49).
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') {
  [Console]::Out.WriteLine('{"ready":false,"code":"constrained_language","languageMode":"' + $ExecutionContext.SessionState.LanguageMode + '"}')
  [Console]::Out.Flush()
  exit 3
}

$source = @'
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Xml;

namespace FluxgateWbCu {
  public sealed class CuError : Exception {
    public readonly string Code;
    public CuError(string code, string message) : base(message) { Code = code; }
  }

  internal static class N {
    public delegate bool EnumProc(IntPtr hwnd, IntPtr lParam);
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; public POINT(int x, int y) { X = x; Y = y; } }
    [StructLayout(LayoutKind.Sequential)] public struct GUITHREADINFO { public int cbSize; public uint flags; public IntPtr hwndActive, hwndFocus, hwndCapture, hwndMenuOwner, hwndMoveSize, hwndCaret; public RECT rcCaret; }
    [StructLayout(LayoutKind.Sequential)] public struct MOUSEINPUT { public int dx, dy; public uint mouseData, dwFlags, time; public IntPtr dwExtraInfo; }
    [StructLayout(LayoutKind.Sequential)] public struct KEYBDINPUT { public ushort wVk, wScan; public uint dwFlags, time; public IntPtr dwExtraInfo; }
    [StructLayout(LayoutKind.Sequential)] public struct HARDWAREINPUT { public uint uMsg; public ushort wParamL, wParamH; }
    [StructLayout(LayoutKind.Explicit)] public struct INPUTUNION { [FieldOffset(0)] public MOUSEINPUT mi; [FieldOffset(0)] public KEYBDINPUT ki; [FieldOffset(0)] public HARDWAREINPUT hi; }
    [StructLayout(LayoutKind.Sequential)] public struct INPUT { public uint type; public INPUTUNION u; }
    [StructLayout(LayoutKind.Sequential)] public struct WINDOWPLACEMENT { public int length, flags, showCmd; public POINT ptMin, ptMax; public RECT rcNormal; }

    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr parent, EnumProc cb, IntPtr lParam);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowTextLengthW(IntPtr h);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowTextW(IntPtr h, StringBuilder sb, int max);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassNameW(IntPtr h, StringBuilder sb, int max);
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("user32.dll")] public static extern int GetWindowLongW(IntPtr h, int index);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h, int cmd);
    [DllImport("user32.dll")] public static extern bool GetWindowPlacement(IntPtr h, ref WINDOWPLACEMENT wp);
    [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr h, uint flags);
    [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(POINT p);
    [DllImport("user32.dll")] public static extern IntPtr ChildWindowFromPointEx(IntPtr parent, POINT p, uint flags);
    [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr h, ref POINT p);
    [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern bool PostMessageW(IntPtr h, uint msg, IntPtr w, IntPtr l);
    [DllImport("user32.dll", SetLastError = true)] public static extern uint SendInput(uint n, INPUT[] inputs, int size);
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool attach);
    [DllImport("user32.dll")] public static extern bool GetGUIThreadInfo(uint tid, ref GUITHREADINFO info);
    [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] public static extern uint GetDoubleClickTime();
    [DllImport("user32.dll")] public static extern IntPtr OpenInputDesktop(uint flags, bool inherit, uint access);
    [DllImport("user32.dll")] public static extern bool CloseDesktop(IntPtr h);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern bool GetUserObjectInformationW(IntPtr h, int index, StringBuilder sb, int len, out int needed);
    [DllImport("user32.dll")] public static extern uint MapVirtualKeyW(uint code, uint type);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern short VkKeyScanW(char ch);
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
    [DllImport("kernel32.dll")] public static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
    [DllImport("kernel32.dll")] public static extern bool CloseHandle(IntPtr h);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] public static extern bool QueryFullProcessImageNameW(IntPtr h, uint flags, StringBuilder sb, ref uint size);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("kernel32.dll")] public static extern IntPtr GetCurrentProcess();
    [DllImport("advapi32.dll")] public static extern bool OpenProcessToken(IntPtr process, uint access, out IntPtr token);
    [DllImport("advapi32.dll")] public static extern bool GetTokenInformation(IntPtr token, int cls, out int info, int len, out int ret);
    [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out RECT r, int size);
    [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out int v, int size);

    // Authenticode verification of an executable's embedded signature (no UI, no revocation, no network).
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] public struct WINTRUST_FILE_INFO { public uint cbStruct; public string pcwszFilePath; public IntPtr hFile; public IntPtr pgKnownSubject; }
    [StructLayout(LayoutKind.Sequential)] public struct WINTRUST_DATA {
      public uint cbStruct; public IntPtr pPolicyCallbackData; public IntPtr pSIPClientData; public uint dwUIChoice; public uint fdwRevocationChecks;
      public uint dwUnionChoice; public IntPtr pFile; public uint dwStateAction; public IntPtr hWVTStateData; public IntPtr pwszURLReference;
      public uint dwProvFlags; public uint dwUIContext; public IntPtr pSignatureSettings;
    }
    [DllImport("wintrust.dll", CharSet = CharSet.Unicode)] public static extern int WinVerifyTrust(IntPtr hwnd, ref Guid action, ref WINTRUST_DATA data);
  }

  public static class Host {
    const int GWL_STYLE = -16, GWL_EXSTYLE = -20;
    const int WS_EX_TOOLWINDOW = 0x80, WS_EX_APPWINDOW = 0x40000;
    const uint WM_MOUSEMOVE = 0x200, WM_LBUTTONDOWN = 0x201, WM_LBUTTONUP = 0x202, WM_LBUTTONDBLCLK = 0x203;
    const uint WM_RBUTTONDOWN = 0x204, WM_RBUTTONUP = 0x205, WM_MBUTTONDOWN = 0x207, WM_MBUTTONUP = 0x208;
    const uint WM_MOUSEWHEEL = 0x20A, WM_MOUSEHWHEEL = 0x20E, WM_KEYDOWN = 0x100, WM_KEYUP = 0x101, WM_CHAR = 0x102;
    const uint MK_LBUTTON = 1, MK_RBUTTON = 2, MK_MBUTTON = 0x10;
    const uint INPUT_MOUSE = 0, INPUT_KEYBOARD = 1;
    const uint MOUSEEVENTF_LEFTDOWN = 2, MOUSEEVENTF_LEFTUP = 4, MOUSEEVENTF_RIGHTDOWN = 8, MOUSEEVENTF_RIGHTUP = 0x10;
    const uint MOUSEEVENTF_MIDDLEDOWN = 0x20, MOUSEEVENTF_MIDDLEUP = 0x40, MOUSEEVENTF_WHEEL = 0x800, MOUSEEVENTF_HWHEEL = 0x1000;
    const uint KEYEVENTF_EXTENDEDKEY = 1, KEYEVENTF_KEYUP = 2, KEYEVENTF_UNICODE = 4;
    const uint GA_ROOT = 2;
    // Marks input the helper injects (dwExtraInfo), so other parts of the app can recognise it.
    static readonly IntPtr Signature = new IntPtr(0x54524E53);

    static int cancelGen = 0;
    static readonly object OutLock = new object();
    static readonly BlockingCollection<Dictionary<string, object>> Queue = new BlockingCollection<Dictionary<string, object>>();
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 16 * 1024 * 1024 };
    static Stream stdout;
    static uint selfPid;

    public static void Run() {
      try { if (!N.SetProcessDpiAwarenessContext(new IntPtr(-4))) N.SetProcessDPIAware(); } catch { try { N.SetProcessDPIAware(); } catch { } }
      selfPid = (uint)Process.GetCurrentProcess().Id;
      stdout = Console.OpenStandardOutput();
      var reader = new Thread(ReadLoop);
      reader.IsBackground = true;
      reader.Start();
      Write("{\"ready\":true,\"pid\":" + selfPid + ",\"protocol\":1}");
      foreach (var req in Queue.GetConsumingEnumerable()) Handle(req);
    }

    static void ReadLoop() {
      var input = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false));
      string line;
      while ((line = input.ReadLine()) != null) {
        if (line.Trim().Length == 0) continue;
        Dictionary<string, object> req;
        try { req = Json.DeserializeObject(line) as Dictionary<string, object>; }
        catch { Write("{\"id\":null,\"ok\":false,\"error\":{\"code\":\"bad_request\",\"message\":\"invalid JSON\"}}"); continue; }
        if (req == null) continue;
        string op = Str(req, "op");
        if (op == "cancel") { Interlocked.Increment(ref cancelGen); continue; }
        if (op == "exit") break;
        req["_gen"] = Volatile.Read(ref cancelGen);
        Queue.Add(req);
      }
      Queue.CompleteAdding();
    }

    static void Handle(Dictionary<string, object> req) {
      string id = Str(req, "id");
      int gen = (int)req["_gen"];
      try {
        CheckCancel(gen);
        string op = Str(req, "op");
        string result;
        switch (op) {
          case "ping": result = "{\"pong\":true}"; break;
          case "probe": result = Probe(); break;
          case "list": result = List(); break;
          case "screenshot": result = Screenshot(req); break;
          case "mouse": result = Mouse(req, gen); break;
          case "keyboard": result = Keyboard(req, gen); break;
          case "hide": result = Hide(req); break;
          case "restore": result = Restore(req); break;
          case "apps": result = Apps(); break;
          case "app": result = AppInfo(req); break;
          case "launch": result = Launch(req, gen); break;
          default: throw new CuError("bad_request", "unknown op");
        }
        Write("{\"id\":" + Q(id) + ",\"ok\":true,\"result\":" + result + "}");
      } catch (CuError e) {
        Write("{\"id\":" + Q(id) + ",\"ok\":false,\"error\":{\"code\":" + Q(e.Code) + ",\"message\":" + Q(e.Message) + "}}");
      } catch (Exception e) {
        Write("{\"id\":" + Q(id) + ",\"ok\":false,\"error\":{\"code\":\"internal\",\"message\":" + Q(e.GetType().Name) + "}}");
      }
    }

    static void CheckCancel(int gen) {
      if (Volatile.Read(ref cancelGen) != gen) throw new CuError("cancelled", "cancelled");
    }

    // Sleep in small slices so a cancel lands within ~10 ms.
    static void Pause(int ms, int gen) {
      var sw = Stopwatch.StartNew();
      while (sw.ElapsedMilliseconds < ms) { CheckCancel(gen); Thread.Sleep(Math.Min(10, Math.Max(1, ms - (int)sw.ElapsedMilliseconds))); }
      CheckCancel(gen);
    }

    // ---------- JSON helpers (output is ASCII only) ----------
    static void Write(string json) {
      var sb = new StringBuilder(json.Length + 2);
      foreach (char ch in json) { if (ch > 0x7e) sb.Append("\\u").Append(((int)ch).ToString("x4")); else sb.Append(ch); }
      sb.Append('\n');
      var bytes = Encoding.ASCII.GetBytes(sb.ToString());
      lock (OutLock) { stdout.Write(bytes, 0, bytes.Length); stdout.Flush(); }
    }
    static string Q(string s) {
      if (s == null) return "null";
      var sb = new StringBuilder("\"");
      foreach (char ch in s) {
        if (ch == '"') sb.Append("\\\""); else if (ch == '\\') sb.Append("\\\\");
        else if (ch < 0x20) sb.Append("\\u").Append(((int)ch).ToString("x4")); else sb.Append(ch);
      }
      return sb.Append('"').ToString();
    }
    static string B(bool v) { return v ? "true" : "false"; }
    static bool Flag(Dictionary<string, object> d, string k) { object v; return d.TryGetValue(k, out v) && v is bool && (bool)v; }
    static string Str(Dictionary<string, object> d, string k) { object v; return d.TryGetValue(k, out v) && v != null ? Convert.ToString(v, System.Globalization.CultureInfo.InvariantCulture) : null; }
    static int Int(Dictionary<string, object> d, string k, int def) { object v; if (!d.TryGetValue(k, out v) || v == null) return def; try { return Convert.ToInt32(v, System.Globalization.CultureInfo.InvariantCulture); } catch { return def; } }
    static IntPtr Hwnd(Dictionary<string, object> d) {
      string s = Str(d, "hwnd");
      long v;
      if (s == null || !long.TryParse(s, out v) || v <= 0) throw new CuError("bad_request", "hwnd required");
      var h = new IntPtr(v);
      if (!N.IsWindow(h)) throw new CuError("window_gone", "the window no longer exists");
      return h;
    }

    // ---------- probe ----------
    static string Probe() {
      string desk = InputDesktopName();
      bool elevated = IsElevated(N.GetCurrentProcess(), false);
      bool canCapture = true;
      try { using (var bmp = new Bitmap(4, 4)) using (var g = Graphics.FromImage(bmp)) { g.Clear(Color.White); } } catch { canCapture = false; }
      return "{\"platform\":\"win32\",\"inputDesktop\":" + Q(desk) + ",\"desktopLocked\":" + B(desk == null || !string.Equals(desk, "Default", StringComparison.OrdinalIgnoreCase))
        + ",\"elevated\":" + B(elevated) + ",\"capture\":" + B(canCapture) + ",\"input\":true,\"os\":" + Q(Environment.OSVersion.VersionString) + "}";
    }

    static string InputDesktopName() {
      IntPtr d = N.OpenInputDesktop(0, false, 0x0001 /* DESKTOP_READOBJECTS */);
      if (d == IntPtr.Zero) return null;
      try { var sb = new StringBuilder(256); int needed; return N.GetUserObjectInformationW(d, 2 /* UOI_NAME */, sb, sb.Capacity * 2, out needed) ? sb.ToString() : null; }
      finally { N.CloseDesktop(d); }
    }

    static bool IsElevated(IntPtr process, bool assumeWhenUnknown) {
      IntPtr token;
      if (!N.OpenProcessToken(process, 0x0008 /* TOKEN_QUERY */, out token)) return assumeWhenUnknown;
      try { int elevated, ret; return N.GetTokenInformation(token, 20 /* TokenElevation */, out elevated, 4, out ret) ? elevated != 0 : assumeWhenUnknown; }
      finally { N.CloseHandle(token); }
    }

    // ---------- windows ----------
    sealed class Win { public IntPtr H; public uint Pid; public string Exe; public string Title; public string Cls; public N.RECT R; public bool Min; public bool Max; public bool Fg; public bool Elevated; }

    static string Text(IntPtr h) { int n = N.GetWindowTextLengthW(h); if (n <= 0) return ""; var sb = new StringBuilder(n + 1); N.GetWindowTextW(h, sb, sb.Capacity); return sb.ToString(); }
    static string Cls(IntPtr h) { var sb = new StringBuilder(256); N.GetClassNameW(h, sb, sb.Capacity); return sb.ToString(); }

    static string ExePath(uint pid, out bool elevated) {
      elevated = false;
      IntPtr p = N.OpenProcess(0x1000 /* PROCESS_QUERY_LIMITED_INFORMATION */, false, pid);
      if (p == IntPtr.Zero) { elevated = true; return null; }
      try {
        elevated = IsElevated(p, true);
        var sb = new StringBuilder(1024); uint size = (uint)sb.Capacity;
        return N.QueryFullProcessImageNameW(p, 0, sb, ref size) ? sb.ToString() : null;
      } finally { N.CloseHandle(p); }
    }

    // ---------- app identity (security review S-48) and Fluxgate surfaces (S-49) ----------
    // Verified signer + version-resource OriginalFilename per executable, cached by path, size and write time.
    static readonly Dictionary<string, string[]> IdentityCache = new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase);

    // Returns { signer, originalFilename }; each null when unknown. The signer is only reported when
    // WinVerifyTrust accepts the embedded signature (chain to a trusted root, file hash matches);
    // catalog-signed system files and unsigned files report null.
    public static string[] FileIdentity(string path) {
      if (string.IsNullOrEmpty(path)) return new string[] { null, null };
      try {
        var fi = new FileInfo(path);
        if (!fi.Exists) return new string[] { null, null };
        string key = path + "|" + fi.Length + "|" + fi.LastWriteTimeUtc.Ticks;
        string[] cached;
        lock (IdentityCache) { if (IdentityCache.TryGetValue(key, out cached)) return cached; }
        string orig = null;
        try { orig = FileVersionInfo.GetVersionInfo(path).OriginalFilename; if (orig != null) orig = orig.Trim(); if (orig == "") orig = null; } catch { orig = null; }
        var result = new string[] { VerifiedSigner(path), orig };
        lock (IdentityCache) { if (IdentityCache.Count > 512) IdentityCache.Clear(); IdentityCache[key] = result; }
        return result;
      } catch { return new string[] { null, null }; }
    }

    static string VerifiedSigner(string path) {
      var file = new N.WINTRUST_FILE_INFO { cbStruct = (uint)Marshal.SizeOf(typeof(N.WINTRUST_FILE_INFO)), pcwszFilePath = path };
      IntPtr pFile = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(N.WINTRUST_FILE_INFO)));
      try {
        Marshal.StructureToPtr(file, pFile, false);
        var data = new N.WINTRUST_DATA {
          cbStruct = (uint)Marshal.SizeOf(typeof(N.WINTRUST_DATA)),
          dwUIChoice = 2 /* WTD_UI_NONE */, fdwRevocationChecks = 0 /* WTD_REVOKE_NONE */, dwUnionChoice = 1 /* WTD_CHOICE_FILE */,
          pFile = pFile, dwStateAction = 0 /* WTD_STATEACTION_IGNORE */,
          dwProvFlags = 0x10 /* WTD_REVOCATION_CHECK_NONE */ | 0x1000 /* WTD_CACHE_ONLY_URL_RETRIEVAL */,
        };
        var action = new Guid("00AAC56B-CD44-11d0-8CC2-00C04FC295EE"); // WINTRUST_ACTION_GENERIC_VERIFY_V2
        if (N.WinVerifyTrust(new IntPtr(-1), ref action, ref data) != 0) return null;
        var cert = new X509Certificate2(X509Certificate.CreateFromSignedFile(path));
        string name = cert.GetNameInfo(X509NameType.SimpleName, false);
        return string.IsNullOrEmpty(name) ? null : name;
      } catch { return null; } finally { Marshal.DestroyStructure(pFile, typeof(N.WINTRUST_FILE_INFO)); Marshal.FreeHGlobal(pFile); }
    }

    // Window titles of Fluxgate surfaces (main window, indicator, the browser extension popup and its page
    // in a tab, pages naming the extension / workbench). Mirrors apps.ts FLUXGATE_SURFACE_TITLE_RE.
    static readonly Regex FluxgateTitle = new Regex(@"^\s*fluxgate\s*$|^\s*fluxgate\s+[-\u2013\u2014|\u00b7]\s|^\s*fluxgate ai\b|fluxgate\s*(?:\u5de5\u4f5c\u53f0|workbench|video studio|agent)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    public static bool IsFluxgateSurfaceTitle(string title) { return title != null && FluxgateTitle.IsMatch(title); }

    // Input may land on the top-level window under the point only when it is the target itself, or
    // (non-strict) another window of the same process that is not a Fluxgate surface (menus, dropdowns).
    // Strict (browsers): never another top-level window, so extension popups and bubbles are refused.
    public static string HitVerdict(bool rootIsTarget, bool sameProcess, bool strict, string rootTitle) {
      if (rootIsTarget) return null;
      if (IsFluxgateSurfaceTitle(rootTitle)) return "forbidden";
      if (strict || !sameProcess) return "point_covered";
      return null;
    }

    // Keyboard input is sent only while the target owns the foreground; strict = the target window itself.
    public static bool ForegroundOk(bool fgIsTarget, bool sameProcess, bool strict, string fgTitle) {
      if (fgIsTarget) return true;
      if (strict || !sameProcess) return false;
      return !IsFluxgateSurfaceTitle(fgTitle);
    }

    static N.RECT Frame(IntPtr h) {
      N.RECT r;
      if (N.DwmGetWindowAttribute(h, 9 /* DWMWA_EXTENDED_FRAME_BOUNDS */, out r, Marshal.SizeOf(typeof(N.RECT))) != 0) N.GetWindowRect(h, out r);
      return r;
    }

    static bool Cloaked(IntPtr h) { int v; return N.DwmGetWindowAttribute(h, 14 /* DWMWA_CLOAKED */, out v, 4) == 0 && v != 0; }

    // UWP apps live in a CoreWindow child owned by another process; report that process.
    static uint UwpPid(IntPtr frame, uint framePid) {
      uint found = 0;
      N.EnumChildWindows(frame, (c, l) => { uint cp; N.GetWindowThreadProcessId(c, out cp); if (cp != framePid) { found = cp; return false; } return true; }, IntPtr.Zero);
      return found;
    }

    static Win Describe(IntPtr h, IntPtr fg) {
      var w = new Win { H = h, Title = Text(h), Cls = Cls(h), Min = N.IsIconic(h), Max = N.IsZoomed(h), Fg = (h == fg) };
      uint pid; N.GetWindowThreadProcessId(h, out pid);
      bool el; string exe = ExePath(pid, out el);
      if (exe != null && exe.EndsWith("\\ApplicationFrameHost.exe", StringComparison.OrdinalIgnoreCase)) {
        uint inner = UwpPid(h, pid);
        if (inner != 0) { pid = inner; exe = ExePath(pid, out el); }
      }
      w.Pid = pid; w.Exe = exe; w.Elevated = el; w.R = Frame(h);
      return w;
    }

    static List<Win> Windows() {
      var list = new List<Win>();
      IntPtr fg = N.GetForegroundWindow();
      N.EnumWindows((h, l) => {
        if (!N.IsWindowVisible(h) || Cloaked(h)) return true;
        int ex = N.GetWindowLongW(h, GWL_EXSTYLE);
        if ((ex & WS_EX_TOOLWINDOW) != 0 && (ex & WS_EX_APPWINDOW) == 0) return true;
        if (N.GetWindowTextLengthW(h) <= 0) return true;
        var w = Describe(h, fg);
        if (w.Pid == selfPid) return true;
        if (!w.Min && (w.R.Right - w.R.Left <= 1 || w.R.Bottom - w.R.Top <= 1)) return true;
        list.Add(w);
        return true;
      }, IntPtr.Zero);
      return list;
    }

    static string WinJson(Win w) {
      string[] id = FileIdentity(w.Exe);
      return "{\"hwnd\":" + Q(w.H.ToInt64().ToString()) + ",\"pid\":" + w.Pid + ",\"exe\":" + Q(w.Exe) + ",\"signer\":" + Q(id[0]) + ",\"orig\":" + Q(id[1])
        + ",\"title\":" + Q(w.Title) + ",\"cls\":" + Q(w.Cls)
        + ",\"x\":" + w.R.Left + ",\"y\":" + w.R.Top + ",\"w\":" + (w.R.Right - w.R.Left) + ",\"h\":" + (w.R.Bottom - w.R.Top)
        + ",\"minimized\":" + B(w.Min) + ",\"maximized\":" + B(w.Max) + ",\"foreground\":" + B(w.Fg) + ",\"elevated\":" + B(w.Elevated) + "}";
    }

    static string List() {
      var sb = new StringBuilder("[");
      bool first = true;
      foreach (var w in Windows()) { if (!first) sb.Append(','); first = false; sb.Append(WinJson(w)); }
      return sb.Append(']').ToString();
    }

    static Win Target(Dictionary<string, object> req) {
      IntPtr h = Hwnd(req);
      if (!N.IsWindowVisible(h)) throw new CuError("window_hidden", "the window is not visible");
      var w = Describe(h, N.GetForegroundWindow());
      if (w.Pid == selfPid) throw new CuError("forbidden", "not allowed");
      // Second line of defence behind the backend's check: Fluxgate surfaces are never targets.
      if (IsFluxgateSurfaceTitle(w.Title)) throw new CuError("forbidden", "not allowed");
      // The backend passes the pid it authorised; a recycled handle must not redirect input.
      int pid = Int(req, "pid", -1);
      if (pid >= 0 && (uint)pid != w.Pid) throw new CuError("window_changed", "the window belongs to another process now");
      return w;
    }

    // ---------- screenshot (only the target window; PrintWindow renders it even when covered) ----------
    static string Screenshot(Dictionary<string, object> req) {
      var w = Target(req);
      if (w.Min) throw new CuError("window_minimized", "the window is minimized");
      N.RECT full; N.GetWindowRect(w.H, out full);
      int fw = full.Right - full.Left, fh = full.Bottom - full.Top;
      if (fw <= 0 || fh <= 0 || fw > 16384 || fh > 16384) throw new CuError("capture_failed", "window size is not capturable");
      int maxW = Math.Max(64, Int(req, "maxWidth", 1280)), maxH = Math.Max(64, Int(req, "maxHeight", 800));
      using (var raw = new Bitmap(fw, fh, PixelFormat.Format32bppArgb)) {
        using (var g = Graphics.FromImage(raw)) {
          IntPtr hdc = g.GetHdc();
          bool ok;
          try { ok = N.PrintWindow(w.H, hdc, 2 /* PW_RENDERFULLCONTENT */); } finally { g.ReleaseHdc(hdc); }
          if (!ok) throw new CuError("capture_failed", "PrintWindow failed");
        }
        // Crop the invisible resize borders: keep the DWM frame bounds.
        int ox = Math.Max(0, w.R.Left - full.Left), oy = Math.Max(0, w.R.Top - full.Top);
        int cw = Math.Min(fw - ox, w.R.Right - w.R.Left), ch = Math.Min(fh - oy, w.R.Bottom - w.R.Top);
        if (cw <= 0 || ch <= 0) { ox = 0; oy = 0; cw = fw; ch = fh; }
        int pw = cw, ph = ch;
        double largest = 1.0;
        int[] crop = Crop(req, cw, ch);
        if (crop != null) { ox += crop[0]; oy += crop[1]; pw = crop[2]; ph = crop[3]; largest = 2.0; }
        double scale = Math.Min(largest, Math.Min((double)maxW / pw, (double)maxH / ph));
        int iw = Math.Max(1, (int)Math.Round(pw * scale)), ih = Math.Max(1, (int)Math.Round(ph * scale));
        using (var outBmp = new Bitmap(iw, ih, PixelFormat.Format24bppRgb)) {
          using (var g2 = Graphics.FromImage(outBmp)) {
            g2.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g2.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g2.DrawImage(raw, new Rectangle(0, 0, iw, ih), new Rectangle(ox, oy, pw, ph), GraphicsUnit.Pixel);
          }
          bool blank = IsBlank(outBmp);
          using (var ms = new MemoryStream()) {
            outBmp.Save(ms, ImageFormat.Png);
            return "{\"hwnd\":" + Q(w.H.ToInt64().ToString()) + ",\"pid\":" + w.Pid + ",\"width\":" + iw + ",\"height\":" + ih
              + ",\"windowWidth\":" + cw + ",\"windowHeight\":" + ch + ",\"blank\":" + B(blank) + ",\"png\":" + Q(Convert.ToBase64String(ms.ToArray())) + "}";
          }
        }
      }
    }

    // Part of the window asked for ("zoom"), inside the captured frame; null = all of it.
    static int[] Crop(Dictionary<string, object> req, int cw, int ch) {
      var v = Items(req, "crop");
      if (v == null) return null;
      if (v.Length != 4) throw new CuError("bad_request", "crop needs x, y, width and height");
      var n = new int[4];
      for (int i = 0; i < 4; i++) { try { n[i] = Convert.ToInt32(v[i], System.Globalization.CultureInfo.InvariantCulture); } catch { throw new CuError("bad_request", "crop needs numbers"); } }
      if (n[0] < 0 || n[1] < 0 || n[2] <= 0 || n[3] <= 0 || n[0] >= cw || n[1] >= ch) throw new CuError("point_outside", "the area is outside the window");
      n[2] = Math.Min(n[2], cw - n[0]); n[3] = Math.Min(n[3], ch - n[1]);
      return n;
    }

    static object[] Items(Dictionary<string, object> d, string k) {
      object raw; d.TryGetValue(k, out raw);
      var arr = raw as object[];
      if (arr == null && raw is System.Collections.ArrayList) arr = ((System.Collections.ArrayList)raw).ToArray();
      return arr;
    }

    static bool IsBlank(Bitmap b) {
      Color first = b.GetPixel(0, 0);
      int stepX = Math.Max(1, b.Width / 16), stepY = Math.Max(1, b.Height / 16);
      for (int y = 0; y < b.Height; y += stepY) for (int x = 0; x < b.Width; x += stepX) if (b.GetPixel(x, y).ToArgb() != first.ToArgb()) return false;
      return true;
    }

    // ---------- shared input checks ----------
    static void InputAllowed(Win w) {
      string desk = InputDesktopName();
      if (desk == null || !string.Equals(desk, "Default", StringComparison.OrdinalIgnoreCase)) throw new CuError("desktop_locked", "the input desktop is not available (locked or secure desktop)");
      if (w.Elevated && !IsElevated(N.GetCurrentProcess(), false)) throw new CuError("target_elevated", "the window runs as administrator");
      if (w.Min) throw new CuError("window_minimized", "the window is minimized");
    }

    static uint PidOf(IntPtr h) { uint p; N.GetWindowThreadProcessId(h, out p); return p; }

    static bool OwnsForeground(Win w, bool strict) {
      IntPtr fg = N.GetForegroundWindow();
      if (fg == IntPtr.Zero) return false;
      return ForegroundOk(fg == w.H, PidOf(fg) == w.Pid, strict, fg == w.H ? null : Text(fg));
    }

    static void Focus(Win w, int gen, bool strict) {
      if (OwnsForeground(w, strict)) return;
      uint fgThread = 0, pid;
      IntPtr fg = N.GetForegroundWindow();
      if (fg != IntPtr.Zero) fgThread = N.GetWindowThreadProcessId(fg, out pid);
      uint me = N.GetCurrentThreadId();
      bool attached = fgThread != 0 && fgThread != me && N.AttachThreadInput(me, fgThread, true);
      try { N.BringWindowToTop(w.H); N.SetForegroundWindow(w.H); }
      finally { if (attached) N.AttachThreadInput(me, fgThread, false); }
      for (int i = 0; i < 20 && !OwnsForeground(w, strict); i++) Pause(10, gen);
      if (!OwnsForeground(w, strict)) throw new CuError("cannot_focus", "the window could not be brought to the foreground");
    }

    // Screen point for window-relative coordinates (relative to the DWM frame, physical pixels).
    static N.POINT ScreenPoint(Win w, int x, int y) {
      int width = w.R.Right - w.R.Left, height = w.R.Bottom - w.R.Top;
      if (x < 0 || y < 0 || x >= width || y >= height) throw new CuError("point_outside", "the point is outside the window");
      return new N.POINT(w.R.Left + x, w.R.Top + y);
    }

    // Foreground mode: the point must belong to the target app, never to another window on top, never
    // to a Fluxgate surface; strict (browsers): only to the target window itself (HitVerdict).
    static void CheckHit(Win w, N.POINT p, bool strict) {
      IntPtr hit = N.WindowFromPoint(p);
      if (hit == IntPtr.Zero) throw new CuError("point_covered", "another window covers this point");
      IntPtr root = N.GetAncestor(hit, GA_ROOT);
      bool isTarget = root == w.H;
      string verdict = HitVerdict(isTarget, PidOf(root) == w.Pid || PidOf(hit) == w.Pid, strict, isTarget ? null : Text(root));
      if (verdict == "forbidden") throw new CuError("forbidden", "that point belongs to a window that cannot be controlled");
      if (verdict != null) throw new CuError("point_covered", "another window covers this point");
    }

    static N.INPUT MouseIn(uint flags, uint data) {
      var i = new N.INPUT { type = INPUT_MOUSE };
      i.u.mi = new N.MOUSEINPUT { dwFlags = flags, mouseData = data, dwExtraInfo = Signature };
      return i;
    }
    static N.INPUT KeyIn(ushort vk, ushort scan, uint flags) {
      var i = new N.INPUT { type = INPUT_KEYBOARD };
      i.u.ki = new N.KEYBDINPUT { wVk = vk, wScan = scan, dwFlags = flags, dwExtraInfo = Signature };
      return i;
    }
    static void Send(params N.INPUT[] inputs) {
      if (N.SendInput((uint)inputs.Length, inputs, Marshal.SizeOf(typeof(N.INPUT))) != inputs.Length) throw new CuError("input_blocked", "the system blocked the input");
    }

    // Background mode: deepest child under a window-relative point, and client coordinates in it.
    static IntPtr ChildAt(Win w, N.POINT screen, out N.POINT client) {
      IntPtr cur = w.H;
      for (int depth = 0; depth < 32; depth++) {
        var pc = screen; N.ScreenToClient(cur, ref pc);
        IntPtr next = N.ChildWindowFromPointEx(cur, pc, 0x0001 | 0x0004 /* SKIPINVISIBLE | SKIPTRANSPARENT */);
        if (next == IntPtr.Zero || next == cur) break;
        cur = next;
      }
      client = screen; N.ScreenToClient(cur, ref client);
      return cur;
    }
    static IntPtr LParam(N.POINT p) { return new IntPtr(((p.Y & 0xFFFF) << 16) | (p.X & 0xFFFF)); }
    static void Post(IntPtr h, uint msg, uint w, IntPtr l) { if (!N.PostMessageW(h, msg, new IntPtr(w), l)) throw new CuError("input_blocked", "the window did not accept the message"); }

    // ---------- mouse ----------
    static string Mouse(Dictionary<string, object> req, int gen) {
      var w = Target(req);
      bool strict = Flag(req, "strict");
      string action = Str(req, "action") ?? "click";
      string mode = Str(req, "mode") ?? "foreground";
      if (action == "activate") {
        if (w.Min) N.ShowWindow(w.H, 9 /* SW_RESTORE */);
        w = Target(req);
        if (mode == "foreground") Focus(w, gen, strict);
        return "{\"done\":true}";
      }
      InputAllowed(w);
      var p = ScreenPoint(w, Int(req, "x", -1), Int(req, "y", -1));
      if (mode == "background") return MouseBackground(w, req, action, p, gen);
      Focus(w, gen, strict);
      w = Target(req);
      p = ScreenPoint(w, Int(req, "x", -1), Int(req, "y", -1));
      CheckHit(w, p, strict);
      CheckCancel(gen);
      N.SetCursorPos(p.X, p.Y);
      Pause(15, gen);
      switch (action) {
        case "move": break;
        case "click": case "double_click": case "right_click": case "middle_click": {
          uint down = action == "right_click" ? MOUSEEVENTF_RIGHTDOWN : action == "middle_click" ? MOUSEEVENTF_MIDDLEDOWN : MOUSEEVENTF_LEFTDOWN;
          uint up = action == "right_click" ? MOUSEEVENTF_RIGHTUP : action == "middle_click" ? MOUSEEVENTF_MIDDLEUP : MOUSEEVENTF_LEFTUP;
          int count = action == "double_click" ? 2 : 1;
          for (int i = 0; i < count; i++) {
            CheckCancel(gen); CheckHit(w, p, strict);
            Send(MouseIn(down, 0), MouseIn(up, 0));
            if (i + 1 < count) Pause(Math.Min(80, (int)N.GetDoubleClickTime() / 4), gen);
          }
          break;
        }
        case "scroll": {
          int dx = Int(req, "scrollX", 0), dy = Int(req, "scrollY", 0);
          for (int i = 0; i < Math.Abs(dy) && i < 50; i++) { CheckCancel(gen); CheckHit(w, p, strict); Send(MouseIn(MOUSEEVENTF_WHEEL, unchecked((uint)(dy > 0 ? -120 : 120)))); Pause(20, gen); }
          for (int i = 0; i < Math.Abs(dx) && i < 50; i++) { CheckCancel(gen); CheckHit(w, p, strict); Send(MouseIn(MOUSEEVENTF_HWHEEL, unchecked((uint)(dx > 0 ? 120 : -120)))); Pause(20, gen); }
          break;
        }
        case "drag": {
          var end = ScreenPoint(w, Int(req, "toX", -1), Int(req, "toY", -1));
          CheckHit(w, end, strict);
          Send(MouseIn(MOUSEEVENTF_LEFTDOWN, 0));
          try {
            for (int s = 1; s <= 10; s++) {
              Pause(15, gen);
              N.SetCursorPos(p.X + (end.X - p.X) * s / 10, p.Y + (end.Y - p.Y) * s / 10);
            }
            CheckHit(w, end, strict);
          } finally { Send(MouseIn(MOUSEEVENTF_LEFTUP, 0)); }
          break;
        }
        default: throw new CuError("bad_request", "unknown mouse action");
      }
      return "{\"done\":true}";
    }

    static string MouseBackground(Win w, Dictionary<string, object> req, string action, N.POINT p, int gen) {
      N.POINT c; IntPtr target = ChildAt(w, p, out c);
      IntPtr l = LParam(c);
      switch (action) {
        case "move": Post(target, WM_MOUSEMOVE, 0, l); break;
        case "click": Post(target, WM_MOUSEMOVE, 0, l); Post(target, WM_LBUTTONDOWN, MK_LBUTTON, l); Pause(10, gen); Post(target, WM_LBUTTONUP, 0, l); break;
        case "double_click":
          Post(target, WM_LBUTTONDOWN, MK_LBUTTON, l); Post(target, WM_LBUTTONUP, 0, l);
          Pause(10, gen);
          Post(target, WM_LBUTTONDBLCLK, MK_LBUTTON, l); Post(target, WM_LBUTTONUP, 0, l); break;
        case "right_click": Post(target, WM_RBUTTONDOWN, MK_RBUTTON, l); Pause(10, gen); Post(target, WM_RBUTTONUP, 0, l); break;
        case "middle_click": Post(target, WM_MBUTTONDOWN, MK_MBUTTON, l); Pause(10, gen); Post(target, WM_MBUTTONUP, 0, l); break;
        case "scroll": {
          int dy = Int(req, "scrollY", 0), dx = Int(req, "scrollX", 0);
          IntPtr sl = LParam(p);
          for (int i = 0; i < Math.Abs(dy) && i < 50; i++) { CheckCancel(gen); Post(target, WM_MOUSEWHEEL, unchecked((uint)((dy > 0 ? -120 : 120) << 16)), sl); }
          for (int i = 0; i < Math.Abs(dx) && i < 50; i++) { CheckCancel(gen); Post(target, WM_MOUSEHWHEEL, unchecked((uint)((dx > 0 ? 120 : -120) << 16)), sl); }
          break;
        }
        case "drag": {
          var end = ScreenPoint(w, Int(req, "toX", -1), Int(req, "toY", -1));
          Post(target, WM_LBUTTONDOWN, MK_LBUTTON, l);
          for (int s = 1; s <= 10; s++) {
            Pause(10, gen);
            var mid = new N.POINT(p.X + (end.X - p.X) * s / 10, p.Y + (end.Y - p.Y) * s / 10); N.ScreenToClient(target, ref mid);
            Post(target, WM_MOUSEMOVE, MK_LBUTTON, LParam(mid));
          }
          var ec = end; N.ScreenToClient(target, ref ec);
          Post(target, WM_LBUTTONUP, 0, LParam(ec));
          break;
        }
        default: throw new CuError("bad_request", "unknown mouse action");
      }
      return "{\"done\":true}";
    }

    // ---------- keyboard ----------
    static readonly Dictionary<string, ushort> Keys = BuildKeys();
    static Dictionary<string, ushort> BuildKeys() {
      var k = new Dictionary<string, ushort>(StringComparer.OrdinalIgnoreCase) {
        { "enter", 0x0D }, { "return", 0x0D }, { "tab", 0x09 }, { "escape", 0x1B }, { "esc", 0x1B }, { "backspace", 0x08 },
        { "delete", 0x2E }, { "del", 0x2E }, { "insert", 0x2D }, { "home", 0x24 }, { "end", 0x23 }, { "pageup", 0x21 }, { "pagedown", 0x22 },
        { "up", 0x26 }, { "down", 0x28 }, { "left", 0x25 }, { "right", 0x27 }, { "space", 0x20 },
        { "ctrl", 0x11 }, { "control", 0x11 }, { "shift", 0x10 }, { "alt", 0x12 }, { "menu", 0x5D },
      };
      for (int i = 1; i <= 24; i++) k["f" + i] = (ushort)(0x6F + i);
      for (char ch = 'a'; ch <= 'z'; ch++) k[ch.ToString()] = (ushort)char.ToUpperInvariant(ch);
      for (char ch = '0'; ch <= '9'; ch++) k[ch.ToString()] = (ushort)ch;
      return k;
    }
    static readonly HashSet<ushort> Extended = new HashSet<ushort> { 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x2D, 0x2E, 0x5D };
    static bool IsModifier(ushort vk) { return vk == 0x11 || vk == 0x10 || vk == 0x12; }

    static ushort Vk(string name) {
      ushort vk;
      if (Keys.TryGetValue(name, out vk)) return vk;
      if (name.Length == 1) { short s = N.VkKeyScanW(name[0]); if (s != -1) return (ushort)(s & 0xFF); }
      throw new CuError("bad_request", "unknown key");
    }

    static string Keyboard(Dictionary<string, object> req, int gen) {
      var w = Target(req);
      bool strict = Flag(req, "strict");
      InputAllowed(w);
      string action = Str(req, "action") ?? "type";
      string mode = Str(req, "mode") ?? "foreground";
      int delay = Math.Max(0, Math.Min(200, Int(req, "delayMs", 8)));
      if (mode == "foreground") Focus(w, gen, strict);
      if (action == "type") {
        string text = Str(req, "text") ?? "";
        int sent = 0;
        foreach (char ch in text) {
          CheckCancel(gen);
          if (mode == "background") {
            IntPtr target = FocusedChild(w);
            if (ch == '\n') { Post(target, WM_KEYDOWN, 0x0D, IntPtr.Zero); Post(target, WM_CHAR, 0x0D, IntPtr.Zero); Post(target, WM_KEYUP, 0x0D, IntPtr.Zero); }
            else if (ch != '\r') Post(target, WM_CHAR, ch, new IntPtr(1));
          } else {
            // Every character re-checks that the target app still has the keyboard focus.
            if (!OwnsForeground(w, strict)) throw new CuError("focus_lost", "the window lost the keyboard focus; " + sent + " characters were typed");
            if (ch == '\n') Send(KeyIn(0x0D, 0, 0), KeyIn(0x0D, 0, KEYEVENTF_KEYUP));
            else if (ch == '\t') Send(KeyIn(0x09, 0, 0), KeyIn(0x09, 0, KEYEVENTF_KEYUP));
            else if (ch != '\r') Send(KeyIn(0, ch, KEYEVENTF_UNICODE), KeyIn(0, ch, KEYEVENTF_UNICODE | KEYEVENTF_KEYUP));
          }
          sent++;
          if (delay > 0) Pause(delay, gen);
        }
        return "{\"done\":true,\"typed\":" + sent + "}";
      }
      if (action == "key") {
        object raw; req.TryGetValue("keys", out raw);
        var arr = raw as object[];
        if (arr == null && raw is System.Collections.ArrayList) arr = ((System.Collections.ArrayList)raw).ToArray();
        if (arr == null || arr.Length == 0 || arr.Length > 5) throw new CuError("bad_request", "keys required");
        var vks = new List<ushort>();
        foreach (var o in arr) { var name = Convert.ToString(o); if (name == "win" || name == "meta" || name == "super" || name == "cmd") throw new CuError("forbidden", "system-wide keys are not allowed"); vks.Add(Vk(name)); }
        int repeat = Math.Max(1, Math.Min(20, Int(req, "repeat", 1)));
        for (int r = 0; r < repeat; r++) {
          CheckCancel(gen);
          if (mode == "background") {
            IntPtr target = FocusedChild(w);
            foreach (var vk in vks) Post(target, WM_KEYDOWN, vk, KeyLParam(vk, false));
            for (int i = vks.Count - 1; i >= 0; i--) Post(target, WM_KEYUP, vks[i], KeyLParam(vks[i], true));
          } else {
            if (!OwnsForeground(w, strict)) throw new CuError("focus_lost", "the window lost the keyboard focus");
            var downs = new List<N.INPUT>(); var ups = new List<N.INPUT>();
            foreach (var vk in vks) { uint f = Extended.Contains(vk) ? KEYEVENTF_EXTENDEDKEY : 0; ushort sc = (ushort)N.MapVirtualKeyW(vk, 0); downs.Add(KeyIn(vk, sc, f)); ups.Insert(0, KeyIn(vk, sc, f | KEYEVENTF_KEYUP)); }
            try { Send(downs.ToArray()); } finally { Send(ups.ToArray()); }
          }
          if (delay > 0) Pause(Math.Max(delay, 20), gen);
        }
        return "{\"done\":true}";
      }
      throw new CuError("bad_request", "unknown keyboard action");
    }

    static IntPtr KeyLParam(ushort vk, bool up) {
      long sc = N.MapVirtualKeyW(vk, 0);
      long l = 1 | (sc << 16) | (Extended.Contains(vk) ? (1L << 24) : 0) | (up ? (3L << 30) : 0);
      return new IntPtr(unchecked((int)l));
    }

    // Background typing goes to the control that has the focus inside the target window's thread.
    static IntPtr FocusedChild(Win w) {
      uint pid; uint tid = N.GetWindowThreadProcessId(w.H, out pid);
      var info = new N.GUITHREADINFO(); info.cbSize = Marshal.SizeOf(typeof(N.GUITHREADINFO));
      if (N.GetGUIThreadInfo(tid, ref info) && info.hwndFocus != IntPtr.Zero && N.GetAncestor(info.hwndFocus, GA_ROOT) == w.H) return info.hwndFocus;
      return w.H;
    }

    // ---------- open an app of the Start menu ----------
    // Only entries of the Start menu's own list are started, and only the program the backend authorised (path and
    // signer). Entries with arguments are left out: they do something else than open the app. The one exception is
    // Squirrel's "Update.exe --processStart App.exe", which is how such apps are opened at all.
    sealed class App { public string Id, Name, Exe, File, Args; }

    static object Com(object o, string name, BindingFlags how, object[] args) { return o == null ? null : o.GetType().InvokeMember(name, how, null, o, args, System.Globalization.CultureInfo.InvariantCulture); }
    static object Get(object o, string name) { return Com(o, name, BindingFlags.GetProperty, null); }
    static object Do(object o, string name, params object[] args) { return Com(o, name, BindingFlags.InvokeMethod, args); }

    static object AppsFolder() { return Do(Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application")), "NameSpace", "shell:AppsFolder"); }

    static App Resolve(object item) {
      if (item == null) return null;
      var a = new App { Id = Get(item, "Path") as string, Name = Get(item, "Name") as string };
      if (string.IsNullOrEmpty(a.Id) || string.IsNullOrEmpty(a.Name)) return null;
      string package = Do(item, "ExtendedProperty", "System.AppUserModel.PackageInstallPath") as string;
      if (!string.IsNullOrEmpty(package)) {
        a.Exe = PackagedExe(package, a.Id);
        a.File = "shell:AppsFolder\\" + a.Id; a.Args = "";
      } else {
        string target = Do(item, "ExtendedProperty", "System.Link.TargetParsingPath") as string;
        string args = (Do(item, "ExtendedProperty", "System.Link.Arguments") as string ?? "").Trim();
        if (!IsLocalExe(target)) return null;
        a.Exe = a.File = target; a.Args = args;
        if (args != "") a.Exe = SquirrelExe(target, args);
      }
      return IsLocalExe(a.Exe) ? a : null;
    }

    static bool IsLocalExe(string p) {
      return p != null && Regex.IsMatch(p, @"^[A-Za-z]:\\") && p.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) && System.IO.File.Exists(p);
    }

    static string PackagedExe(string dir, string aumid) {
      try {
        int bang = aumid.LastIndexOf('!');
        if (bang < 0) return null;
        var doc = new XmlDocument { XmlResolver = null };
        doc.Load(Path.Combine(dir, "AppxManifest.xml"));
        foreach (XmlElement e in doc.GetElementsByTagName("Application")) {
          string exe = e.GetAttribute("Executable");
          if (e.GetAttribute("Id") == aumid.Substring(bang + 1) && exe != "") return Path.GetFullPath(Path.Combine(dir, exe));
        }
      } catch { }
      return null;
    }

    static string SquirrelExe(string target, string args) {
      var m = Regex.Match(args, "^--processStart[ =]\"?([^\"\\\\/:*?<>|]+\\.exe)\"?$", RegexOptions.IgnoreCase);
      if (!m.Success || !string.Equals(Path.GetFileName(target), "Update.exe", StringComparison.OrdinalIgnoreCase)) return null;
      string best = null; Version newest = null;
      foreach (var d in Directory.GetDirectories(Path.GetDirectoryName(target), "app-*")) {
        Version v; string exe = Path.Combine(d, m.Groups[1].Value);
        if (Version.TryParse(Regex.Match(Path.GetFileName(d).Substring(4), @"^\d+(\.\d+){1,3}").Value, out v) && System.IO.File.Exists(exe) && (newest == null || v > newest)) { newest = v; best = exe; }
      }
      return best != null && FileIdentity(best)[0] == FileIdentity(target)[0] ? best : null;
    }

    static string Apps() {
      var sb = new StringBuilder("[");
      object items = Do(AppsFolder(), "Items");
      int n = Convert.ToInt32(Get(items, "Count"));
      bool first = true;
      for (int i = 0; i < n; i++) {
        App a;
        try { a = Resolve(Do(items, "Item", i)); } catch { continue; }
        if (a == null) continue;
        if (!first) sb.Append(','); first = false;
        sb.Append("{\"id\":" + Q(a.Id) + ",\"name\":" + Q(a.Name) + ",\"exe\":" + Q(a.Exe) + "}");
      }
      return sb.Append(']').ToString();
    }

    static App FindApp(Dictionary<string, object> req) {
      App a = null;
      try { a = Resolve(Do(AppsFolder(), "ParseName", Str(req, "app") ?? "")); } catch { }
      if (a == null || a.Id != Str(req, "app")) throw new CuError("app_changed", "the app is not in the Start menu any more");
      return a;
    }

    static string AppInfo(Dictionary<string, object> req) {
      var a = FindApp(req);
      string[] id = FileIdentity(a.Exe);
      return "{\"id\":" + Q(a.Id) + ",\"name\":" + Q(a.Name) + ",\"exe\":" + Q(a.Exe) + ",\"signer\":" + Q(id[0]) + ",\"orig\":" + Q(id[1]) + "}";
    }

    static string Launch(Dictionary<string, object> req, int gen) {
      var a = FindApp(req);
      if (a.Exe != Str(req, "exe") || FileIdentity(a.Exe)[0] != Str(req, "signer")) throw new CuError("app_changed", "the app is another program now");
      string desk = InputDesktopName();
      if (desk == null || !string.Equals(desk, "Default", StringComparison.OrdinalIgnoreCase)) throw new CuError("desktop_locked", "the input desktop is not available (locked or secure desktop)");
      CheckCancel(gen);
      ShellOpen(a.File, a.Args, a.File.StartsWith("shell:", StringComparison.Ordinal) ? "" : Path.GetDirectoryName(a.File));
      return "{\"started\":true}";
    }

    // The desktop's own shell starts the program, as a double click on its icon does: with the user's normal rights
    // and not as a child of this helper, which is ended with all of its children.
    public static void ShellOpen(string file, string args, string dir) {
      try {
        object windows = Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("9BA05972-F6A8-11CF-A442-00A0C90A8F39")));
        object desktop = Do(windows, "FindWindowSW", 0, 0, 8 /* SWC_DESKTOP */, 0, 1 /* SWFO_NEEDDISPATCH */);
        object shell = Get(Get(desktop, "Document"), "Application");
        if (shell == null) throw new InvalidOperationException();
        Do(shell, "ShellExecute", file, args, dir, "open", 1);
      } catch { throw new CuError("launch_failed", "the desktop did not start the app"); }
    }

    // ---------- hide / restore other windows ----------
    static List<IntPtr> Handles(Dictionary<string, object> req) {
      object raw; req.TryGetValue("hwnds", out raw);
      var arr = raw as object[];
      if (arr == null && raw is System.Collections.ArrayList) arr = ((System.Collections.ArrayList)raw).ToArray();
      var list = new List<IntPtr>();
      if (arr == null) return list;
      foreach (var o in arr) { long v; if (long.TryParse(Convert.ToString(o), out v) && v > 0) list.Add(new IntPtr(v)); }
      return list;
    }

    static string Hide(Dictionary<string, object> req) {
      var sb = new StringBuilder("[");
      bool first = true;
      foreach (var h in Handles(req)) {
        if (!N.IsWindow(h) || !N.IsWindowVisible(h) || N.IsIconic(h) || PidOf(h) == selfPid) continue;
        bool max = N.IsZoomed(h);
        N.ShowWindowAsync(h, 7 /* SW_SHOWMINNOACTIVE */);
        if (!first) sb.Append(','); first = false;
        sb.Append("{\"hwnd\":" + Q(h.ToInt64().ToString()) + ",\"maximized\":" + B(max) + "}");
      }
      return sb.Append(']').ToString();
    }

    static string Restore(Dictionary<string, object> req) {
      object raw; req.TryGetValue("maximized", out raw);
      var maxSet = new HashSet<long>();
      var arr = raw as object[];
      if (arr == null && raw is System.Collections.ArrayList) arr = ((System.Collections.ArrayList)raw).ToArray();
      if (arr != null) foreach (var o in arr) { long v; if (long.TryParse(Convert.ToString(o), out v)) maxSet.Add(v); }
      int n = 0;
      foreach (var h in Handles(req)) {
        if (!N.IsWindow(h) || !N.IsIconic(h)) continue;
        N.ShowWindowAsync(h, maxSet.Contains(h.ToInt64()) ? 3 /* SW_SHOWMAXIMIZED */ : 4 /* SW_SHOWNOACTIVATE */);
        n++;
      }
      return "{\"restored\":" + n + "}";
    }
  }
}
'@

try {
  Add-Type -TypeDefinition $source -ReferencedAssemblies System.Drawing, System.Web.Extensions, System.Xml -ErrorAction Stop
} catch {
  [Console]::Out.WriteLine('{"ready":false,"code":"compile_failed"}')
  [Console]::Out.Flush()
  exit 4
}
[FluxgateWbCu.Host]::Run()
