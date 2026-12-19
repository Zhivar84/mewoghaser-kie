export function searchable(value) {
  return value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
    .replace(/\s|\u200c|\u200d|ـ|[\u064b-\u065f]/g, "")
    .toLowerCase();
}
export function remainingStories(ids, voted, last) {
  const available = ids.filter((id) => !voted.has(id));
  return available.length > 1
    ? available.filter((id) => id !== last)
    : available;
}
export function badges(counts, likes, dislikes) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const [first, second] = [...counts].sort((a, b) => b - a);
  return {
    popular: total >= 80 || (likes >= 10 && likes > dislikes),
    controversial:
      total >= 20 && second >= total * 0.2 && (first - second) * 10 <= total,
  };
}
