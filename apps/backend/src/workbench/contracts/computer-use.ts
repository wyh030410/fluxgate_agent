// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let CU_SERVER_NAME, CU_ACCESS, CU_LEVELS, CU_CATEGORIES, CU_MOUSE_ACTIONS, CU_KEYBOARD_ACTIONS, CU_INPUT_MODES, CU_SYSTEM_PERMISSIONS, CU_PERMISSION_STATES, CU_DEFAULT_SETTINGS, CU_ACCESS_DECISIONS, CU_STOP_SOURCES;

    CU_SERVER_NAME = "fluxgate-computer", CU_ACCESS = ["deny", "ask", "allow"], CU_LEVELS = ["view", "click", "full"], CU_CATEGORIES = [
      "self",
      "protected",
      "password_manager",
      "browser",
      "terminal",
      "ide",
      "trading",
      "file_manager",
      "system_settings",
      "other"
    ], CU_MOUSE_ACTIONS = ["activate", "move", "click", "double_click", "right_click", "middle_click", "scroll", "drag"], CU_KEYBOARD_ACTIONS = ["type", "key"], CU_INPUT_MODES = ["foreground", "background"], CU_SYSTEM_PERMISSIONS = ["screen_capture", "input_control"], CU_PERMISSION_STATES = ["granted", "denied", "not_determined", "unsupported"], CU_DEFAULT_SETTINGS = Object.freeze({
      enabled: !1,
      unhideWhenDone: !0,
      hideOtherWindows: !1,
      inputMode: "foreground"
    }), CU_ACCESS_DECISIONS = ["allow_session", "deny"], CU_STOP_SOURCES = ["button", "hotkey", "indicator", "turn", "disabled", "shutdown"];

export { CU_ACCESS, CU_ACCESS_DECISIONS, CU_CATEGORIES, CU_DEFAULT_SETTINGS, CU_INPUT_MODES, CU_KEYBOARD_ACTIONS, CU_LEVELS, CU_MOUSE_ACTIONS, CU_PERMISSION_STATES, CU_SERVER_NAME, CU_STOP_SOURCES, CU_SYSTEM_PERMISSIONS };
