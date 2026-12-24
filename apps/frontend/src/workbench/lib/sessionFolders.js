

export function createWorkbenchToolsApi(arg, arg2 = '/workbench') {
  const fn = arg3 => `sessionId=${encodeURIComponent(arg3)}`;
  return {
    state: arg3 => arg.get(`${arg2}/preview-servers?${fn(arg3)}`),
    logs: (arg3, arg4, arg5 = 200) => arg.get(`${arg2}/preview-servers/logs?${fn(arg3)}&name=${encodeURIComponent(arg4)}&tail=${arg5}`),
    start: (sessionId, name) => arg.post(`${arg2}/preview-servers/start`, {
      sessionId,
      name
    }),
    stop: (sessionId, name) => arg.post(`${arg2}/preview-servers/stop`, {
      sessionId,
      name
    }),
    stopAll: sessionId => arg.post(`${arg2}/preview-servers/stop-all`, {
      sessionId
    }),
    detect: (sessionId, write) => arg.post(`${arg2}/preview-servers/detect`, {
      sessionId,
      write
    }),
    setAutoVerify: (sessionId, enabled) => arg.post(`${arg2}/preview-servers/auto-verify`, {
      sessionId,
      enabled
    })
  };
}

export function fn_JS2(arg = typeof window < 'u' ? window : undefined) {
  const preview = arg?.studioDesktop?.workbench?.preview;
  return preview && typeof preview.pickElement == 'function' && typeof preview.validateElement == 'function' ? preview : null;
}

export function fn_Jo(seq) {
  return typeof seq == 'number' ? Number.isSafeInteger(seq) && seq > 0 ? {
    seq,
    hash: ''
  } : null : seq && Number.isSafeInteger(seq.seq) ? seq : null;
}
