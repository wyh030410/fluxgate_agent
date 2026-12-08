// In-page indicator for a tab handed over to the Fluxgate workbench (W6-CHROME security floor:
// visible on the page, revocable at any time). Injected by the service worker into granted tabs
// only, isolated world, top frame. Classic script; safe to inject more than once per document.
(() => {
  const TAG = 'fluxgate-workbench-indicator'
  const G = '__fluxgateWorkbenchIndicator'
  if (globalThis[G]) {
    globalThis[G].ensure()
    return
  }
  const t = (key, subs) => chrome.i18n.getMessage(key, subs) || key
  let host = null
  let els = null
  let state = 'idle'
  let detail = ''
  let removed = false
  let reAdds = 0

  const CSS = `
    :host { all: initial; }
    .pill { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; display: flex; align-items: center; gap: 8px;
      max-width: min(440px, calc(100vw - 32px)); padding: 8px 8px 8px 12px; border-radius: 999px; background: #17171a; color: #f4f4f5;
      font: 500 13px/1.3 system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; box-shadow: 0 6px 24px rgba(0,0,0,.28);
      transition: background-color .2s ease, transform .2s ease; }
    .pill[data-state="takeover"] { background: #3a1d1d; }
    .dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: #3ccf7e; transition: background-color .2s ease; }
    .pill[data-state="working"] .dot { background: #f5b83d; animation: pulse 1s ease-in-out infinite; }
    .pill[data-state="takeover"] .dot { background: #ff6b5f; }
    .pill[data-state="disconnected"] .dot { background: #8b8b93; }
    .text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    button { all: unset; flex: none; cursor: pointer; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,.12); color: #fff;
      font: 600 12px/1.3 system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; transition: background-color .15s ease; }
    button:hover { background: rgba(255,255,255,.22); }
    button:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 1px; }
    @keyframes pulse { 50% { opacity: .35; } }
    @media (prefers-reduced-motion: reduce) { .pill, .dot { transition: none; } .pill[data-state="working"] .dot { animation: none; } }
  `

  function build() {
    host = document.createElement(TAG)
    const root = host.attachShadow({ mode: 'closed' })
    const style = document.createElement('style')
    style.textContent = CSS
    const pill = document.createElement('div')
    pill.className = 'pill'
    pill.setAttribute('role', 'status')
    pill.setAttribute('aria-live', 'polite')
    const dot = document.createElement('span')
    dot.className = 'dot'
    const text = document.createElement('span')
    text.className = 'text'
    const button = document.createElement('button')
    button.type = 'button'
    button.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      chrome.runtime.sendMessage({ type: 'indicator.revoke' }).catch(() => {})
    })
    pill.append(dot, text, button)
    root.append(style, pill)
    els = { pill, text, button }
  }

  function render() {
    if (!els) return
    els.pill.dataset.state = state
    const line = state === 'working' ? t('indicatorWorking', [detail || t('actionGeneric')])
      : state === 'takeover' ? t('indicatorTakeover', [detail || t('actionGeneric')])
        : state === 'disconnected' ? t('indicatorDisconnected')
          : t('indicatorIdle')
    els.text.textContent = line
    els.pill.title = line
    els.button.textContent = t('indicatorRevoke')
  }

  function ensure() {
    removed = false
    if (!host) build()
    if (!host.isConnected) (document.body || document.documentElement).appendChild(host)
    render()
  }

  function remove() {
    removed = true
    host?.remove()
  }

  // A page may delete our element; put it back (bounded, so a hostile page cannot spin us).
  new MutationObserver(() => {
    if (!removed && host && !host.isConnected && reAdds < 20) {
      reAdds++
      ;(document.body || document.documentElement).appendChild(host)
    }
  }).observe(document.documentElement, { childList: true, subtree: true })

  chrome.runtime.onMessage.addListener((msg, sender) => {
    // Only our own service worker talks to the indicator (no tab = not from a content script).
    if (sender.id !== chrome.runtime.id || sender.tab) return
    if (!msg || msg.type !== 'fluxgate-indicator') return
    if (msg.state === 'removed') { remove(); return }
    if (['idle', 'working', 'takeover', 'disconnected'].includes(msg.state)) state = msg.state
    detail = typeof msg.text === 'string' ? msg.text.slice(0, 200) : ''
    ensure()
  })

  globalThis[G] = { ensure }
  ensure()
})()
