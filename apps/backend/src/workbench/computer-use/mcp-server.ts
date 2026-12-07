// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CU_KEYBOARD_ACTIONS, CU_MOUSE_ACTIONS, CU_SERVER_NAME } from "../contracts/computer-use";

function signalOf(extra) {
  let s = extra?.signal;
  return s && typeof s.aborted == "boolean" ? s : void 0;
}
function buildComputerUseServer(sdk, service2, ctx) {
  let run3 = async (call, extra) => await service2.call(ctx, call, signalOf(extra));
  return sdk.createSdkMcpServer({
    name: CU_SERVER_NAME,
    version: "1.0.0",
    // Four small tools: always in the prompt, never behind tool search.
    alwaysLoad: !0,
    tools: [
      sdk.tool("list_windows", CU_TOOL_DESCRIPTIONS.list_windows, {}, async (_args, extra) => run3({ tool: "list_windows" }, extra), {
        annotations: { title: "List windows", readOnlyHint: !0, openWorldHint: !1 }
      }),
      sdk.tool("screenshot", CU_TOOL_DESCRIPTIONS.screenshot, { window_id: windowId }, async (args, extra) => run3({ tool: "screenshot", windowId: args.window_id }, extra), {
        annotations: { title: "Screenshot a window", readOnlyHint: !0, openWorldHint: !1 }
      }),
      sdk.tool("mouse", CU_TOOL_DESCRIPTIONS.mouse, {
        window_id: windowId,
        action: external_exports.enum(CU_MOUSE_ACTIONS),
        x: coord.optional(),
        y: coord.optional(),
        to_x: coord.optional(),
        to_y: coord.optional(),
        scroll_x: external_exports.number().int().min(-50).max(50).optional(),
        scroll_y: external_exports.number().int().min(-50).max(50).optional()
      }, async (args, extra) => run3({
        tool: "mouse",
        windowId: args.window_id,
        action: args.action,
        x: args.x,
        y: args.y,
        toX: args.to_x,
        toY: args.to_y,
        scrollX: args.scroll_x,
        scrollY: args.scroll_y
      }, extra), {
        annotations: { title: "Mouse input", readOnlyHint: !1, destructiveHint: !0, openWorldHint: !1 }
      }),
      sdk.tool("keyboard", CU_TOOL_DESCRIPTIONS.keyboard, {
        window_id: windowId,
        action: external_exports.enum(CU_KEYBOARD_ACTIONS),
        text: external_exports.string().min(1).max(2e3).optional(),
        keys: external_exports.string().min(1).max(60).optional(),
        repeat: external_exports.number().int().min(1).max(20).optional()
      }, async (args, extra) => run3({ tool: "keyboard", windowId: args.window_id, action: args.action, text: args.text, keys: args.keys, repeat: args.repeat }, extra), {
        annotations: { title: "Keyboard input", readOnlyHint: !1, destructiveHint: !0, openWorldHint: !1 }
      })
    ]
  });
}
let windowId, coord, CU_TOOL_DESCRIPTIONS;


    windowId = external_exports.string().regex(/^\d{1,20}$/).describe("window_id from list_windows"), coord = external_exports.number().int().min(0).max(2e4), CU_TOOL_DESCRIPTIONS = {
      list_windows: "List the visible windows on this computer that you may look at or control, with their app, size and access level (view / click / full); titles only for apps the user already allowed. Windows of denied or protected apps are not listed. Call this first; window ids change when windows close.",
      screenshot: "Take a screenshot of ONE window (never the whole screen). Needs view access. The returned image size defines the coordinate space for mouse actions on that window.",
      mouse: "Mouse input inside one window, using pixel coordinates of your latest screenshot of that window. Actions: activate (restore and bring to front), move, click, double_click, right_click, middle_click, scroll (scroll_x / scroll_y in notches, positive = right / down), drag (to x / y). Click actions need click access; drag needs full access.",
      keyboard: 'Keyboard input into one window (needs full access). action "type" types text (max 2000 characters); action "key" presses one chord such as "enter", "ctrl+s" or "alt+f4" (optionally repeated). System-wide keys (Windows key, alt+tab, ctrl+esc, Print Screen) are refused.'
    };

export { CU_TOOL_DESCRIPTIONS, buildComputerUseServer, coord, signalOf, windowId };
