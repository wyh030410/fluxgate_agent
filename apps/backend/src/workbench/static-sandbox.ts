// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var DOCUMENT_EXTENSIONS = /\.(html?|xhtml|svg|svgz|xml|xsl|xslt|mht|mhtml)$/i, DOCUMENT_TYPES = /^(text\/html|application\/xhtml\+xml|image\/svg\+xml|text\/xml|application\/xml|application\/[a-z0-9.+-]*\+xml|text\/xsl|message\/rfc822|multipart\/related)\b/i;
function isStaticDocument(pathname, contentType) {
  let p = pathname;
  try {
    p = decodeURIComponent(pathname);
  } catch {
  }
  return p = p.replace(/[.\s]+$/, ""), DOCUMENT_EXTENSIONS.test(p) || DOCUMENT_TYPES.test((contentType ?? "").trim());
}
function staticSandboxHeaders() {
  return async (c10, next) => {
    await next(), c10.header("X-Content-Type-Options", "nosniff"), isStaticDocument(new URL(c10.req.url).pathname, c10.res.headers.get("content-type")) && c10.header("Content-Security-Policy", "sandbox");
  };
}

export { DOCUMENT_EXTENSIONS, DOCUMENT_TYPES, isStaticDocument, staticSandboxHeaders };
