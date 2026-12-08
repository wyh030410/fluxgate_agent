// Popup: pair with the workbench, hand tabs over, take them back. All state lives in the
// service worker; this page only asks it (runtime messages from our own extension origin).
import { grantScopeOf, isOperablePageUrl } from './lib/policy.js'

const $ = (id) => document.getElementById(id)
const t = (key, subs) => chrome.i18n.getMessage(key, subs) || key

for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n)
for (const el of document.querySelectorAll('[data-i18n-placeholder]')) el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder))
document.documentElement.lang = chrome.i18n.getUILanguage()

const ERROR_KEYS = {
  bad_code: 'errorBadCode',
  offer_invalid: 'errorOfferInvalid',
  bad_credentials: 'errorBadCredentials',
  not_paired: 'errorNotPaired',
  unreachable: 'errorUnreachable',
  bad_bridge: 'errorBadBridge',
  rate_limited: 'errorRateLimited',
  page_restricted: 'errorPageRestricted',
  tab_closed: 'errorTabClosed',
  unverified_denied: 'errorUnverifiedDenied',
}

function ask(type, extra = {}) {
  return chrome.runtime.sendMessage({ type, ...extra })
}

function showError(el, code) {
  if (!code) { el.hidden = true; el.textContent = ''; return }
  el.textContent = t(ERROR_KEYS[code] ?? 'errorGeneric')
  el.hidden = false
}

let unpairArmed = false

async function refresh() {
  const res = await ask('popup.status').catch(() => null)
  if (!res?.ok) return
  const { status, grants } = res
  const conn = $('conn')
  const state = !status.paired ? 'idle' : status.state === 'connected' ? 'connected' : status.state === 'connecting' ? 'connecting' : 'error'
  conn.dataset.state = state
  $('connText').textContent = !status.paired ? t('statusNotPaired')
    : status.state === 'connected' ? t('statusConnected', [status.label ?? ''])
      : status.state === 'connecting' ? t('statusConnecting') : t('statusDisconnected')
  $('pairView').hidden = status.paired
  $('mainView').hidden = !status.paired
  if (!status.paired) {
    showError($('pairError'), status.lastError === 'not_paired' ? 'not_paired' : null)
    return
  }
  $('reconnectBtn').hidden = status.state === 'connected'
  showError($('mainError'), status.state === 'connected' ? null : status.lastError)
  await renderTabs(grants ?? {})
}

async function renderTabs(grants) {
  const tabs = await chrome.tabs.query({ currentWindow: true })
  const ours = `chrome-extension://${chrome.runtime.id}/`
  const list = tabs
    .filter(tab => !String(tab.url ?? '').startsWith(ours) && isOperablePageUrl(tab.url ?? ''))
    .sort((a, b) => Number(b.active) - Number(a.active) || a.index - b.index)
  const ul = $('tabs')
  ul.replaceChildren()
  for (const tab of list) {
    const granted = Boolean(grants[tab.id])
    // The tab left the site it was handed over for: the workbench cannot use it until the user
    // hands it over again on the site it is on now (S-14).
    const scope = grantScopeOf(tab.url ?? '')
    const suspended = granted && !(scope && (grants[tab.id].scopes ?? []).includes(scope))
    const li = document.createElement('li')
    li.className = 'tab'
    li.dataset.tabId = String(tab.id)
    li.dataset.active = String(Boolean(tab.active))
    li.dataset.granted = String(granted)
    li.dataset.suspended = String(suspended)
    const meta = document.createElement('div')
    meta.className = 'meta'
    const title = document.createElement('span')
    title.className = 'title'
    title.textContent = tab.title || tab.url
    const url = document.createElement('span')
    url.className = 'url'
    try { url.textContent = new URL(tab.url).host } catch { url.textContent = tab.url }
    meta.append(title, url)
    const btn = document.createElement('button')
    btn.type = 'button'
    const action = suspended ? 'regrant' : granted ? 'revoke' : 'grant'
    btn.className = action === 'revoke' ? 'ghost' : 'primary'
    btn.dataset.action = action
    btn.textContent = t(action === 'regrant' ? 'regrantButton' : action === 'revoke' ? 'revokeButton' : 'grantButton')
    btn.addEventListener('click', async () => {
      btn.disabled = true
      const r = await ask(action === 'revoke' ? 'popup.revoke' : 'popup.grant', { tabId: tab.id }).catch(() => null)
      showError($('mainError'), r?.ok ? null : (r?.code ?? 'generic'))
      await refresh()
    })
    li.append(meta, btn)
    ul.append(li)
  }
  $('noTabs').hidden = list.length > 0
}

$('pairBtn').addEventListener('click', async () => {
  const code = $('pairCode').value.trim()
  const btn = $('pairBtn')
  btn.disabled = true
  $('connText').textContent = t('statusConnecting')
  $('conn').dataset.state = 'connecting'
  const r = await ask('popup.pair', { code }).catch(() => null)
  btn.disabled = false
  if (r?.ok) $('pairCode').value = ''
  showError($('pairError'), r?.ok ? null : (r?.status?.lastError ?? 'generic'))
  await refresh()
  if (!r?.ok) showError($('pairError'), r?.status?.lastError ?? 'generic')
})

$('pairCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('pairBtn').click() })

$('reconnectBtn').addEventListener('click', async () => {
  $('reconnectBtn').disabled = true
  await ask('popup.reconnect').catch(() => null)
  $('reconnectBtn').disabled = false
  await refresh()
})

$('unpairBtn').addEventListener('click', async () => {
  const btn = $('unpairBtn')
  if (!unpairArmed) {
    unpairArmed = true
    btn.textContent = t('unpairConfirm')
    setTimeout(() => { unpairArmed = false; btn.textContent = t('unpairButton') }, 4000)
    return
  }
  unpairArmed = false
  btn.textContent = t('unpairButton')
  await ask('popup.unpair').catch(() => null)
  await refresh()
})

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.id === chrome.runtime.id && msg?.type === 'status.changed') void refresh()
})

void refresh()
