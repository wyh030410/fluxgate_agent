// Fluxgate workbench extension, service worker (Manifest V3). W6-CHROME, SPEC CHROME-01..04.
//
// Security floor:
// - Talks only to the local workbench bridge on 127.0.0.1 (CSP connect-src), after mutual
//   HMAC authentication with a per-install key derived at pairing time (lib/protocol.js).
// - No page is touched until the user hands a tab over in the popup. Commands for any other tab
//   are refused here, whatever the workbench asks.
// - Handed-over tabs show a badge and an in-page indicator with a revoke button; the user can
//   revoke from the popup, the page or the workbench. Closing the tab ends the grant.
// - No cookies / passwords / history / management permissions; password, card and one-time-code
//   fields are never read or filled; purchase / sign-up / captcha steps are left to the user.
// - Every command id runs at most once (results remembered in storage.session); nothing is
//   replayed after a reconnect.
// - Security fix round:
//   S-42  after the handshake every message both ways is a sealed frame (AES-256-GCM with the
//         per-connection session key and strictly increasing sequence numbers); a frame that does
//         not open ends the connection, so a process relaying the socket can neither read nor
//         inject. The bridge id remembered at pairing must match the hello.
//   S-41  the pairing is forgotten only on `unpair` inside the authenticated session or on a
//         `denied / not_paired` signed with this key's revocation proof; an unsigned refusal from
//         whatever answers on a port is recorded and the next port is tried.
//   S-14  a grant is bound to the site the tab was on at hand-over (plus targets of navigations
//         the workbench sends after the user approved them); anywhere else the tab is suspended
//         until the user hands it over again. Loopback / private targets are refused except the
//         workbench's own dev server ports (policy sent with each navigate).
import {
  BRIDGE_PATH, BRIDGE_PORTS, MAC_LABELS, PROTOCOL_VERSION, derivePairedKey, deriveSessionKey, hmac, importSessionKey, isB64urlToken,
  macEquals, openFrame, parsePairingCode, randomToken, revocationKey, sealFrame,
} from './lib/protocol.js'
import { checkNavigationUrl, grantScopeOf, isOperablePageUrl, SENSITIVE_PATTERNS } from './lib/policy.js'
import { fluxgatePageAction } from './lib/page.js'

const EXT_VERSION = chrome.runtime.getManifest().version
const HOST_TAG = 'fluxgate-workbench-indicator'
const PING_MS = 20_000
const CONNECT_TIMEOUT_MS = 6_000
const CMD_CACHE = 200
const MAX_SCOPES = 20
const BADGE_COLOR = '#17171a'

// Keep credentials and grants away from content scripts (trusted contexts only).
try { chrome.storage.local.setAccessLevel?.({ accessLevel: 'TRUSTED_CONTEXTS' }) } catch { /* older browsers */ }
try { chrome.storage.session.setAccessLevel?.({ accessLevel: 'TRUSTED_CONTEXTS' }) } catch { /* older browsers */ }

// ------------------------------------------------------------------ state

/** @type {WebSocket | null} */
let socket = null
let connState = 'idle' // idle | connecting | connected
let lastError = null // code of the last failure (not_paired, bad_credentials, unreachable, ...)
let label = null
let pingTimer = null
let connecting = null
/** Live session (S-42): { key: CryptoKey, sendSeq, recvSeq, out: Promise, port } */
let session = null
const inflight = new Map() // commandId -> Promise
const tabQueues = new Map() // tabId -> Promise (one action at a time per tab)
let storeChain = Promise.resolve()

async function getPairing() {
  return (await chrome.storage.local.get('pairing')).pairing ?? null
}
async function setPairing(p) {
  if (p) await chrome.storage.local.set({ pairing: p })
  else await chrome.storage.local.remove('pairing')
}
async function getGrants() {
  return (await chrome.storage.session.get('grants')).grants ?? {}
}
async function getEnded() {
  return (await chrome.storage.session.get('ended')).ended ?? {}
}
/** Serialized read-modify-write on storage.session keys. */
function updateSession(key, fn) {
  storeChain = storeChain.then(async () => {
    const cur = (await chrome.storage.session.get(key))[key] ?? {}
    const next = await fn(cur)
    await chrome.storage.session.set({ [key]: next })
    return next
  }).catch(() => ({}))
  return storeChain
}

