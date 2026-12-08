// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isInt3(v10, min3, max3) {
  return typeof v10 == "number" && Number.isInteger(v10) && v10 >= min3 && v10 <= max3;
}
function isValidSize(cols, rows) {
  return isInt3(cols, 2, 500) && isInt3(rows, 1, 200);
}
function parseClientMessage(text9) {
  let raw2;
  try {
    raw2 = JSON.parse(text9);
  } catch {
    return null;
  }
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) return null;
  let m = raw2;
  return m.type === "input" ? typeof m.data != "string" || m.data.length === 0 || m.data.length > 65536 ? null : { type: "input", data: m.data } : m.type === "resize" && isValidSize(m.cols, m.rows) ? { type: "resize", cols: m.cols, rows: m.rows } : null;
}
let TERMINAL_WS_PATH, TERMINAL_WS_PROTOCOL, TERMINAL_TICKET_PATTERN, TERMINAL_CLOSE_CODES;

    TERMINAL_WS_PATH = "/api/v1/workbench/terminal/socket", TERMINAL_WS_PROTOCOL = "fluxgate-terminal.v1", TERMINAL_TICKET_PATTERN = /^[A-Za-z0-9_-]{43}$/, TERMINAL_CLOSE_CODES = {
      normal: 1e3,
      goingAway: 1001,
      protocolError: 1002,
      unsupportedData: 1003,
      invalidPayload: 1007,
      policy: 1008,
      tooBig: 1009,
      /** The terminal was closed (by a client, archive or app exit); do not reconnect. */
      terminalClosed: 4e3
    };

export { TERMINAL_CLOSE_CODES, TERMINAL_TICKET_PATTERN, TERMINAL_WS_PATH, TERMINAL_WS_PROTOCOL, isInt3, isValidSize, parseClientMessage };
