// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CopilotError, loadEpisode2 } from "./store";
import { hasLockedEpisode } from "./targets";
import { isEpisodeLocked } from "../episode-lock";
import { isPlanningInFlight } from "../episode-plan";
import { liveStreamRegistry } from "../live-stream";
import { activeJobForEpisode, blockingTextJobOf } from "../text-jobs";

var TASK_RUNNING_MESSAGE = "\u5F53\u524D\u9636\u6BB5\u6B63\u5728\u8FD0\u884C\u751F\u6210\u4EFB\u52A1\uFF0C\u8BF7\u7B49\u4EFB\u52A1\u5B8C\u6210\u6216\u53D6\u6D88\u540E\u518D\u5E94\u7528\u4FEE\u6539\u3002";
function assertTargetEditable(target, opts = {}) {
  let { dramaId, episodeId, ref } = target;
  if (episodeId != null) {
    let ep2 = loadEpisode2(episodeId);
    if (!ep2) throw new CopilotError("\u8BE5\u96C6\u4E0D\u5B58\u5728", 404, "EPISODE_NOT_FOUND");
    if (isEpisodeLocked(ep2))
      throw new CopilotError(
        `\u7B2C ${ep2.episodeNumber} \u96C6\u5DF2\u5B9A\u7A3F\u9501\u5B9A\uFF0C\u4E0D\u80FD\u76F4\u63A5\u4FEE\u6539\uFF1B\u8BF7\u63D0\u793A\u7528\u6237\u5148\u5728\u9875\u9762\u9876\u90E8\u89E3\u9501\u8BE5\u96C6\u3002`,
        409,
        "EPISODE_LOCKED"
      );
  } else if (ref.type === "drama_source" && !opts.appendOnly && hasLockedEpisode(dramaId))
    throw new CopilotError(
      '\u6709\u5DF2\u5B9A\u7A3F\u9501\u5B9A\u7684\u96C6\uFF0C\u5168\u5267\u539F\u6587\u53EA\u80FD\u5728\u672B\u5C3E\u7EED\u5199\uFF08propose_insert position="end"\uFF09\uFF0C\u4E0D\u80FD\u4FEE\u6539\u5DF2\u6709\u6BB5\u843D\u3002',
      409,
      "EPISODE_LOCKED"
    );
  if (isPlanningInFlight(dramaId)) throw new CopilotError(TASK_RUNNING_MESSAGE, 409, "TASK_RUNNING");
  if (ref.type === "drama_source") {
    if (blockingTextJobOf(dramaId)) throw new CopilotError(TASK_RUNNING_MESSAGE, 409, "TASK_RUNNING");
    return;
  }
  if (episodeId != null) {
    if (activeJobForEpisode(episodeId) || liveStreamRegistry.hasRunningEpisode(episodeId))
      throw new CopilotError(TASK_RUNNING_MESSAGE, 409, "TASK_RUNNING");
    return;
  }
  let job = blockingTextJobOf(dramaId);
  if (job && job.status !== "interrupted") throw new CopilotError(TASK_RUNNING_MESSAGE, 409, "TASK_RUNNING");
}

export { TASK_RUNNING_MESSAGE, assertTargetEditable };
