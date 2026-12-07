// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function leaseOf(auth) {
  let cred = auth.credential;
  if (cred.kind === "none") return null;
  let token = cred.kind === "bearer" ? cred.token : cred.key, m = LEASE_BASE_URL_RE2.exec(auth.baseUrl ?? "");
  return !LEASE_TOKEN_RE2.test(token) || !m ? null : { token, leaseId: m[2] };
}
let LEASE_TOKEN_RE2, LEASE_BASE_URL_RE2;

    LEASE_TOKEN_RE2 = /^wblp_[A-Za-z0-9_-]{43}$/, LEASE_BASE_URL_RE2 = /^http:\/\/127\.0\.0\.1:(\d{1,5})\/s\/([A-Za-z0-9_-]{16,64})$/;

export { LEASE_BASE_URL_RE2, LEASE_TOKEN_RE2, leaseOf };
