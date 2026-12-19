export const tasks = {
  vote: "رأی",
  save: "ذخیره",
  like: "لایک",
  comment: "نظر",
  story: "داستان",
};
export const goal = 2;
export function dayKey(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}
export function progress(raw, day = dayKey()) {
  const data = raw ?? {};
  const valid = (list) =>
    Object.keys(tasks).filter(
      (key) => Array.isArray(list) && list.includes(key),
    );
  return {
    day,
    today: data.day === day ? valid(data.today) : [],
    earned: valid(data.earned),
    days: Number.isSafeInteger(data.days) && data.days > 0 ? data.days : 0,
  };
}
export function advance(state, task) {
  if (state.today.includes(task)) return state;
  const today = [...state.today, task];
  return {
    ...state,
    today,
    earned: [...new Set([...state.earned, task])],
    days: state.days + Number(today.length === goal),
  };
}
// Derive XP from permanent achievements, including pre-wardrobe profiles.
export const outfits = ["شال نعناعی", "ملوان", "توت‌فرنگی", "شنل کیهانی"];
export function isOutfit(value) {
  return outfits.some((item) => item === value);
}
export function threshold(level) {
  return level <= 1 ? 0 : 10 + (level - 2) * 30;
}
export function rank(state) {
  const xp = state.earned.length * 10 + state.days * 20;
  const level = xp < 10 ? 1 : 2 + Math.floor((xp - 10) / 30);
  const start = threshold(level),
    next = threshold(level + 1);
  return { xp, level, start, next };
}
