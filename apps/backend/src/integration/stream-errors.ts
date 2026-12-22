// Errors that arrive inside an answer that began with HTTP 200. The gateway sends them as an unnamed frame,
//   data: {"type":"error","error":{"type":"billing_error","message":"insufficient balance"}}
// after it may already have sent pings or a part of the text. They get the same reasons and texts as an error status.
import { StudioServiceError, parseGatewayError } from "./gateway-errors";
import { withoutKeys } from "./key-mask";

const STATUS: Record<string, number> = {
  billing_error: 402,
  rate_limit_error: 429,
  rate_limit_exceeded: 429,
  not_found_error: 404,
  model_not_found: 404,
  overloaded_error: 503,
  billing_service_error: 503
};

/** The error of a frame with `type: "error"`. Anything unknown, also an authentication_error, failed behind the gateway: not the user's key. */
function streamFrameError(frame: any): StudioServiceError {
  return parseGatewayError((Object.hasOwn(STATUS, frame?.error?.type) && STATUS[frame.error.type]) || 502, frame);
}

/** A stream that ended without its last event (message_stop). */
function streamCutOff(): StudioServiceError {
  return new StudioServiceError({ status: 502, reason: "UPSTREAM_ERROR", message: "流式输出中断" });
}

const FRAME_END = /\r?\n\r?\n/g;
const MAX_FRAME_BYTES = 1024 * 1024;

/**
 * For the AI SDK: error frames say themselves that they are not to be retried, with the status of the error and
 * without the user's key. Every other frame passes byte for byte. `onError` gets the error of each such frame.
 */
function errorFrameRewriter(onError: (error: StudioServiceError) => void = () => {}): TransformStream<Uint8Array, Uint8Array> {
  let held: Buffer = Buffer.alloc(0);
  let scanned = 0;
  let passing = false; // a frame that is too long to be an error: the rest of it is passed on unread

  const rewritten = (frame: Buffer): Buffer => {
    if (!frame.includes('"error"')) return frame;
    let event: any;
    try {
      event = JSON.parse(frame.toString("utf8").split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5)).join("\n"));
    } catch {
      return frame;
    }
    if (event?.type !== "error") return frame;
    const error = streamFrameError(event);
    onError(error);
    const said = { type: String(event.error?.type ?? "api_error"), message: withoutKeys(String(event.error?.message ?? "")) || error.message };
    // `data` becomes the response body of the SDK's error, where extractStudioServiceError() reads the type.
    return Buffer.from(`event: error\ndata: ${JSON.stringify({ type: "error", error: { ...said, statusCode: error.status, isRetryable: false, data: { type: "error", error: said } } })}\n\n`);
  };

  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      held = Buffer.concat([held, chunk]);
      const from = Math.max(0, scanned - 3);
      let start = 0;
      for (const end of held.toString("latin1", from).matchAll(FRAME_END)) {
        const at = from + end.index + end[0].length;
        const frame = held.subarray(start, at);
        controller.enqueue(passing ? frame : rewritten(frame));
        passing = false;
        start = at;
      }
      held = held.subarray(start);
      if (held.length > MAX_FRAME_BYTES || (passing && held.length > 3)) {
        // The last bytes may be the beginning of the frame's end.
        controller.enqueue(held.subarray(0, held.length - 3));
        held = held.subarray(held.length - 3);
        passing = true;
      }
      scanned = held.length;
    },
    flush(controller) {
      if (held.length) controller.enqueue(passing ? held : rewritten(held));
    }
  });
}

export { errorFrameRewriter, streamCutOff, streamFrameError };