function browserInfo() {
  const brands = navigator.userAgentData?.brands ?? []
  const edge = brands.find(b => /Edge/i.test(b.brand)) || (/Edg\//.test(navigator.userAgent) ? { version: (/Edg\/(\d+)/.exec(navigator.userAgent) || [])[1] } : null)
  if (edge) return { brand: 'edge', version: String(edge.version ?? '') }
  const chrome_ = brands.find(b => /Google Chrome/i.test(b.brand))
  if (chrome_) return { brand: 'chrome', version: String(chrome_.version) }
  const chromium = brands.find(b => /Chromium/i.test(b.brand)) || { version: (/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] }
  // Headless / unbranded builds: treat as chrome when the UA says Chrome and not Edge.
  return { brand: /HeadlessChrome|Chrome\//.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent) ? 'chrome' : 'chromium', version: String(chromium?.version ?? '') }
}

/** Sends one live message as a sealed frame; frames leave in sequence order. */
function send(msg) {
  const ws = socket
  const s = session
  if (!ws || !s || ws.readyState !== WebSocket.OPEN || connState !== 'connected') return false
  const seq = ++s.sendSeq
  const text = JSON.stringify(msg)
  s.out = s.out.then(async () => {
    const ct = await sealFrame(s.key, 'e2b', seq, text)
    if (socket === ws && session === s && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: 'sealed', seq, ct }))
  }).catch(() => {})
  return true
}

/** Opens one sealed frame from the bridge; anything else ends the connection (S-42). */
async function onSealedFrame(ws, s, msg) {
  if (socket !== ws || session !== s) return
  const seq = s.recvSeq + 1
  const text = msg && msg.t === 'sealed' && msg.seq === seq ? await openFrame(s.key, 'b2e', seq, msg.ct) : null
  if (socket !== ws || session !== s) return
  if (text === null) {
    lastError = 'bad_bridge'
    disconnect('unauthenticated frame')
    void refreshIndicators('disconnected')
    broadcast()
    return
  }
  s.recvSeq = seq
  let inner
  try { inner = JSON.parse(text) } catch { return }
  if (inner && typeof inner === 'object') onBridgeMessage(inner)
}

function broadcast() {
  chrome.runtime.sendMessage({ type: 'status.changed' }).catch(() => {})
}

async function status() {
  const pairing = await getPairing()
  return { paired: Boolean(pairing), state: connState, label: label ?? pairing?.label ?? null, lastError, extVersion: EXT_VERSION }
}

// ------------------------------------------------------------------ connection

/** Connects with stored credentials, or pairs with a code from the workbench. */
function connect(opts = {}) {
  if (connecting && !opts.pairCode) return connecting
  connecting = (async () => {
    try {
      if (opts.pairCode) {
        const code = parsePairingCode(opts.pairCode)
        if (!code) { lastError = 'bad_code'; return false }
        disconnect('re-pairing')
        return await openSocket(code.port, { mode: 'pair', code })
      }
      if (connState === 'connected') return true
      const pairing = await getPairing()
      if (!pairing) return false
      const ports = [...new Set([pairing.port, ...BRIDGE_PORTS].filter(Boolean))]
      let unverified = false
      for (const port of ports) {
        const ok = await openSocket(port, { mode: 'auth', pairing })
        if (ok) return true
        // Only a verified removal ends the scan (S-41): an unsigned refusal may come from a
        // process squatting this port, and the real bridge may be on the next one.
        if (lastError === 'not_paired') return false
        if (lastError === 'unverified_denied') unverified = true
      }
      if (unverified) lastError = 'unverified_denied'
      return false
    } finally {
      connecting = null
      broadcast()
    }
  })()
  return connecting
}

