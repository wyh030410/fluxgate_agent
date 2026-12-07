// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3 } from "./common";
import { DEEP_REVIEW_APPLY_FIXES_COMMAND_CHECK, DEEP_REVIEW_DISMISS_FINDING_COMMAND_CHECK, DEEP_REVIEW_FIX_FINDING_COMMAND_CHECK, DEEP_REVIEW_PREPARE_COMMAND_CHECK, DEEP_REVIEW_START_COMMAND_CHECK, DEEP_REVIEW_STOP_COMMAND_CHECK, DEEP_REVIEW_UPDATED_PAYLOAD_CHECK } from "./deep-review";

let C6_COMMAND_CHECKS, C6_COMMAND_TYPES, REMOTE_STOP_REASONS, REMOTE_ATTENTION_REASONS, count3, held, C6_EVENT_CHECKS, C6_EVENT_META;


    C6_COMMAND_CHECKS = {
      "deep_review.prepare": DEEP_REVIEW_PREPARE_COMMAND_CHECK,
      "deep_review.start": DEEP_REVIEW_START_COMMAND_CHECK,
      "deep_review.stop": DEEP_REVIEW_STOP_COMMAND_CHECK,
      "deep_review.finding.dismiss": DEEP_REVIEW_DISMISS_FINDING_COMMAND_CHECK,
      "deep_review.finding.fix": DEEP_REVIEW_FIX_FINDING_COMMAND_CHECK,
      "deep_review.apply_fixes": DEEP_REVIEW_APPLY_FIXES_COMMAND_CHECK,
      "chrome.pairing.create": c3.object({}),
      "chrome.pairing.cancel": c3.object({ offerId: c3.string({ min: 1, max: 64 }) }),
      "chrome.client.remove": c3.object({ clientIdToRemove: c3.string({ min: 1, max: 64 }) }),
      "chrome.tab.revoke": c3.object({ tab: c3.string({ min: 1, max: 40 }) }),
      "message.retry_held": c3.object({ sessionId: c3.uuid(), messageId: c3.optional(c3.uuid()) })
    }, C6_COMMAND_TYPES = Object.keys(C6_COMMAND_CHECKS), REMOTE_STOP_REASONS = ["closed", "archived", "engine_exited", "auth_expired", "remote_restarted", "helper_stopped", "helper_replaced", "long_absence", "helper_shutdown", "unknown"], REMOTE_ATTENTION_REASONS = ["prompt", "host_key", "cannot_reconnect"], count3 = c3.number({ int: !0, min: 0 }), held = c3.object({ messageId: c3.uuid(), reason: c3.literal("policy_not_loaded") }), C6_EVENT_CHECKS = {
      "deep_review.updated": DEEP_REVIEW_UPDATED_PAYLOAD_CHECK,
      "remote.connection": c3.object({ phase: c3.literal("connected", "waiting", "connecting", "manual"), attempts: count3, nextAttemptAt: c3.nullable(count3) }),
      "remote.output_gap": c3.object({ droppedEvents: count3 }),
      "remote.process": c3.object({ action: c3.literal("rejoined", "restarting", "stopped"), reason: c3.nullable(c3.oneOf(REMOTE_STOP_REASONS)) }),
      "message.held": held,
      "message.released": held,
      "environment.preparing": c3.object({ stage: c3.string({ min: 1, max: 128 }) }),
      "remote.attention": c3.object({ reason: c3.oneOf(REMOTE_ATTENTION_REASONS), attentionId: c3.uuid() })
    }, C6_EVENT_META = {
      "deep_review.updated": { durable: !0, fromRunner: !1 },
      "remote.connection": { durable: !1, fromRunner: !1 },
      "remote.process": { durable: !0, fromRunner: !1 },
      "remote.output_gap": { durable: !0, fromRunner: !1 },
      "message.held": { durable: !0, fromRunner: !1 },
      "message.released": { durable: !0, fromRunner: !1 },
      "environment.preparing": { durable: !1, fromRunner: !1 },
      "remote.attention": { durable: !1, fromRunner: !1 }
    };

export { C6_COMMAND_CHECKS, C6_COMMAND_TYPES, C6_EVENT_CHECKS, C6_EVENT_META, REMOTE_ATTENTION_REASONS, REMOTE_STOP_REASONS, count3, held };
