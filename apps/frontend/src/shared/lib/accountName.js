import { i18n } from "@/shared/lib/i18n.js";

/** The backend names a key in Chinese ("API 密钥 …00a1"); here it gets the language of the interface. */
export function keyName(name) {
  const end = /^API 密钥 …(.+)$/.exec(name ?? '')?.[1];
  return end ? i18n.global.t('account.keyName', { end }) : name;
}

export function accountName(arg, arg2 = '') {
  if (!arg) return '';
  const value = String(arg.username ?? '').trim();
  if (value) return keyName(value);
  const value2 = String(arg.email_masked ?? '').trim(),
    value3 = value2.indexOf('@');
  return (value3 >= 0 ? value2.slice(0, value3) : value2).trim() || arg2;
}