function openSocket(port, opts) {
  return new Promise((resolve) => {
    let ws
    try {
      ws = new WebSocket(`ws://127.0.0.1:${port}${BRIDGE_PATH}`)
    } catch {
      lastError = 'unreachable'
      resolve(false)
      return
    }
    connState = 'connecting'
    let phase = 'hello'
    let nonce = null
    const cnonce = randomToken(32)
    let settled = false
    const done = (ok, err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (!ok) {
        if (err) lastError = err
        try { ws.close() } catch { /* ignore */ }
        if (socket === ws) socket = null
        if (connState !== 'connected') connState = 'idle'
      }
      resolve(ok)
    }
    const timer = setTimeout(() => done(false, 'unreachable'), CONNECT_TIMEOUT_MS)
    let live = null // the session of this socket once authenticated
    // Messages, errors and the close are handled strictly in order: the handshake and frame
    // opening are async, and the bridge closes right after a `denied`, which must be judged
    // (signed or not) before the close settles the attempt.
    let chain = Promise.resolve()
    const inOrder = (fn) => { chain = chain.then(fn).catch(() => {}) }
    ws.onerror = () => inOrder(() => done(false, 'unreachable'))
    ws.onclose = () => inOrder(() => {
      if (!settled) { done(false, phase === 'hello' ? 'unreachable' : lastError ?? 'closed'); return }
      if (socket === ws) onDisconnected()
    })
    ws.onmessage = (ev) => inOrder(() => onMessage(ev))
    const onMessage = async (ev) => {
      let msg
      try { msg = JSON.parse(String(ev.data)) } catch { msg = null }
      if (phase === 'live') { await onSealedFrame(ws, live, msg); return }
      if (!msg || typeof msg !== 'object') return
      try {
        if (phase === 'hello') {
          if (msg.t !== 'hello' || msg.v !== PROTOCOL_VERSION || !isB64urlToken(msg.nonce, 32, 64)) { done(false, 'bad_bridge'); return }
          // The workbench this browser paired with always says the same bridge id.
          if (opts.mode === 'auth' && opts.pairing.bridgeId && msg.bridgeId !== opts.pairing.bridgeId) { done(false, 'bad_bridge'); return }
          nonce = msg.nonce
          phase = 'auth'
          const info = browserInfo()
          if (opts.mode === 'pair') {
            ws.send(JSON.stringify({
              t: 'pair', v: 1, offerId: opts.code.offerId, cnonce, browser: info, extVersion: EXT_VERSION,
              mac: await hmac(opts.code.secret, MAC_LABELS.pair, nonce, cnonce, opts.code.offerId),
            }))
          } else {
            ws.send(JSON.stringify({
              t: 'auth', v: 1, clientId: opts.pairing.clientId, cnonce, browser: info, extVersion: EXT_VERSION,
              mac: await hmac(opts.pairing.key, MAC_LABELS.auth, nonce, cnonce, opts.pairing.clientId),
            }))
          }
          return
        }
        if (phase === 'auth') {
          if (msg.t === 'denied') {
            const code = String(msg.code || 'denied')
            if (code === 'not_paired' && opts.mode === 'auth' && typeof msg.mac === 'string') {
              const proof = await revocationKey(opts.pairing.key)
              if (macEquals(msg.mac, await hmac(proof, MAC_LABELS.denied, nonce, cnonce, opts.pairing.clientId))) {
                // The workbench proved it removed this browser: forget the key and every grant.
                await forgetPairing('unpaired')
                done(false, 'not_paired')
                return
              }
            }
            // Unsigned refusal (S-41): keep the pairing and the grants, record it, try the next port.
            done(false, opts.mode === 'auth' && (code === 'not_paired' || code === 'bad_credentials') ? 'unverified_denied' : code)
            return
          }
          let key
          let clientId
          if (opts.mode === 'pair' && msg.t === 'paired' && typeof msg.clientId === 'string') {
            key = await derivePairedKey(opts.code.secret, nonce, cnonce, msg.clientId)
            clientId = msg.clientId
            if (!macEquals(msg.mac, await hmac(key, MAC_LABELS.welcome, nonce, cnonce, clientId))) { done(false, 'bad_bridge'); return }
            await setPairing({ clientId, key, port, label: String(msg.label || ''), bridgeId: String(msg.bridgeId || ''), pairedAt: Date.now() })
          } else if (opts.mode === 'auth' && msg.t === 'welcome' && msg.clientId === opts.pairing.clientId) {
            key = opts.pairing.key
            clientId = opts.pairing.clientId
            if (!macEquals(msg.mac, await hmac(key, MAC_LABELS.welcome, nonce, cnonce, clientId))) { done(false, 'bad_bridge'); return }
            if (port !== opts.pairing.port) await setPairing({ ...opts.pairing, port })
          } else {
            done(false, 'bad_bridge')
            return
          }
          live = { key: await importSessionKey(await deriveSessionKey(key, nonce, cnonce, clientId)), sendSeq: 0, recvSeq: 0, out: Promise.resolve(), port }
          phase = 'live'
          socket = ws
          session = live
          connState = 'connected'
          lastError = null
          label = String(msg.label || '') || null
          done(true)
          void onConnected()
        }
      } catch {
        done(false, 'bad_bridge')
      }
    }
  })
}

