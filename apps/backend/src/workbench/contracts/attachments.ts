// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";
import { WORKBENCH_ERROR_CODES } from "./errors";

let ATTACHMENT_UPLOAD_FIELDS, ATTACHMENT_MAX_BYTES, ATTACHMENTS_PER_MESSAGE_MAX, ATTACHMENT_NAME_MAX, ATTACHMENT_KINDS, refShape, ATTACHMENT_REF_CHECK, ATTACHMENT_INFO_CHECK, errorBodyCheck2, uploadOk, uploadErr;


    ATTACHMENT_UPLOAD_FIELDS = { file: "file", sessionId: "sessionId" }, ATTACHMENT_MAX_BYTES = 20 * 1024 * 1024, ATTACHMENTS_PER_MESSAGE_MAX = 10, ATTACHMENT_NAME_MAX = 255, ATTACHMENT_KINDS = ["image", "pdf", "document", "text", "other"], refShape = {
      attachmentId: c3.uuid(),
      name: c3.string({ min: 1, max: ATTACHMENT_NAME_MAX }),
      mimeType: c3.string({ min: 1, max: 255 }),
      size: c3.number({ int: !0, min: 0, max: ATTACHMENT_MAX_BYTES })
    }, ATTACHMENT_REF_CHECK = c3.object({
      attachmentId: c3.uuid(),
      name: c3.string(),
      mimeType: c3.string(),
      size: c3.number({ min: 0 }),
      kind: c3.optional(c3.oneOf(ATTACHMENT_KINDS))
    }), ATTACHMENT_INFO_CHECK = c3.object({ ...refShape, kind: c3.oneOf(ATTACHMENT_KINDS) }), errorBodyCheck2 = c3.object({
      code: c3.oneOf(WORKBENCH_ERROR_CODES),
      message: c3.string(),
      detail: c3.nullable(c3.string()),
      retryable: c3.boolean(),
      hint: c3.nullable(c3.string())
    }), uploadOk = c3.object({ ok: c3.literal(!0), attachment: ATTACHMENT_INFO_CHECK }), uploadErr = c3.object({ ok: c3.literal(!1), error: errorBodyCheck2 });

export { ATTACHMENTS_PER_MESSAGE_MAX, ATTACHMENT_INFO_CHECK, ATTACHMENT_KINDS, ATTACHMENT_MAX_BYTES, ATTACHMENT_NAME_MAX, ATTACHMENT_REF_CHECK, ATTACHMENT_UPLOAD_FIELDS, errorBodyCheck2, refShape, uploadErr, uploadOk };
