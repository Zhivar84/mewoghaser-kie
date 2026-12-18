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
  selectView("reports");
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
    body: decision ? JSON.stringify(decision) : undefined,
    signal: active.signal,
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

let view = "reports",
  query = "";
const sections = {
  reports: [
    "گزارش‌های باز",
    "قدیمی‌ترین گزارش اول نمایش داده می‌شه. مسدودسازی نویسنده گزارش رو نمی‌بنده.",
  ],
  users: [
    "کاربران",
    "مسدودسازی فعالیت عمومی حساب رو متوقف می‌کنه. نوشته‌های قبلی جداگانه مدیریت می‌شن.",
    "نام مستعار یا شناسه",
  ],
  blocked: [
    "حساب‌های مسدود",
    "با رفع مسدودی، حساب دوباره می‌تونه فعالیت کنه.",
    "نام مستعار یا شناسه",
  ],
  content: [
    "داستان‌ها و نظرها",
    "پنهان کردن هر نوشته، پاسخ‌هاش رو هم از دید کاربرها خارج می‌کنه.",
    "عنوان یا متن",
  ],
  hidden: [
    "نوشته‌های پنهان‌شده",
    "بعد از بازگردانی، نوشته فقط وقتی دیده می‌شه که داستان و نظر بالادستی هم قابل مشاهده باشن.",
    "عنوان یا متن",
  ],
  history: [
    "سابقهٔ تصمیم‌ها",
    "آخرین تصمیم‌ها با زمان و شناسهٔ کوتاه حساب، نوشته یا گزارش نمایش داده می‌شن.",
  ],
};
function selectView(next) {
  view = next;
  cursor = null;
  query = byId("query").value = "";
  byId("queue").replaceChildren();
  byId("more").hidden = true;
  const [heading, hint, placeholder] = sections[view];
  byId("heading").textContent = heading;
  byId("hint").textContent = hint;
  byId("search").hidden = !placeholder;
  byId("query").placeholder = placeholder || "";
  document
    .querySelectorAll("[data-view]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === view)),
    );
}
document.querySelectorAll("[data-view]").forEach(
  (b) =>
    (b.onclick = () => {
      selectView(b.dataset.view);
      load();
    }),
);
byId("search").onsubmit = (e) => {
  e.preventDefault();
  if (active) return;
  query = byId("query").value.trim();
  cursor = null;
  byId("queue").replaceChildren();
  byId("more").hidden = true;
  load();
};
selectView(view);
function action(label, onclick, primary = false) {
  const btn = element("button", label);
  btn.onclick = onclick;
  if (primary) btn.className = "primary";
  return btn;
}
function blockButton(row, user) {
  const path = user ? "users/" + row.id : "authors/" + row.targetId;
  const who = user ? "حساب " + row.id.slice(0, 8) : "نویسندهٔ این نوشته";
  return action(
    row.blocked ? "رفع مسدودی" : user ? "مسدود کردن" : "مسدود کردن نویسنده",
    () => {
      if (row.blocked) {
        if (confirm("مسدودی " + who + " برداشته بشه؟"))
          load(false, path, { blocked: false });
      } else {
        const reason = prompt(
          "برای مسدود کردن " +
            who +
            " دلیل رو تا ۱۶۰ حرف و بدون اطلاعات شخصی بنویس.",
        )?.trim();
        if (!reason) return;
        if (reason.length > 160) {
          byId("status").textContent = "دلیل باید حداکثر ۱۶۰ حرف باشه.";
          return;
        }
        load(false, path, { blocked: true, reason });
      }
    },
  );
}
const actions = {
  block: "مسدودسازی حساب",
  unblock: "رفع مسدودی حساب",
  hide: "پنهان کردن نوشته",
  restore: "بازگردانی نوشته",
  dismiss: "رد گزارش",
};
const date = (value) => new Date(value).toLocaleString("fa-IR");
function card(row) {
  const article = element("article", "");
  const footer = element("footer", "");
  if (view === "history") {
    article.append(
      element("small", date(row.createdAt)),
      element("h3", actions[row.action] + " · " + row.target),
    );
    return article;
  }
  if (view === "users" || view === "blocked") {
    article.append(
      element(
        "small",
        row.id.slice(0, 8) +
          " · " +
          (row.blocked ? "مسدود از " + date(row.blockedAt) : "فعال"),
      ),
      element("h3", row.nickname || "بدون نام مستعار"),
    );
    if (row.reason) article.append(element("p", row.reason));
    footer.append(blockButton(row, true));
  } else {
    const kind = row.targetType === "story" ? "داستان" : "نظر";
    article.append(
      element(
        "small",
        [
          kind,
          reasons[row.reason],
          date(row.createdAt),
          row.blocked ? "نویسنده مسدود است" : "",
        ]
          .filter(Boolean)
          .join(" · "),
      ),
    );
    if (row.title) article.append(element("h3", row.title));
    article.append(element("p", row.body));
    if (!row.removed) footer.append(blockButton(row, false));
    if (view === "reports") {
      footer.append(
        action("رد گزارش", () =>
          load(false, "reports/" + row.id, { decision: "dismiss" }),
        ),
      );
    }
    if (view === "reports" && row.hidden)
      footer.append(
        element("small", row.removed ? "حذف شده" : "قبلاً پنهان شده"),
      );
    else
      footer.append(
        action(
          row.hidden ? "بازگردانی" : "پنهان کردن",
          () => {
            if (
              !confirm(
                row.hidden
                  ? "این نوشته بازگردانی بشه؟"
                  : "این " + kind + " و پاسخ‌هاش پنهان بشن؟",
              )
            )
              return;
            if (view === "reports")
              load(false, "reports/" + row.id, { decision: "hide" });
            else load(false, "content/" + row.id, { hidden: !row.hidden });
          },
          true,
        ),
      );
  }
  article.append(footer);
  return article;
}
function busy(value) {
  document
    .querySelectorAll("button:not(#leave),#query")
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
      await request(id, decision);
      if (controller.signal.aborted) return;
      saved = true;
    }
    const [stats, page] = await Promise.all([
      request("overview"),
      request(
        view +
          "?" +
          new URLSearchParams({
            ...(query ? { q: query } : {}),
            ...(append ? { cursor } : {}),
          }),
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
      queue.append(
        element(
          "p",
          view === "reports" ? "گزارش بازی نداریم." : "موردی پیدا نشد.",
        ),
      );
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