function disconnect(why) {
  const ws = socket
  socket = null
  session = null
  connState = 'idle'
  if (pingTimer) clearInterval(pingTimer)
  pingTimer = null
  try { ws?.close(1000, String(why).slice(0, 60)) } catch { /* ignore */ }
}

async function onConnected() {
  if (pingTimer) clearInterval(pingTimer)
  // Messages keep the service worker alive while connected (Chrome 116+).
  pingTimer = setInterval(() => send({ t: 'ping', ts: Date.now() }), PING_MS)
  await sendState()
  await refreshIndicators('idle')
  broadcast()
}

function onDisconnected() {
  socket = null
  session = null
  connState = 'idle'
  if (pingTimer) clearInterval(pingTimer)
  pingTimer = null
  void refreshIndicators('disconnected')
  broadcast()
}

async function sendState() {
  const grants = await getGrants()
  const tabs = []
  for (const g of Object.values(grants)) {
    const tab = await chrome.tabs.get(g.tabId).catch(() => null)
    if (tab) tabs.push(wireTab(tab, g))
  }
  send({ t: 'state', tabs })
}

function wireTab(tab, grant) {
  return { tabId: tab.id, windowId: tab.windowId, title: String(tab.title ?? '').slice(0, 300), url: String(tab.url ?? '').slice(0, 2048), grantedAt: grant.grantedAt, scopes: grant.scopes ?? [] }
}

/** True while the tab is on a site its grant covers (S-14). */
function withinGrant(grant, url) {
  const scope = grantScopeOf(String(url ?? ''))
  return Boolean(scope && (grant.scopes ?? []).includes(scope))
}

async function forgetPairing(reason) {
  const grants = await getGrants()
  for (const id of Object.keys(grants)) await endGrant(Number(id), reason, { notify: false })
  await setPairing(null)
  label = null
}

// ------------------------------------------------------------------ grants

