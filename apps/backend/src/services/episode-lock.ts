// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { eq } from "drizzle-orm";

var EpisodeLockedError = class extends Error {
  constructor(episodeId, episodeNumber) {
    super(episodeNumber ? `\u7B2C ${episodeNumber} \u96C6\u5DF2\u6807\u8BB0\u6210\u7247\u5B8C\u6210\u5E76\u9501\u5B9A\uFF0C\u4E0D\u80FD\u4FEE\u6539\u3002\u5982\u9700\u4FEE\u6539\u8BF7\u5148\u5728\u5236\u4F5C\u9875\u89E3\u9501\u8BE5\u96C6\u3002` : "\u8BE5\u96C6\u5DF2\u6807\u8BB0\u6210\u7247\u5B8C\u6210\u5E76\u9501\u5B9A\uFF0C\u4E0D\u80FD\u4FEE\u6539\u3002");
    this.episodeId = episodeId;
    this.episodeNumber = episodeNumber;
  }
  episodeId;
  episodeNumber;
  reason = "episode_locked";
};
function isEpisodeLocked(ep2) {
  return !!ep2?.completedAt;
}
async function assertEpisodeUnlocked(episodeId) {
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
  if (!ep2) return null;
  if (isEpisodeLocked(ep2)) throw new EpisodeLockedError(ep2.id, ep2.episodeNumber);
  return ep2;
}
async function assertStoryboardEpisodeUnlocked(storyboardId) {
  let [sb2] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, storyboardId));
  return sb2 ? (await assertEpisodeUnlocked(sb2.episodeId), sb2) : null;
}

export { EpisodeLockedError, assertEpisodeUnlocked, assertStoryboardEpisodeUnlocked, isEpisodeLocked };
