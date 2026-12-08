// The one function injected into a handed-over tab (chrome.scripting.executeScript, isolated
// world, top frame). It must stay self-contained: Chrome serializes it, so it cannot use imports or
// outer variables. Refs from `read` live in the isolated world of the current document only.
//
// op: 'read' | 'click' | 'fill'
// opts: { patterns: SENSITIVE_PATTERNS, hostTag, maxChars?, ref?, selector?, value? }
// returns { ok: true, data } | { ok: false, code, message }

export function fluxgatePageAction(op, opts) {
  const NS = '__fluxgateWorkbench'
  const MAX_ELEMENTS = 300
  const state = globalThis[NS] || (globalThis[NS] = { refs: new Map(), seq: 0 })
  const host = document.querySelector(opts.hostTag)
  const re = (src) => new RegExp(src, 'i')
  const P = {
    actionText: re(opts.patterns.actionText),
    fieldAutocomplete: re(opts.patterns.fieldAutocomplete),
    fieldName: re(opts.patterns.fieldName),
    captcha: re(opts.patterns.captcha),
  }
  const fail = (code, message) => ({ ok: false, code, message })
  const clip = (s, n) => {
    const t = String(s || '').replace(/\s+/g, ' ').trim()
    return t.length > n ? t.slice(0, n - 1) + '…' : t
  }

  const isVisible = (el) => {
    if (!(el instanceof Element) || !el.isConnected) return false
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return false
    const cs = getComputedStyle(el)
    return cs.visibility !== 'hidden' && cs.display !== 'none'
  }
  const labelText = (el) => {
    const by = el.getAttribute('aria-labelledby')
    if (by) {
      const t = by.split(/\s+/).map(id => document.getElementById(id)?.innerText || '').join(' ').trim()
      if (t) return t
    }
    if (el.labels && el.labels.length) return [...el.labels].map(l => l.innerText).join(' ')
    return ''
  }
  const nameOf = (el) => clip(
    el.getAttribute('aria-label') || labelText(el) || el.getAttribute('placeholder') || el.getAttribute('title')
    || el.getAttribute('alt') || (el instanceof HTMLInputElement && ['submit', 'button', 'reset'].includes(el.type) ? el.value : '')
    || el.innerText || el.getAttribute('name') || '', 120)
  const fieldSensitive = (el) => {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) return false
    if (el instanceof HTMLInputElement && el.type === 'password') return true
    if (P.fieldAutocomplete.test(el.getAttribute('autocomplete') || '')) return true
    const hay = [el.getAttribute('name'), el.id, el.getAttribute('placeholder'), el.getAttribute('aria-label'), labelText(el)].filter(Boolean).join(' ')
    return P.fieldName.test(hay)
  }
  const captchaIn = (root) => {
    if (!root) return false
    if (root.matches && P.captcha.test(`${root.id || ''} ${root.className || ''}`)) return true
    for (const f of root.querySelectorAll ? root.querySelectorAll('iframe') : []) if (P.captcha.test(f.getAttribute('src') || '') || P.captcha.test(f.getAttribute('title') || '')) return true
    for (const n of root.querySelectorAll ? root.querySelectorAll('[class*="captcha" i], [id*="captcha" i], [data-sitekey]') : []) if (n) return true
    return false
  }
  const isSubmitter = (el) => (el instanceof HTMLButtonElement && (el.type === 'submit' || !el.getAttribute('type')) && el.form)
    || (el instanceof HTMLInputElement && (el.type === 'submit' || el.type === 'image') && el.form)
  const actionSensitive = (el) => {
    // Plain links only navigate; buttons and submit controls commit (BROWSER-11: no automatic submit).
    const isPlainLink = el instanceof HTMLAnchorElement && el.hasAttribute('href') && el.getAttribute('role') !== 'button'
    const text = clip(`${el.innerText || ''} ${el.getAttribute('aria-label') || ''} ${el instanceof HTMLInputElement ? el.value : ''} ${el.getAttribute('title') || ''}`, 300)
    if (!isPlainLink && P.actionText.test(text)) return 'purchase / payment / sign-up'
    if (el.tagName === 'IFRAME' && P.captcha.test(el.getAttribute('src') || '')) return 'captcha'
    if (captchaIn(el) || (el.closest && el.closest('[class*="captcha" i], [id*="captcha" i], [data-sitekey]'))) return 'captcha'
    if (isSubmitter(el)) {
      const form = el.form
      if ([...form.elements].some(f => fieldSensitive(f))) return 'form with a password, card or one-time-code field'
      if (captchaIn(form)) return 'captcha'
    }
    return null
  }
  const describe = (el) => {
    const d = { tag: el.tagName.toLowerCase() }
    const role = el.getAttribute('role')
    if (role) d.role = role
    if (el instanceof HTMLInputElement) d.type = el.type
    const name = nameOf(el)
    if (name) d.name = name
    return d
  }
  const resolveTarget = () => {
    let el = null
    if (opts.ref) {
      const ref = state.refs.get(opts.ref)
      el = ref ? ref.deref() : null
      if (!el || !el.isConnected) return fail('stale_ref', 'the page changed since read_page; call read_page again')
    } else if (opts.selector) {
      try {
        el = document.querySelector(opts.selector)
      } catch {
        return fail('invalid_args', 'invalid CSS selector')
      }
      if (!el) return fail('element_not_found', 'no element matches the selector')
    } else {
      return fail('invalid_args', 'ref or selector required')
    }
    if (host && (el === host || host.contains(el))) return fail('element_not_found', 'no element matches')
    return { ok: true, el }
  }

  if (op === 'read') {
    state.refs = new Map()
    state.seq = 0
    let text = ''
    if (host) host.style.setProperty('display', 'none', 'important')
    try {
      text = document.body ? document.body.innerText : ''
    } finally {
      if (host) host.style.removeProperty('display')
    }
    const maxChars = Math.max(1000, Math.min(60000, Number(opts.maxChars) || 12000))
    const truncated = text.length > maxChars
    if (truncated) text = text.slice(0, maxChars)
    const selector = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=tab], [role=menuitem], [role=switch], [role=option], [contenteditable=""], [contenteditable="true"]'
    const all = [...document.querySelectorAll(selector)].filter(el => el !== host && isVisible(el))
    const elements = all.slice(0, MAX_ELEMENTS).map((el) => {
      const ref = `e${++state.seq}`
      state.refs.set(ref, new WeakRef(el))
      const item = { ref, ...describe(el) }
      if (el instanceof HTMLAnchorElement && el.href) item.href = clip(el.href, 300)
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
        if (fieldSensitive(el)) item.sensitive = true
        else if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) item.checked = el.checked
        else if (el.value) item.value = clip(el.value, 200)
      }
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') item.disabled = true
      return item
    })
    return { ok: true, data: { url: location.href, title: document.title, text, truncated, elements, elementsTruncated: all.length > MAX_ELEMENTS } }
  }

  const target = resolveTarget()
  if (!target.ok) return target
  const el = target.el
  el.scrollIntoView({ block: 'center', inline: 'center' })
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return fail('element_not_interactable', 'the element is disabled')
  if (!isVisible(el)) return fail('element_not_interactable', 'the element is not visible')

  if (op === 'click') {
    const why = actionSensitive(el)
    if (why) return fail('sensitive_action', `this looks like a ${why} step; the user has to do it`)
    const r = el.getBoundingClientRect()
    const at = { bubbles: true, cancelable: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 }
    el.dispatchEvent(new PointerEvent('pointerover', at))
    el.dispatchEvent(new MouseEvent('mouseover', at))
    el.dispatchEvent(new PointerEvent('pointerdown', { ...at, buttons: 1 }))
    el.dispatchEvent(new MouseEvent('mousedown', { ...at, buttons: 1 }))
    if (typeof el.focus === 'function') el.focus({ preventScroll: true })
    el.dispatchEvent(new PointerEvent('pointerup', at))
    el.dispatchEvent(new MouseEvent('mouseup', at))
    el.click()
    return { ok: true, data: { clicked: describe(el), url: location.href } }
  }

  if (op === 'fill') {
    const value = String(opts.value ?? '')
    const editable = el.isContentEditable
    const isInput = el instanceof HTMLInputElement
    if (!(isInput || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || editable)) return fail('element_not_interactable', 'not a text field, select or editable element')
    if (isInput && ['checkbox', 'radio', 'submit', 'button', 'reset', 'image', 'file', 'hidden', 'range', 'color'].includes(el.type)) return fail('element_not_interactable', `fill does not work on ${el.type} inputs; use click`)
    if (fieldSensitive(el)) return fail('sensitive_field', 'password, card and one-time-code fields are filled by the user')
    if (P.captcha.test(`${el.getAttribute('name') || ''} ${el.id || ''} ${el.getAttribute('placeholder') || ''}`)) return fail('sensitive_action', 'captcha answers are entered by the user')
    if (el.readOnly) return fail('element_not_interactable', 'the field is read-only')
    if (typeof el.focus === 'function') el.focus({ preventScroll: true })
    if (el instanceof HTMLSelectElement) {
      const want = value.trim().toLowerCase()
      const idx = [...el.options].findIndex(o => o.value === value || o.text.trim().toLowerCase() === want)
      if (idx < 0) return fail('invalid_args', `no option "${clip(value, 60)}"; options: ${[...el.options].slice(0, 20).map(o => clip(o.text, 40)).join(' | ')}`)
      el.selectedIndex = idx
    } else if (editable) {
      const sel = getSelection()
      const range = document.createRange()
      range.selectNodeContents(el)
      sel.removeAllRanges()
      sel.addRange(range)
      if (!document.execCommand('insertText', false, value)) el.textContent = value
    } else {
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value)
    }
    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
    return { ok: true, data: { filled: describe(el), length: value.length } }
  }
  return fail('invalid_args', `unknown op ${op}`)
}