async function grantTab(tabId) {
  const pairing = await getPairing()
  if (!pairing) return { ok: false, code: 'not_paired' }
  const tab = await chrome.tabs.get(tabId).catch(() => null)
  if (!tab) return { ok: false, code: 'tab_closed' }
  if (!isOperablePageUrl(tab.url ?? '')) return { ok: false, code: 'page_restricted' }
  const scope = grantScopeOf(tab.url ?? '')
  if (!scope) return { ok: false, code: 'page_restricted' }
  // A (re-)grant covers the site the tab is on right now, nothing else (S-14).
  const grant = { tabId, windowId: tab.windowId, grantedAt: Date.now(), scopes: [scope] }
  await updateSession('grants', g => ({ ...g, [tabId]: grant }))
  await updateSession('ended', e => { const n = { ...e }; delete n[tabId]; return n })
  await chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLOR }).catch(() => {})
  await chrome.action.setBadgeText({ tabId, text: 'ON' }).catch(() => {})
  await chrome.action.setTitle({ tabId, title: chrome.i18n.getMessage('actionTitleGranted') }).catch(() => {})
  await showIndicator(tabId, connState === 'connected' ? 'idle' : 'disconnected')
  send({ t: 'event', kind: 'tab.granted', tab: wireTab(tab, grant) })
  broadcast()
  return { ok: true }
}

/** reason: user | workbench | tab_closed | unpaired */
async function endGrant(tabId, reason, opts = { notify: true }) {
  const grants = await getGrants()
  if (!grants[tabId]) return false
  await updateSession('grants', g => { const n = { ...g }; delete n[tabId]; return n })
  await updateSession('ended', e => {
    const n = { ...e, [tabId]: reason === 'tab_closed' ? 'tab_closed' : reason === 'unpaired' ? 'browser_unpaired' : 'tab_revoked' }
    const keys = Object.keys(n)
    for (const k of keys.slice(0, Math.max(0, keys.length - 200))) delete n[k]
    return n
  })
  if (reason !== 'tab_closed') {
    await chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {})
    await chrome.action.setTitle({ tabId, title: chrome.i18n.getMessage('actionTitle') }).catch(() => {})
    await chrome.tabs.sendMessage(tabId, { type: 'fluxgate-indicator', state: 'removed' }).catch(() => {})
  }
  if (opts.notify !== false) send({ t: 'event', kind: 'tab.revoked', tabId, reason })
  broadcast()
  return true
}

async function showIndicator(tabId, state, text) {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['indicator.js'] })
  } catch {
    return
  }
  await chrome.tabs.sendMessage(tabId, { type: 'fluxgate-indicator', state, text }).catch(() => {})
}

async function refreshIndicators(state) {
  const grants = await getGrants()
  for (const g of Object.values(grants)) await chrome.tabs.sendMessage(g.tabId, { type: 'fluxgate-indicator', state }).catch(() => {})
}

// ------------------------------------------------------------------ commands

async function getCommandRecord(id) {
  return ((await chrome.storage.session.get('cmds')).cmds ?? {})[id] ?? null
}

function putCommandRecord(id, rec) {
  return updateSession('cmds', (cmds) => {
    const n = { ...cmds, [id]: { ...rec, at: Date.now() } }
    const keys = Object.keys(n)
    if (keys.length > CMD_CACHE) {
      keys.sort((a, b) => n[a].at - n[b].at)
      for (const k of keys.slice(0, keys.length - CMD_CACHE)) delete n[k]
    }
    return n
  })
}

async function onCommand(msg) {
  const commandId = msg.commandId
  if (typeof commandId !== 'string' || !/^[0-9a-zA-Z_-]{8,64}$/.test(commandId)) return
  // At most once: a repeated id never runs the action again.
  if (inflight.has(commandId)) {
    const result = await inflight.get(commandId)
    send({ t: 'result', commandId, ...result, duplicate: true })
    return
  }
  const known = await getCommandRecord(commandId)
  if (known) {
    const result = known.state === 'done' ? known.result : { ok: false, code: 'interrupted', message: 'the extension restarted while this command ran; it was not run again' }
    send({ t: 'result', commandId, ...result, duplicate: true })
    return
  }
  const run = (async () => {
    await putCommandRecord(commandId, { state: 'running' })
    send({ t: 'ack', commandId })
    let result
    try {
      result = await runCommand(msg)
    } catch (err) {
      result = { ok: false, code: 'internal', message: String(err?.message ?? err).slice(0, 300) }
    }
    await putCommandRecord(commandId, { state: 'done', result })
    return result
  })()
  inflight.set(commandId, run)
  try {
    const result = await run
    send({ t: 'result', commandId, ...result })
  } finally {
    inflight.delete(commandId)
  }
}

