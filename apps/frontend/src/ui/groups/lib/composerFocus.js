

export function isTextField(arg) {
  if (!arg || typeof arg != 'object') return false;
  const value = arg;
  if (value.isContentEditable) return true;
  const upperCase = String(value.tagName || '').toUpperCase();
  return upperCase === 'INPUT' || upperCase === 'TEXTAREA' || upperCase === 'SELECT' ? true : !!value.closest?.('.cm-editor, .xterm');
}

function fn_N(arg) {
  if (!arg || typeof arg != 'object') return false;
  const value = arg;
  return String(value.tagName || '').toUpperCase() !== 'TEXTAREA' || !value.closest?.('[data-testid="workbench-composer"], .wb-composer') ? false : String(value.value ?? '').trim().length === 0;
}

export function isMac(arg) {
  return arg ? arg === 'mac' : typeof navigator < 'u' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
}

export const isWindows = () => typeof navigator < 'u' && /Win/i.test(navigator.platform || navigator.userAgent);

export function fn_he(arg, arg2 = {}) {
  return !arg || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat || arg.key !== 'Enter' || !(isMac(arg2.platform) ? arg.metaKey && !arg.ctrlKey && !arg.altKey && !arg.shiftKey : arg.ctrlKey && !arg.metaKey && !arg.altKey && !arg.shiftKey) || (arg2.hasModalOpen ?? (typeof document < 'u' && !!document.querySelector('[aria-modal="true"]'))) || arg2.risk === 'high' || arg2.highRisk || arg2.disabled || arg2.busy || arg2.composerHasDraft ? false : isTextField(arg.target) ? fn_N(arg.target) : true;
}

export function fn_ke(arg, arg2 = {}) {
  return !arg || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat || arg.key !== 'Enter' || !(isMac(arg2.platform) ? arg.metaKey && arg.shiftKey && !arg.ctrlKey && !arg.altKey : arg.ctrlKey && arg.shiftKey && !arg.metaKey && !arg.altKey) || (arg2.hasModalOpen ?? (typeof document < 'u' && !!document.querySelector('[aria-modal="true"]'))) || arg2.risk === 'high' || arg2.highRisk || arg2.disabled || arg2.busy || arg2.composerHasDraft ? false : isTextField(arg.target) ? fn_N(arg.target) : true;
}
