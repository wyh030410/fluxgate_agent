// Accessibility helper for the packaged macOS QA run (tools/package-mac/qa/run.mjs).
// The packaged app refuses remote debugging (workbench/launch-guard.ts), so the run drives the real
// window through the macOS Accessibility API, like a screen reader would.
//
//   swift ax.swift trusted
//   swift ax.swift dump  <pid> <out.json>        whole AX tree of the app (role, name, value, frame)
//   swift ax.swift find  <pid> <text>            exit 0 if some element's name/value contains text
//   swift ax.swift press <pid> <text> [role]     AXPress the first element (or its nearest pressable
//                                               ancestor) whose name contains text; exact name first
//   swift ax.swift type  <pid> <text>            focus the first editable text area/field, set its value
//   swift ax.swift menu  <pid>                   the menu bar: titles, and the items of each with their shortcut
//   swift ax.swift key   <pid> return|escape     post a key press to the app
// Exit codes: 0 ok, 1 not found / failed, 2 usage, 3 not trusted.
import ApplicationServices
import Foundation

let args = CommandLine.arguments
func fail(_ msg: String, _ code: Int32 = 1) -> Never {
  FileHandle.standardError.write((msg + "\n").data(using: .utf8)!)
  exit(code)
}
if args.count < 2 { fail("usage: ax.swift trusted|dump|find|press|type|key ...", 2) }
let cmd = args[1]
if cmd == "trusted" {
  print(AXIsProcessTrusted() ? "trusted" : "not-trusted")
  exit(AXIsProcessTrusted() ? 0 : 3)
}
if args.count < 3 { fail("missing pid", 2) }
guard let pid = pid_t(args[2]) else { fail("bad pid", 2) }
if !AXIsProcessTrusted() { fail("this process is not trusted for Accessibility", 3) }

let app = AXUIElementCreateApplication(pid)
// Chromium builds its web accessibility tree only for assistive clients; this is how they ask.
AXUIElementSetAttributeValue(app, "AXManualAccessibility" as CFString, kCFBooleanTrue)
AXUIElementSetAttributeValue(app, "AXEnhancedUserInterface" as CFString, kCFBooleanTrue)

func attr(_ el: AXUIElement, _ name: String) -> AnyObject? {
  var v: AnyObject?
  return AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success ? v : nil
}
func str(_ el: AXUIElement, _ name: String) -> String {
  if let s = attr(el, name) as? String { return s }
  if let n = attr(el, name) as? NSNumber { return n.stringValue }
  return ""
}
func children(_ el: AXUIElement) -> [AXUIElement] {
  (attr(el, kAXChildrenAttribute) as? [AXUIElement]) ?? []
}
func actions(_ el: AXUIElement) -> [String] {
  var names: CFArray?
  return AXUIElementCopyActionNames(el, &names) == .success ? ((names as? [String]) ?? []) : []
}
func frame(_ el: AXUIElement) -> [Double] {
  var p = CGPoint.zero, s = CGSize.zero
  if let pv = attr(el, kAXPositionAttribute) { AXValueGetValue(pv as! AXValue, .cgPoint, &p) }
  if let sv = attr(el, kAXSizeAttribute) { AXValueGetValue(sv as! AXValue, .cgSize, &s) }
  return [Double(p.x), Double(p.y), Double(s.width), Double(s.height)].map { ($0 * 10).rounded() / 10 }
}
func name(_ el: AXUIElement) -> String {
  for a in [kAXTitleAttribute, kAXDescriptionAttribute, "AXPlaceholderValue", kAXHelpAttribute] {
    let s = str(el, a as String)
    if !s.isEmpty { return s }
  }
  return ""
}

struct Node { let el: AXUIElement; let depth: Int; let parent: Int }
func walk(maxNodes: Int = 20000, maxDepth: Int = 60) -> [Node] {
  var out: [Node] = []
  var stack: [(AXUIElement, Int, Int)] = [(app, 0, -1)]
  while out.count < maxNodes, let top = stack.popLast() {
    let (el, d, parent) = top
    out.append(Node(el: el, depth: d, parent: parent))
    let me = out.count - 1
    if d < maxDepth { for c in children(el).reversed() { stack.append((c, d + 1, me)) } }
  }
  return out
}
func text(_ el: AXUIElement) -> String { name(el) + "\u{1}" + str(el, kAXValueAttribute as String) }