function queueForTab(tabId, fn) {
  const prev = tabQueues.get(tabId) ?? Promise.resolve()
  const next = prev.catch(() => {}).then(fn)
  tabQueues.set(tabId, next)
  next.finally(() => { if (tabQueues.get(tabId) === next) tabQueues.delete(tabId) })
  return next
}

const ACTION_TEXT = { read_page: 'actionRead', navigate: 'actionNavigate', click: 'actionClick', fill: 'actionFill' }

async function runCommand(msg) {
  const { action } = msg
  const args = msg.args && typeof msg.args === 'object' ? msg.args : {}
  if (action === 'list_tabs') {
    const grants = await getGrants()
    const tabs = []
    for (const g of Object.values(grants)) {
      const tab = await chrome.tabs.get(g.tabId).catch(() => null)
      if (tab) tabs.push(wireTab(tab, g))
    }
    return { ok: true, data: { tabs } }
  }
  if (!['read_page', 'navigate', 'click', 'fill'].includes(action)) return { ok: false, code: 'invalid_args', message: 'unknown action' }
  const tabId = Number(msg.tabId)
  if (!Number.isInteger(tabId)) return { ok: false, code: 'invalid_args', message: 'tabId required' }
  return queueForTab(tabId, async () => {
    const grants = await getGrants()
    if (!grants[tabId]) {
      const ended = (await getEnded())[tabId]
      return { ok: false, code: ended ?? 'tab_not_granted', message: ended ? `tab ${ended.replace('tab_', '').replace('browser_', '')}` : 'this tab was not handed over to the workbench' }
    }
    const tab = await chrome.tabs.get(tabId).catch(() => null)
    if (!tab) return { ok: false, code: 'tab_closed', message: 'this tab was closed' }
    if (!isOperablePageUrl(tab.url ?? '')) return { ok: false, code: 'page_restricted', message: 'browser-internal, store and extension pages cannot be operated' }
    if (!withinGrant(grants[tabId], tab.url)) return { ok: false, code: 'origin_changed', message: 'this tab left the site it was handed over for; the user must hand it over again in the Fluxgate extension' }
    await chrome.tabs.sendMessage(tabId, { type: 'fluxgate-indicator', state: 'working', text: chrome.i18n.getMessage(ACTION_TEXT[action]) }).catch(() => {})
    let result
    try {
      result = action === 'navigate' ? await doNavigate(tabId, args, msg.policy) : await doPage(tabId, action, args)
    } finally {
      const takeover = result && !result.ok && (result.code === 'sensitive_action' || result.code === 'sensitive_field')
      await showIndicator(tabId, connState === 'connected' ? (takeover ? 'takeover' : 'idle') : 'disconnected', takeover ? chrome.i18n.getMessage(result.code === 'sensitive_field' ? 'takeoverField' : 'takeoverAction') : undefined)
    }
    return result
  })
}

async function doPage(tabId, action, args) {
  const op = action === 'read_page' ? 'read' : action
  const opts = { patterns: SENSITIVE_PATTERNS, hostTag: HOST_TAG }
  if (op === 'read') opts.maxChars = args.maxChars
  if (typeof args.ref === 'string') opts.ref = args.ref
  else if (typeof args.selector === 'string') opts.selector = args.selector
  if (op === 'fill') opts.value = typeof args.value === 'string' ? args.value : ''
  let injected
  try {
    injected = await chrome.scripting.executeScript({ target: { tabId }, func: fluxgatePageAction, args: [op, opts] })
  } catch (err) {
    return scriptingFailure(err)
  }
  const out = injected?.[0]?.result
  if (!out || typeof out !== 'object') return { ok: false, code: 'internal', message: 'no result from the page' }
  if (out.ok && op === 'click') {
    // A click may start a navigation: wait briefly so the next read sees the new page.
    await sleep(350)
    const tab = await chrome.tabs.get(tabId).catch(() => null)
    if (tab?.status === 'loading') await waitForComplete(tabId, 15_000)
    const after = await chrome.tabs.get(tabId).catch(() => null)
    if (after) out.data = { ...out.data, url: after.url, title: after.title }
  }
  return out
}

