import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect, useRef, useState } from "react";
import { pathname } from "@/lib/routes.js";
import { api, connected, problem } from "@/lib/client.js";
import { AlertCat, MessageCircle, ReplyCat, X } from "./CatIcons.js";
import { VoteCat } from "./CatReaction.js";
import { PixelCat } from "./PixelCat.js";
const label = {
  comment: "نظر تازه روی داستانت",
  reply: "پاسخ تازه به نظرت",
  like: "لایک تازه",
};
export function Inbox() {
  const dialog = useRef(null);
  const [items, set] = useState([]);
  const [error, warn] = useState("");
  const [loading, wait] = useState(connected);
  const [version, refresh] = useState(0);

  useEffect(() => {
    if (!connected) return;
    const abort = new AbortController();
    let sequence = 0;
    async function read() {
      const n = ++sequence;
      try {
        const result = await api("me/notifications");
        if (!abort.signal.aborted && n === sequence) {
          set(result.items);
          warn("");
        }
      } catch (e) {
        if (!abort.signal.aborted && n === sequence) warn(problem(e));
      } finally {
        if (!abort.signal.aborted && n === sequence) wait(false);
      }
    }
    read();
    const timer = setInterval(() => {
      if (!document.hidden) read();
    }, 45000);
    window.addEventListener("focus", read);
    return () => {
      abort.abort();
      clearInterval(timer);
      window.removeEventListener("focus", read);
    };
  }, [pathname, version]);
  const unread = items.filter((n) => !n.seen);
  async function mark(ids) {
    try {
      await api("me/notifications/read", "PUT", { ids });
      set((old) =>
        old.map((n) => (ids.includes(n.id) ? { ...n, seen: true } : n)),
      );
      refresh((v) => v + 1);
    } catch (e) {
      warn(problem(e));
    }
  }
  return html`<${Fragment}>
      <button
        className="relative grid size-10 place-items-center rounded-full bg-[var(--bg-soft)]"
        aria-label=${
          "اعلان‌ها، " + unread.length.toLocaleString("fa-IR") + " خوانده‌نشده"
        }
        onClick=${() => {
          dialog.current?.showModal();
          refresh((v) => v + 1);
        }}
      >
        <${AlertCat} size=${28} />
        ${
          !!unread.length &&
          html`<span className="absolute -top-1 -right-1 rounded-full bg-[#ad2b47] text-white text-xs px-1.5">
            ${unread.length.toLocaleString("fa-IR")}
          </span>`
        }
      </button>
      <dialog
        ref=${dialog}
        aria-label="اعلان‌های من"
        className="m-auto w-[min(92vw,420px)] max-h-[76dvh] rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)] text-[var(--text-main)] p-4 backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold flex items-center gap-2">
            <${AlertCat} size=${32} />
            اعلان‌های من
          </h2>
          <button
            aria-label="بستن اعلان‌ها"
            onClick=${() => dialog.current?.close()}
          >
            <${X} size=${32} />
          </button>
        </div>
        ${
          error &&
          html`<p role="alert">
            ${error}${" "}
            <button className="underline" onClick=${() => refresh((v) => v + 1)}>
              تلاش دوباره
            </button>
          </p>`
        }
        ${
          loading
            ? "در حال دریافت…"
            : !items.length && !error
              ? html`<div className="grid justify-items-center text-center gap-3 p-4 text-sm leading-7">
            <${PixelCat} seed="inbox" size=${66} />
            ${
              connected
                ? "هنوز اعلانی نداری. وقتی کسی برات نظر، پاسخ یا لایک بذاره اینجا می‌بینی."
                : "این نسخه نمایشی و تک‌کاربره‌ست. اعلان نظر، پاسخ و لایک در نسخهٔ متصل به سرور فعاله."
            }
          </div>`
              : null
        }
        ${
          !!unread.length &&
          html`<button
            className="cat-secondary mb-2"
            onClick=${() => mark(unread.map((n) => n.id))}
          >
            همه رو خوندم
          </button>`
        }
        ${items.map(
          (n) =>
            html`<button
            key=${n.id}
            className=${
              "flex items-center gap-3 w-full rounded-2xl p-3 text-start my-1 text-sm " +
              (!n.seen ? "bg-[var(--bg-soft)]" : "")
            }
            onClick=${async () => {
              if (!n.seen) await mark([n.id]);
              location.assign(
                "/stories/" + n.storyId + (n.discussion ? "#discussion" : ""),
              );
            }}
          >
            ${
              n.kind === "like"
                ? html`<${VoteCat} mood="agree" />`
                : n.kind === "reply"
                  ? html`<${ReplyCat} size=${32} />`
                  : html`<${MessageCircle} size=${32} />`
            }
            <span className="grid gap-1 min-w-0">
              <strong className=${!n.seen ? "text-[var(--accent-primary)]" : ""}>
                ${label[n.kind]}
              </strong>
              <span className="truncate">${n.title}</span>
              <small>${new Date(n.createdAt).toLocaleString("fa-IR")}</small>
            </span>
          </button>`,
        )}
        ${!!items.length && html`<small>تا ۳۰ اعلان آخر از ۳۰ روز گذشته</small>`}
      </dialog>
    <//>`;
}