switch cmd {
case "dump":
  guard args.count >= 4 else { fail("dump <pid> <out.json>", 2) }
  // Give Chromium a moment to build the tree after the first request.
  var nodes = walk()
  if nodes.count < 30 { Thread.sleep(forTimeInterval: 2); nodes = walk() }
  let rows: [[String: Any]] = nodes.map { n in
    var r: [String: Any] = ["d": n.depth, "p": n.parent, "role": str(n.el, kAXRoleAttribute as String), "frame": frame(n.el)]
    let sub = str(n.el, kAXSubroleAttribute as String); if !sub.isEmpty { r["sub"] = sub }
    let nm = name(n.el); if !nm.isEmpty { r["name"] = String(nm.prefix(200)) }
    let v = str(n.el, kAXValueAttribute as String); if !v.isEmpty { r["value"] = String(v.prefix(300)) }
    let a = actions(n.el); if !a.isEmpty { r["actions"] = a }
    return r
  }
  let data = try! JSONSerialization.data(withJSONObject: rows, options: [.prettyPrinted])
  try! data.write(to: URL(fileURLWithPath: args[3]))
  print("nodes=\(rows.count)")
case "find":
  guard args.count >= 4 else { fail("find <pid> <text>", 2) }
  let hit = walk().first { text($0.el).contains(args[3]) }
  if let h = hit { print("found role=\(str(h.el, kAXRoleAttribute as String)) name=\(name(h.el).prefix(120))"); exit(0) }
  exit(1)
case "press":
  guard args.count >= 4 else { fail("press <pid> <text> [role]", 2) }
  let want = args[3], role = args.count >= 5 ? args[4] : ""
  let nodes = walk()
  let ok = { (n: Node) in role.isEmpty || str(n.el, kAXRoleAttribute as String) == role }
  let idx = Array(nodes.indices)
  let candidates = idx.filter { ok(nodes[$0]) && (name(nodes[$0].el) == want || str(nodes[$0].el, kAXValueAttribute as String) == want) }
    + idx.filter { ok(nodes[$0]) && name(nodes[$0].el) != want && text(nodes[$0].el).contains(want) }
  for c in candidates {
    var i = c
    var hops = 0
    while i >= 0 && hops < 6 {
      let el = nodes[i].el
      if actions(el).contains(kAXPressAction as String) {
        let r = AXUIElementPerformAction(el, kAXPressAction as CFString)
        print("press role=\(str(el, kAXRoleAttribute as String)) name=\(name(el).prefix(120)) frame=\(frame(el)) result=\(r.rawValue)")
        exit(r == .success ? 0 : 1)
      }
      i = nodes[i].parent; hops += 1
    }
  }
  fail("no pressable element named \(want)")
case "click":
  // Real mouse click at the centre of the first element whose name contains text.
  guard args.count >= 4 else { fail("click <pid> <text>", 2) }
  guard let hit = walk().first(where: { name($0.el) == args[3] }) ?? walk().first(where: { text($0.el).contains(args[3]) }) else { fail("no element named \(args[3])") }
  let f = frame(hit.el)
  let pt = CGPoint(x: f[0] + f[2] / 2, y: f[1] + f[3] / 2)
  let src = CGEventSource(stateID: .hidSystemState)
  CGEvent(mouseEventSource: src, mouseType: .mouseMoved, mouseCursorPosition: pt, mouseButton: .left)!.post(tap: .cghidEventTap)
  usleep(100000)
  CGEvent(mouseEventSource: src, mouseType: .leftMouseDown, mouseCursorPosition: pt, mouseButton: .left)!.post(tap: .cghidEventTap)
  usleep(60000)
  CGEvent(mouseEventSource: src, mouseType: .leftMouseUp, mouseCursorPosition: pt, mouseButton: .left)!.post(tap: .cghidEventTap)
  print("click role=\(str(hit.el, kAXRoleAttribute as String)) name=\(name(hit.el).prefix(120)) at=\(pt)")
case "type":
  guard args.count >= 4 else { fail("type <pid> <text>", 2) }
  let editable = walk().filter {
    let r = str($0.el, kAXRoleAttribute as String)
    return (r == "AXTextArea" || r == "AXTextField") && frame($0.el)[2] > 80
  }
  guard let target = editable.last else { fail("no editable text element") }
  AXUIElementSetAttributeValue(target.el, kAXFocusedAttribute as CFString, kCFBooleanTrue)
  let r = AXUIElementSetAttributeValue(target.el, kAXValueAttribute as CFString, args[3] as CFString)
  print("type role=\(str(target.el, kAXRoleAttribute as String)) name=\(name(target.el).prefix(120)) frame=\(frame(target.el)) result=\(r.rawValue)")
  exit(r == .success ? 0 : 1)
case "key":
  guard args.count >= 4 else { fail("key <pid> return|escape", 2) }
  let code: CGKeyCode = args[3] == "escape" ? 53 : 36
  let src = CGEventSource(stateID: .hidSystemState)
  for down in [true, false] {
    let e = CGEvent(keyboardEventSource: src, virtualKey: code, keyDown: down)!
    e.postToPid(pid)
    usleep(30000)
  }
  print("key \(args[3]) posted")
case "menu":
  guard let bar = attr(app, kAXMenuBarAttribute) else { fail("no menu bar") }
  for top in children(bar as! AXUIElement) {
    print(name(top))
    for menu in children(top) { for it in children(menu) where !name(it).isEmpty { print("  \(name(it))\t\(str(it, kAXMenuItemCmdCharAttribute as String))") } }
  }
default:
  fail("unknown command \(cmd)", 2)
}
