import type { StoryPreviewItem } from "./StoryCardPreview";

const key = "mewoghaser-kie:local-stories";
export function readStories(): StoryPreviewItem[] {
  const items = JSON.parse(sessionStorage.getItem(key) ?? "[]");
  return Array.isArray(items) ? items : [];
}

export function addStory(
  input: Pick<StoryPreviewItem, "title" | "body" | "tag" | "profileId">,
) {
  const story: StoryPreviewItem = {
    ...input,
    id: "local-" + crypto.randomUUID(),
    local: true,
    timeAgo: "فقط در این تب",
    initialVotes: {
      GIRL: 0,
      BOY: 0,
      BOTH: 0,
      NOT_ENOUGH_INFO: 0,
      NO_OPINION: 0,
    },
    comments: [],
  };
  sessionStorage.setItem(key, JSON.stringify([story, ...readStories()]));
}
