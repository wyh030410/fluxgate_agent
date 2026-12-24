

const const_fhe = {
  'github-light': ['#ffffff', '#24292f'],
  'github-dark': ['#0d1117', '#c9d1d9'],
  dracula: ['#282a36', '#f8f8f2'],
  'one-dark': ['#282c34', '#abb2bf'],
  'solarized-light': ['#fdf6e3', '#657b83'],
  'solarized-dark': ['#002b36', '#839496']
};

export function fn_appearanceCodeFontFamily(arg, arg2) {
  const value = 'machine' in arg2 && arg2.machine && typeof arg2.machine == 'object' ? arg2.machine : arg2,
    value2 = typeof value['appearance.codeFontFamily'] == 'string' ? value['appearance.codeFontFamily'].trim() : '',
    value3 = typeof value['appearance.codeFontSize'] == 'number' ? value['appearance.codeFontSize'] : 14,
    value4 = typeof value['appearance.codeTheme'] == 'string' ? value['appearance.codeTheme'] : 'default',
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
