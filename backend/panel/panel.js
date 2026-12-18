"use strict";
const byId = (id) => document.getElementById(id);
const labels = {
  pending: "گزارش باز",
  reviewed: "بررسی‌شده",
  profiles: "پروفایل",
  stories: "داستان",
  comments: "نظر و پاسخ",
  votes: "رأی",
};
const reasons = {
  privacy: "حریم خصوصی",
  spam: "هرزنامه",
  harassment: "آزار",
  other: "سایر",
};
let code = "",
  cursor = null,
  active = null;
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function lock() {
  active?.abort();
  active = null;
  code = "";
  cursor = null;
  byId("key").value = "";
  byId("stats").replaceChildren();
  byId("queue").replaceChildren();
  byId("status").textContent = "";
  byId("dashboard").hidden = byId("leave").hidden = true;
  byId("gate").hidden = false;
  byId("gate").querySelector("button").disabled = false;
}
byId("leave").onclick = lock;
window.addEventListener("pagehide", lock);
async function request(path, decision) {
  const response = await fetch("/panel/" + path, {
    method: decision ? "PUT" : "GET",
    headers: {
      Authorization: "Bearer " + code,
      ...(decision ? { "Content-Type": "application/json" } : {}),
    },
    body: decision ? JSON.stringify({ decision }) : undefined,
    signal: active.signal,
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}
function card(row) {
  const article = element("article", "");
  const kind = row.targetType === "story" ? "داستان" : "نظر";
  article.append(
    element(
      "small",
      [
        kind,
        reasons[row.reason],
        new Date(row.createdAt).toLocaleString("fa-IR"),
      ].join(" · "),
    ),
  );
  if (row.title) article.append(element("h3", row.title));
  article.append(element("p", row.body));
  const footer = element("footer", "");
  const dismiss = element("button", "رد گزارش");
  dismiss.onclick = () => load(false, row.id, "dismiss");
  footer.append(dismiss);
  if (row.hidden) footer.append(element("small", "قبلاً پنهان شده"));
  else {
    const hide = element("button", "پنهان کردن");
    hide.className = "primary";
    hide.onclick = () => {
      if (confirm("این " + kind + " و پاسخ‌هاش از دید همه پنهان بشن؟"))
        load(false, row.id, "hide");
    };
    footer.append(hide);
  }
  article.append(footer);
  return article;
}
function busy(value) {
  document
    .querySelectorAll("button:not(#leave)")
    .forEach((button) => (button.disabled = value));
}
async function load(append = false, id, decision) {
  if (active) return;
  const controller = new AbortController();
  active = controller;
  busy(true);
  const status = byId("status");
  status.textContent = "در حال دریافت…";
  let saved = false;
  try {
    if (id) {
      await request("reports/" + id, decision);
      if (controller.signal.aborted) return;
      saved = true;
    }
    const [stats, page] = await Promise.all([
      request("overview"),
      request(
        "reports" + (append ? "?cursor=" + encodeURIComponent(cursor) : ""),
      ),
    ]);
    if (controller.signal.aborted) return;
    byId("stats").replaceChildren(
      ...Object.entries(labels).map(([field, label]) => {
        const item = element("div", label);
        item.prepend(element("b", stats[field].toLocaleString("fa-IR")));
        return item;
      }),
    );
    const queue = byId("queue");
    if (!append) queue.replaceChildren();
    queue.append(...page.items.map(card));
    if (!queue.children.length)
      queue.append(element("p", "گزارش بازی نداریم."));
    cursor = page.nextCursor;
    byId("more").hidden = !cursor;
    byId("dashboard").hidden = byId("leave").hidden = false;
    byId("gate").hidden = true;
    status.textContent = saved ? "تصمیم ثبت شد." : "";
  } catch (error) {
    if (controller.signal.aborted) return;
    if (error.message === "401") {
      lock();
      status.textContent = "کد محلی معتبر نیست.";
    } else {
      if (!byId("gate").hidden) code = "";
      status.textContent = saved
        ? "تصمیم ثبت شد. فهرست رو تازه کن."
        : "ارتباط با سرویس مدیریت برقرار نشد. دوباره تلاش کن.";
    }
  } finally {
    if (active === controller) {
      active = null;
      busy(false);
    }
  }
}
byId("gate").onsubmit = (event) => {
  event.preventDefault();
  if (active) return;
  code = byId("key").value.trim();
  byId("key").value = "";
  load();
};
byId("reload").onclick = () => load();
byId("more").onclick = () => load(true);
