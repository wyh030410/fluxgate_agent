

const const_fhe = {
  'github-dark': ['#0d1117', '#c9d1d9'],
  dracula: ['#282a36', '#f8f8f2'],
  'one-dark': ['#282c34', '#abb2bf'],
  'solarized-dark': ['#002b36', '#839496']
};

// The light code themes are gone; whoever had picked one gets the default.
export function darkCodeTheme(id) {
  return String(id).endsWith('-light') ? 'default' : id;
}

/** `root`: the page; `settings`: all settings or the changed ones. */
export function applyDiffColors(root, settings) {
  const value = settings?.machine ?? settings;
  if (value?.['appearance.diffColors'] === 'blue-orange') root.dataset.wbDiffColors = 'blue-orange';
  else delete root.dataset.wbDiffColors;
}

export function fn_appearanceCodeFontFamily(arg, arg2) {
  const value = 'machine' in arg2 && arg2.machine && typeof arg2.machine == 'object' ? arg2.machine : arg2,
    value2 = typeof value['appearance.codeFontFamily'] == 'string' ? value['appearance.codeFontFamily'].trim() : '',
    value3 = typeof value['appearance.codeFontSize'] == 'number' ? value['appearance.codeFontSize'] : 14,
    value4 = typeof value['appearance.codeTheme'] == 'string' ? darkCodeTheme(value['appearance.codeTheme']) : 'default',
    family = value2.replace(/["\\\r\n]/g, ' '),
    size = Math.max(10, Math.min(24, Math.round(value3)));
  arg.style.setProperty('--wb-code-font-family', family ? `"${family}", var(--font-mono)` : 'var(--font-mono)');
  arg.style.setProperty('--wb-code-font-size', `${size}px`);
  arg.dataset.wbCodeTheme = /^[a-z0-9-]{1,64}$/.test(value4) ? value4 : 'default';
  const value5 = const_fhe[arg.dataset.wbCodeTheme];
  arg.style.setProperty('--wb-code-bg', value5?.[0] ?? 'var(--bg-base)');
  arg.style.setProperty('--wb-code-fg', value5?.[1] ?? 'var(--text-0)');
  if (typeof CustomEvent < 'u') {
    arg.dispatchEvent?.(new CustomEvent('workbench:code-appearance-changed', {
      detail: {
        family,
        size
      }
    }));
  }
}
