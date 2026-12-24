

const apiV1WorkbenchTerminalSocketPath = '/api/v1/workbench/terminal/socket';

const fluxgateTerminalV1Text = 'fluxgate-terminal.v1';

const const_xh = 'tt.';

const const_Eh2 = 64 * 1024;

const const_Bh2 = 2;

const const_Dh = 500;

const const_Rh = 1;

const const_Mh2 = 200;

const const_Ar = {
  normal: 1000,
  goingAway: 1001,
  protocolError: 1002,
  unsupportedData: 1003,
  invalidPayload: 1007,
  policy: 1008,
  tooBig: 1009,
  terminalClosed: 4000
};

function fn_Ir(arg, arg2, arg3) {
  return typeof arg == 'number' && Number.isInteger(arg) && arg >= arg2 && arg <= arg3;
}

export function fn_Pn(arg, arg2) {
  return fn_Ir(arg, const_Bh2, const_Dh) && fn_Ir(arg2, const_Rh, const_Mh2);
}

function fn_Ph(arg) {
  let value;
  try {
    value = JSON.parse(arg);
  } catch {
    return null;
  }
  if (!value || typeof value != 'object' || Array.isArray(value)) return null;
  const value2 = value;
  switch (value2.type) {
    case 'ready':
      return !value2.terminal || typeof value2.terminal != 'object' || typeof value2.replay != 'string' ? null : {
        type: 'ready',
        terminal: value2.terminal,
        replay: value2.replay,
        replayTruncated: value2.replayTruncated === true
      };
    case 'output':
      return typeof value2.data == 'string' ? {
        type: 'output',
        data: value2.data
      } : null;
    case 'exit':
      return {
        type: 'exit',
        exitCode: typeof value2.exitCode == 'number' ? value2.exitCode : null,
        exitedAt: typeof value2.exitedAt == 'string' ? value2.exitedAt : ''
      };
    case 'closed':
      return value2.reason === 'closed' || value2.reason === 'session_archived' || value2.reason === 'shutdown' ? {
        type: 'closed',
        reason: value2.reason
      } : null;
    case 'error':
      return typeof value2.code == 'string' && typeof value2.message == 'string' ? {
        type: 'error',
        code: value2.code,
        message: value2.message
      } : null;
    default:
      return null;
  }
}

function fn_Ah(arg) {
  return [fluxgateTerminalV1Text, `${const_xh}${arg}`];
}

function fn_Ih(arg, arg2 = const_Eh2) {
  const list = [];
  let count = 0;
  for (; count < arg.length;) {
    let value = Math.min(count + arg2, arg.length);
    if (value < arg.length && value - 1 > count) {
      const value2 = arg.charCodeAt(value - 1);
      if (value2 >= 55296 && value2 <= 56319) {
        value -= 1;
      }
    }
    list.push(arg.slice(count, value));
    count = value;
  }
  return list;
}

export function fn_An(arg) {
  const value = arg;
  return value?.data?.error?.hint === 'terminal_not_found' || value?.status === 404;
}

export function fn_In(arg) {
  const value = arg;
  return value?.data?.error?.hint ?? value?.data?.error?.code ?? null;
}

function fn_Nh(arg) {
  return `${arg.protocol === 'https:' ? 'wss' : 'ws'}://${arg.host}${apiV1WorkbenchTerminalSocketPath}`;
}

const const_Or2 = 1;

