// The same rule as in the backend: no user name or password, settings are stored and exported in clear.
export function isProxyAddress(value) {
  if (value === 'direct') return true;
  if (typeof value != 'string' || value.length > 500 || !/^https?:\/\/[^\s/?#@]+\/?$/i.test(value)) return false;
  try {
    return !!new URL(value).hostname;
  } catch {
    return false;
  }
}
