type StoryInput = {
  nickname?: string;
  title: string;
  body: string;
  category: string;
  tags: string[];
};

// Proposed payload until the stories API contract is finalized.
export async function submitStory(story: StoryInput) {
  const response = await fetch("/api/stories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(story),
    redirect: "error",
  });

  if (response.status === 429) return "کمی صبر کن و دوباره تلاش کن.";
  if (
    !response.ok ||
    response.headers.get("content-type")?.includes("text/html")
  ) {
    return "ارسال داستان انجام نشد. متن هنوز اینجاست، کمی بعد دوباره امتحان کن.";
  }
  return null;
}
