/**
 * A `!` command of the user is shown as a card and also told to the engine, in the same form Claude Code
 * itself uses, so that the model sees what was run and can react to it.
 */
export const SHELL_DELIVERY_OUTPUT_MAX = 30_000;

/** Text of a command must not be able to close our tags and pose as something else. */
const inert = (text: string): string => text.replace(/<(\/?)(bash-(?:input|stdout|stderr))/gi, "&lt;$1$2");

export function shellDeliveryText(event: { command: string; output: string; exitCode: number | null; timedOut: boolean }): string {
  let output = event.output;
  if (output.length > SHELL_DELIVERY_OUTPUT_MAX) {
    const half = SHELL_DELIVERY_OUTPUT_MAX / 2;
    output = `${output.slice(0, half)}\n\n... [${output.length - SHELL_DELIVERY_OUTPUT_MAX} characters truncated] ...\n\n${output.slice(-half)}`;
  }
  const status = event.timedOut ? "Command timed out" : event.exitCode === 0 ? "" : event.exitCode === null ? "Command was stopped" : `Exit code ${event.exitCode}`;
  return `<bash-input>${inert(event.command)}</bash-input>\n<bash-stdout>${inert(output)}</bash-stdout><bash-stderr>${status}</bash-stderr>`;
}