/** Navigation policy from the bridge (dev server ports) plus the bridge's own port, sanitized. */
function navigationPolicy(raw) {
  const ints = v => (Array.isArray(v) ? v : []).map(Number).filter(n => Number.isInteger(n) && n > 0 && n <= 65535).slice(0, 64)
  const hostOwnedPorts = [...new Set([...ints(raw?.hostOwnedPorts), ...(session?.port ? [session.port] : [])])]
  return { devPorts: ints(raw?.devPorts).filter(p => !hostOwnedPorts.includes(p)), hostOwnedPorts }
}

async function doNavigate(tabId, args, policy) {
  if (typeof args.url === 'string') {
    const v = checkNavigationUrl(args.url, navigationPolicy(policy))
    if (!v.ok) return { ok: false, code: 'url_blocked', message: `URL refused (${v.reason})` }
    // The workbench sends a target only after the user approved it: the grant covers it too.
    const scope = grantScopeOf(v.url)
    await updateSession('grants', (g) => {
      const cur = g[tabId]
      if (!cur || !scope) return g
      return { ...g, [tabId]: { ...cur, scopes: [...new Set([...(cur.scopes ?? []), scope])].slice(-MAX_SCOPES) } }
    })
    const waiting = waitForComplete(tabId, 30_000, true)
    await chrome.tabs.update(tabId, { url: v.url })
    await waiting
  } else if (args.direction === 'back' || args.direction === 'forward' || args.direction === 'reload') {
    const waiting = waitForComplete(tabId, 30_000, true)
    try {
      if (args.direction === 'back') await chrome.tabs.goBack(tabId)
      else if (args.direction === 'forward') await chrome.tabs.goForward(tabId)
      else await chrome.tabs.reload(tabId)
    } catch (err) {
      return { ok: false, code: 'invalid_args', message: String(err?.message ?? err).slice(0, 200) }
    }
    await waiting
  } else {
    return { ok: false, code: 'invalid_args', message: 'url or direction required' }
  }
  const tab = await chrome.tabs.get(tabId).catch(() => null)
  if (!tab) return { ok: false, code: 'tab_closed', message: 'the tab was closed while loading' }
  return { ok: true, data: { url: tab.url, title: tab.title, status: tab.status } }
}

function scriptingFailure(err) {
  const text = String(err?.message ?? err)
  if (/No tab with id/i.test(text)) return { ok: false, code: 'tab_closed', message: 'this tab was closed' }
  if (/Cannot access|cannot be scripted|chrome:\/\/|edge:\/\/|extensions gallery|Missing host permission/i.test(text)) return { ok: false, code: 'page_restricted', message: 'this page cannot be operated by extensions' }
  if (/Frame with ID 0 was removed|frame was removed|document was unloaded/i.test(text)) return { ok: false, code: 'stale_ref', message: 'the page navigated during the action; call read_page again' }
  return { ok: false, code: 'internal', message: text.slice(0, 200) }
}

/** Resolves when the tab finishes loading (or after timeoutMs). With expectLoad, waits for a load to start first. */
function waitForComplete(tabId, timeoutMs, expectLoad = false) {
  return new Promise((resolve) => {
    let sawLoading = !expectLoad
    const finish = () => {
      clearTimeout(timer)
      chrome.tabs.onUpdated.removeListener(onUpdated)
      chrome.tabs.onRemoved.removeListener(onRemoved)
      resolve()
    }
    const onUpdated = (id, info) => {
      if (id !== tabId) return
      if (info.status === 'loading') sawLoading = true
      if (info.status === 'complete' && sawLoading) finish()
    }
    const onRemoved = (id) => { if (id === tabId) finish() }
    const timer = setTimeout(finish, timeoutMs)
    chrome.tabs.onUpdated.addListener(onUpdated)
    chrome.tabs.onRemoved.addListener(onRemoved)
    if (!expectLoad) chrome.tabs.get(tabId).then(t => { if (t.status === 'complete') finish() }).catch(finish)
  })
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}

