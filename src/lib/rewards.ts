export const tasks = {
  vote: "رأی",
  save: "ذخیره",
  like: "لایک",
  comment: "نظر",
  story: "داستان",
};
export type Task = keyof typeof tasks;
export const goal = 2;
export type Progress = {
  day: string;
  today: Task[];
  earned: Task[];
  days: number;
};
export function dayKey(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}
export function progress(raw: unknown, day = dayKey()): Progress {
  const data = (raw ?? {}) as Partial<Progress>;
  const valid = (list: unknown) =>
    (Object.keys(tasks) as Task[]).filter(
      (key) => Array.isArray(list) && list.includes(key),
    );
  return {
    day,
    today: data.day === day ? valid(data.today) : [],
    earned: valid(data.earned),
    days: Number.isSafeInteger(data.days) && data.days! > 0 ? data.days! : 0,
  };
}
export function advance(state: Progress, task: Task): Progress {
  if (state.today.includes(task)) return state;
  const today = [...state.today, task];
  return {
    ...state,
    today,
    earned: [...new Set([...state.earned, task])],
    days: state.days + Number(today.length === goal),
  };
}
