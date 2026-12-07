// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage } from "../context";
import { EpisodeLockedError, assertEpisodeUnlocked } from "../../services/episode-lock";

async function assertToolEpisodeUnlocked(episodeId, requestContext) {
  try {
    let ep2 = await assertEpisodeUnlocked(episodeId);
    if (!ep2) throw new Error(`Episode not found (id=${episodeId})`);
    return ep2;
  } catch (err) {
    throw err instanceof EpisodeLockedError && getAgentLanguage(requestContext) === "en" && (err.message = `Episode ${err.episodeNumber ?? ""} has been marked as finished and is locked; it cannot be modified. Stop writing and tell the user to unlock it first.`.replace("  ", " ")), err;
  }
}

export { assertToolEpisodeUnlocked };