export class Class_Hh2 {
  state = 'idle';
  exitCode = null;
  ws = null;
  attempt = 0;
  timer = null;
  disposed = false;
  size = null;
  exited = false;
  backoff;
  socket;
  loc;
  setTimer;
  clearTimer;
  opts;
  constructor(opts) {
    this.opts = opts;
    this.backoff = opts.backoffMs ?? [300, 800, 1500, 3000, 5000, 8000];
    this.socket = opts.socket ?? ((arg, arg2) => new WebSocket(arg, arg2));
    this.loc = opts.location ?? globalThis.location;
    this.setTimer = opts.setTimer ?? ((arg, arg2) => setTimeout(arg, arg2));
    this.clearTimer = opts.clearTimer ?? (arg => clearTimeout(arg));
  }
  connect() {
    this.disposed || this.state === 'closed' || (this.attempt = 0, this.open(false));
  }
  input(arg) {
    if (!(!arg || this.state !== 'open' || !this.ws || this.ws.readyState !== const_Or2)) for (const data of fn_Ih(arg)) {
      this.ws.send(JSON.stringify({
        type: 'input',
        data
      }));
    }
  }
  resize(cols, rows) {
    if (fn_Pn(cols, rows)) {
      this.size && this.size.cols === cols && this.size.rows === rows || (this.size = {
        cols,
        rows
      }, this.state === 'open' && this.ws?.readyState === const_Or2 && this.ws.send(JSON.stringify({
        type: 'resize',
        cols,
        rows
      })));
    }
  }
  dispose() {
    this.disposed = true;
    if (this.timer !== null) {
      this.clearTimer(this.timer);
    }
    this.timer = null;
    const ws = this.ws;
    if (this.ws = null, ws) {
      ws.onclose = null;
      ws.onmessage = null;
      ws.onerror = null;
      try {
        ws.close(const_Ar.normal);
      } catch {}
    }
  }
  setState(state, arg = {}) {
    this.state = state;
    this.opts.handlers.state?.(state, arg);
  }
  async open(arg) {
    if (this.disposed) return;
    this.setState(arg ? 'reconnecting' : 'connecting');
    let value;
    try {
      value = await this.opts.api.ticket(this.opts.terminalId);
    } catch (error) {
      if (this.disposed) return;
      if (fn_An(error)) {
        this.setState('closed', {
          reason: 'gone'
        });
        return;
      }
      this.retryLater(fn_In(error) ?? 'network');
      return;
    }
    if (this.disposed) return;
    let ws;
    try {
      ws = this.socket(fn_Nh(this.loc), fn_Ah(value.ticket));
    } catch {
      this.retryLater('socket');
      return;
    }
    this.ws = ws;
    let value2 = null;
    ws.onmessage = arg2 => {
      const value3 = fn_Ph(String(arg2.data));
      if (value3) {
        value2 = this.onMessage(value3) ?? value2;
      }
    };
    ws.onerror = () => {};
    ws.onclose = arg2 => {
      if (this.ws === ws && (this.ws = null, !this.disposed)) {
        if (arg2.code === const_Ar.terminalClosed || value2) {
          this.setState('closed', {
            reason: value2 ?? 'closed'
          });
          return;
        }
        if (this.exited) {
          this.setState('exited');
          return;
        }
        this.retryLater('disconnected');
      }
    };
  }
  onMessage(arg) {
    switch (arg.type) {
      case 'ready':
        return this.attempt = 0, this.exited = arg.terminal.state === 'exited', this.exitCode = arg.terminal.exitCode, this.opts.handlers.ready?.(arg.terminal, arg.replay, arg.replayTruncated), this.exited ? this.setState('exited') : (this.setState('open'), this.size && (this.size.cols !== arg.terminal.cols || this.size.rows !== arg.terminal.rows) && this.ws?.send(JSON.stringify({
          type: 'resize',
          cols: this.size.cols,
          rows: this.size.rows
        }))), null;
      case 'output':
        return this.opts.handlers.output?.(arg.data), null;
      case 'exit':
        return this.exited = true, this.exitCode = arg.exitCode, this.opts.handlers.exit?.(arg.exitCode), this.setState('exited'), null;
      case 'closed':
        return arg.reason;
      case 'error':
        return null;
    }
  }
  retryLater(error) {
    if (this.disposed) return;
    if (this.attempt >= this.backoff.length) {
      this.setState('failed', {
        error
      });
      return;
    }
    const value = this.backoff[this.attempt++];
    this.setState('reconnecting', {
      error
    });
    this.timer = this.setTimer(() => {
      this.timer = null;
      this.open(true);
    }, value);
  }
}
