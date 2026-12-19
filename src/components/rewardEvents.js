import { advance, goal, progress } from "@/lib/rewards.js";
export const reactionEvent = "mewoghaser-kie:reaction";
export const rewardsKey = (owner) => "mewoghaser-kie:rewards:" + owner;
export function loadRewards(owner) {
  return progress(
    JSON.parse(localStorage.getItem(rewardsKey(owner)) ?? "null"),
  );
}
export function reward(owner, action) {
  let detail = action;
  if (owner && action !== "dislike" && action !== "complete") {
    try {
      const before = loadRewards(owner);
      const after = advance(before, action);
      if (after !== before) {
        localStorage.setItem(rewardsKey(owner), JSON.stringify(after));
        if (after.days > before.days && after.today.length === goal)
          detail = "complete";
      }
    } catch {
      /* The pet can still react when storage is disabled. */
    }
  }
  window.dispatchEvent(new CustomEvent(reactionEvent, { detail }));
}
