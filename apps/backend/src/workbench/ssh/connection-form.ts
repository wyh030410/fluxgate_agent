// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function splitSshHost(value) {
  let at2 = value.lastIndexOf("@");
  return at2 <= 0 ? { user: null, host: value } : { user: value.slice(0, at2), host: value.slice(at2 + 1) };
}
function validateSshHost(raw2) {
  let value = raw2.trim();
  if (!value) return "host_required";
  if (value.startsWith("-")) return "host_leading_dash";
  if (CONTROL.test(value) || /[\s"'`$;&|<>\\]/.test(value)) return "host_invalid";
  let { user, host } = splitSshHost(value);
  return user !== null && !USER_RE.test(user) ? "host_invalid" : host.startsWith("-") ? "host_leading_dash" : HOST_RE.test(host) || V6_RE.test(host) ? null : "host_invalid";
}
function validateRemoteFolder(raw2) {
  let v10 = raw2.trim();
  return !v10 || CONTROL.test(v10) ? !1 : v10 === "~" || v10.startsWith("~/") || v10.startsWith("/");
}
function parsePort(raw2) {
  if (raw2 == null) return null;
  let s = String(raw2).trim();
  if (!s) return null;
  if (!/^\d{1,5}$/.test(s)) return "invalid";
  let n = Number(s);
  return n >= 1 && n <= 65535 ? n : "invalid";
}
function validateConnectionForm(input2) {
  let errors = [], sshHost = (input2.sshHost ?? "").trim(), hostErr = validateSshHost(sshHost);
  hostErr && errors.push({ field: "sshHost", code: hostErr });
  let port3 = parsePort(input2.port);
  port3 === "invalid" && errors.push({ field: "port", code: "port_invalid" });
  let identityFile = (input2.identityFile ?? "").trim() || null;
  identityFile ? CONTROL.test(identityFile) || identityFile.startsWith("-") ? errors.push({ field: "identityFile", code: "key_invalid" }) : /\.ppk$/i.test(identityFile) && errors.push({ field: "identityFile", code: "key_ppk" }) : identityFile = null;
  let worktreeFolder = (input2.worktreeFolder ?? "").trim() || null;
  worktreeFolder && !validateRemoteFolder(worktreeFolder) && errors.push({ field: "worktreeFolder", code: "folder_invalid" });
  let nameRaw = (input2.name ?? "").trim();
  return nameRaw.length > 200 ? errors.push({ field: "name", code: "name_too_long" }) : CONTROL.test(nameRaw) && errors.push({ field: "name", code: "name_invalid" }), errors.length ? { ok: !1, errors } : {
    ok: !0,
    value: {
      // SSH-01: an empty name shows the SSH host value.
      name: nameRaw || sshHost,
      sshHost,
      port: port3,
      identityFile,
      worktreeFolder
    }
  };
}
let CONTROL, USER_RE, HOST_RE, V6_RE;

    CONTROL = /[\u0000-\u001f\u007f]/, USER_RE = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/, HOST_RE = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,252}$/, V6_RE = /^\[[0-9A-Fa-f:.]+(?:%[A-Za-z0-9._-]+)?\]$/;

export { CONTROL, HOST_RE, USER_RE, V6_RE, parsePort, splitSshHost, validateConnectionForm, validateRemoteFolder, validateSshHost };