// ------------------------------------------------------------------ messages from the bridge

function onBridgeMessage(msg) {
  switch (msg.t) {
    case 'cmd':
      void onCommand(msg)
      return
    case 'revoke':
      void endGrant(Number(msg.tabId), 'workbench')
      return
    case 'unpair':
      void (async () => {
        await forgetPairing('unpaired')
        disconnect('unpaired by the workbench')
        lastError = 'not_paired'
        broadcast()
      })()
      return
    default:
      return
  }
}

// ------------------------------------------------------------------ popup / indicator messages

function fromOurPage(sender) {
  try {
    return sender.id === chrome.runtime.id && new URL(sender.url).origin === `chrome-extension://${chrome.runtime.id}`
  } catch {
    return false
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false
  if (msg.type === 'indicator.revoke') {
    // From our indicator in a granted page: it can only give the tab back, never grant.
    if (sender.id !== chrome.runtime.id || !sender.tab || fromOurPage(sender)) return false
    void endGrant(sender.tab.id, 'user').then(() => sendResponse({ ok: true }))
    return true
  }
  if (!fromOurPage(sender)) return false
  const reply = (p) => { Promise.resolve(p).then(sendResponse, (err) => sendResponse({ ok: false, code: 'internal', message: String(err?.message ?? err) })); return true }
  switch (msg.type) {
    case 'popup.status':
      return reply((async () => ({ ok: true, status: await status(), grants: await getGrants() }))())
    case 'popup.pair':
      return reply((async () => {
        const ok = await connect({ pairCode: String(msg.code ?? '') })
        return { ok, status: await status() }
      })())
    case 'popup.reconnect':
      return reply((async () => ({ ok: await connect(), status: await status() }))())
    case 'popup.grant':
      return reply(grantTab(Number(msg.tabId)))
    case 'popup.revoke':
      return reply((async () => ({ ok: await endGrant(Number(msg.tabId), 'user') }))())
    case 'popup.unpair':
      return reply((async () => {
        const s = session
        send({ t: 'unpair' })
        await s?.out // the sealed frame leaves before the socket closes
        await forgetPairing('unpaired')
        disconnect('unpaired by the user')
        lastError = null
        broadcast()
        return { ok: true }
      })())
    default:
      return false
  }
})

// ------------------------------------------------------------------ tab lifecycle

chrome.tabs.onRemoved.addListener((tabId) => {
  void endGrant(tabId, 'tab_closed')
})

chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  void (async () => {
    const grants = await getGrants()
    const grant = grants[tabId]
    if (!grant) return
    if (info.status === 'complete') {
      await chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLOR }).catch(() => {})
      await chrome.action.setBadgeText({ tabId, text: 'ON' }).catch(() => {})
      if (isOperablePageUrl(tab.url ?? '')) await showIndicator(tabId, connState === 'connected' ? 'idle' : 'disconnected')
    }
    if (info.status === 'complete' || info.title !== undefined || info.url !== undefined) send({ t: 'event', kind: 'tab.updated', tab: wireTab(tab, grant) })
  })()
})

// ------------------------------------------------------------------ start-up and reconnect

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'fluxgate-reconnect' && connState !== 'connected') void connect()
})
chrome.runtime.onStartup.addListener(() => { void connect() })
chrome.runtime.onInstalled.addListener(() => { void connect() })
chrome.alarms.create('fluxgate-reconnect', { periodInMinutes: 0.5 })
void connect()
