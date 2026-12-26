/** The same rule as in the backend: at least two modifier keys in this order, and one key. */
export const isGlobalShortcut = value => typeof value == 'string' && /^(?=(?:\w+\+){2})(?:Ctrl\+)?(?:Alt\+)?(?:Shift\+)?(?:Cmd\+)?(?:[A-Z]|[0-9]|F(?:[1-9]|1[0-2])|Space)$/.test(value);
