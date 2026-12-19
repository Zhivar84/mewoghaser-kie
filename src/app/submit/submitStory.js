export async function submitStory(story, key) {
  const response = await fetch("/api/stories", {
    method: "POST",
    headers: {
      ...(key ? { "Idempotency-Key": key } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(story),
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 429) return "کمی صبر کن و دوباره تلاش کن.";
  if (
    response.status !== 201 ||
    !response.headers.get("content-type")?.includes("application/json")
  ) {
    return "ارسال داستان انجام نشد. متن هنوز اینجاست، کمی بعد دوباره امتحان کن.";
  }
  const result = await response.json().catch(() => null);
  return typeof result?.id === "string" && result.id.trim()
    ? null
    : "شناسهٔ داستان دریافت نشد. وضعیت ثبت مشخص نیست.";
}
