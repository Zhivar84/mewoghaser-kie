export function searchable(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
    .replace(/[\s\u200c\u200dـ\u064b-\u065f]/g, "")
    .toLowerCase();
}

export function remainingStories(
  ids: string[],
  voted: ReadonlySet<string>,
  last?: string,
) {
  const available = ids.filter((id) => !voted.has(id));
  return available.length > 1
    ? available.filter((id) => id !== last)
    : available;
}
