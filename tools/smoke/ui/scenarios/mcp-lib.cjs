// Shared steps of the MCP scenarios (mc, mo).
const { seen } = require("./lib.cjs");

const startStatus = (ui) => ({
  /** The line of a server in the session's details, in a state. */
  ROW: (name, state) => `.wb-mcp-session [data-mcp-server="${name}"][data-mcp-status="${state}"]`,
  /** Answers the approval card of an MCP tool: this one time. False when none came. */
  allowOnce: async (timeout = 30000) => {
    if (!(await ui.waitFor(seen('[data-testid="workbench-approval-always-more"]'), { timeout, every: 200 }).catch(() => false))) return false;
    await ui.sleep(300);
    await ui.click('[data-testid="workbench-approval-always-more"]');
    await ui.click('[data-testid="workbench-approval-allow-once"]');
    return true;
  },
  openDetails: async () => {
    if (await ui.js(seen(".wb-rail"))) return;
    await ui.click('[data-details-toggle]');
    await ui.sleep(700);
  },
  settings: async () => {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.sleep(900);
    await ui.click('[data-testid="account-menu-settings"]');
    await ui.click('[data-testid="settings-tab-wb-plugins"]');
    await ui.waitFor(seen(".wb-mcp-section"), { timeout: 10000 });
    await ui.sleep(600);
  }
});
module.exports = { startStatus };
