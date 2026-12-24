

const const_Hp2 = [{
  name: 'config',
  description: null,
  source: 'builtin'
}, {
  name: 'permissions',
  description: null,
  source: 'builtin'
}, {
  name: 'clear',
  description: null,
  source: 'builtin'
}, {
  name: 'compact',
  description: null,
  source: 'builtin'
}, {
  name: 'resume',
  description: null,
  source: 'builtin'
}, {
  name: 'memory',
  description: null,
  source: 'builtin'
}, {
  name: 'context',
  description: null,
  source: 'builtin'
}, {
  name: 'review',
  description: null,
  source: 'builtin'
}, {
  name: 'help',
  description: null,
  source: 'builtin'
}];

const set = new Set(['login', 'logout', 'upgrade', 'install', 'uninstall', 'mcp']);

function fn_slashUnavailableInDesktop(arg) {
  return set.has(arg.toLowerCase()) ? 'slash.unavailableInDesktop' : null;
}

function fn_Qp(arg) {
  const value = arg.trim();
  if (!value.startsWith('/')) return null;
  const lowerCase = value.slice(1).split(/\s/)[0].toLowerCase();
  return fn_slashUnavailableInDesktop(lowerCase);
}

function fn_config(arg) {
  return arg.trim() === '/config';
}

function fn_Xp(arg, arg2, arg3) {
  const set21 = new Set(),
    list = [];
  function fn(name, source) {
    const lowerCase = name.toLowerCase();
    if (!set21.has(lowerCase)) {
      set21.add(lowerCase);
      list.push({
        name,
        description: null,
        source
      });
    }
  }
  for (const item of const_Hp2) {
    fn(item.name, 'builtin');
  }
  for (const item of arg) {
    if (item && typeof item == 'string') {
      fn(item, 'builtin');
    }
  }
  for (const item of arg2) {
    if (item && typeof item == 'string') {
      fn(item, 'skill');
    }
  }
  for (const item of arg3) {
    if (item && typeof item == 'string') {
      fn(item, 'agent');
    }
  }
  return list;
}

const const_Jl = [{
  name: 'code-review',
  description: null,
  source: 'local'
}, {
  name: 'deep-review',
  description: null,
  source: 'local'
}, {
  name: 'btw',
  description: null,
  source: 'local'
}, {
  name: 'output-style',
  description: null,
  source: 'local'
}, {
  name: 'rewind',
  description: null,
  source: 'local'
}, {
  name: 'export',
  description: null,
  source: 'local'
}];

// Other names of /rewind (the engine knows the ones of /clear by itself).
const rewindNames = /^\/(?:rewind|undo|checkpoint)$/i;

const fn_go = arg => arg.trim().replace(/^\/+/, '');

/** For the page of a new session: names the folder setup and the imports bring, without what needs a session. */
export function draftSlashCommands(names) {
  return buildSlashCommands(names?.commands ?? [], names?.skills ?? [], names?.agents ?? []).filter(item => item.name !== 'output-style');
}

export function buildSlashCommands(arg, arg2 = [], arg3 = []) {
  const value = fn_Xp(arg.filter(item => typeof item == 'string').map(fn_go).filter(Boolean), arg2.filter(item => typeof item == 'string').map(fn_go).filter(Boolean), arg3.filter(item => typeof item == 'string').map(fn_go).filter(Boolean)),
    set21 = new Set(const_Jl.map(item => item.name));
  // /loop needs the engine's own timer tools, which sessions here do not have.
  return [...const_Jl, ...value.filter(item => !set21.has(item.name.toLowerCase()) && item.name.toLowerCase() !== 'loop')];
}

export function fn_context(arg) {
  const value = arg.trim();
  if (!value.startsWith('/')) return {
    kind: 'message'
  };
  if (fn_config(value)) return {
    kind: 'config'
  };
  if (value === '/permissions') return {
    kind: 'permissions'
  };
  if (value === '/context') return {
    kind: 'context'
  };
  const value2 = /^\/btw(?:\s+([\s\S]*))?$/i.exec(value);
  if (value2) return {
    kind: 'btw',
    question: (value2[1] ?? '').trim()
  };
  const style = /^\/output-style(?:\s+([\s\S]*))?$/i.exec(value);
  if (style) return {
    kind: 'outputStyle',
    name: (style[1] ?? '').trim()
  };
  if (rewindNames.test(value)) return {
    kind: 'rewind'
  };
  const value3 = /^\/export(?:\s+([\s\S]*))?$/i.exec(value);
  if (value3) return {
    kind: 'export',
    fileName: (value3[1] ?? '').trim().replace(/^(["'])(.*)\1$/, '$2')
  };
  const messageKey = fn_Qp(value);
  return messageKey ? {
    kind: 'unavailable',
    messageKey
  } : {
    kind: 'message'
  };
}
