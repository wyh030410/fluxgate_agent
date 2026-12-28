// Test-only bundle entry: computer use without a desktop (the fake driver) and the real helper's read-only questions.
export { buildComputerUseServer } from "../src/workbench/computer-use/mcp-server.js";
export { ComputerUseService } from "../src/workbench/computer-use/service.js";
export { FakeDesktopDriver } from "../src/workbench/computer-use/driver.js";
export { MemoryComputerUseStore } from "../src/workbench/computer-use/store.js";
export { WindowsDesktopDriver } from "../src/workbench/computer-use/windows-driver.js";
export { createComputerUse } from "../src/workbench/computer-use/index.js";
export { computerUsePrompt } from "../src/workbench/prompt-additions.js";
export { matchApp, regionToWindow } from "../src/workbench/computer-use/app-tools.js";
