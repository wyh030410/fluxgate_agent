// Errors of the main process that nothing caught. While the app starts they are fatal. Once it is running, a
// rejected promise is only logged, and an exception asks whether to restart; neither ends running sessions by itself.
export interface RuntimeErrorOptions {
  running: () => boolean;
  /** Start-up failure: report and quit. */
  fatal: (error: unknown) => void;
  log: (line: string) => void;
  /** Asks the user; true: restart now. */
  ask: (error: unknown) => Promise<boolean>;
  restart: () => void;
}

const text = (error: unknown) => (error instanceof Error ? error.stack ?? error.message : String(error));

export function createRuntimeErrors(opts: RuntimeErrorOptions) {
  let asking = false;
  return {
    onRejection(error: unknown) {
      if (!opts.running()) return opts.fatal(error);
      opts.log(`unhandled rejection: ${text(error)}`);
    },
    onException(error: unknown) {
      if (!opts.running()) return opts.fatal(error);
      opts.log(`uncaught exception: ${text(error)}`);
      if (asking) return; // one question at a time, however many errors follow
      asking = true;
      opts.ask(error).then((restart) => {
        if (restart) opts.restart();
      }, (err) => opts.log(`uncaught exception: could not ask: ${text(err)}`)).finally(() => {
        asking = false;
      });
    }
  };
}
