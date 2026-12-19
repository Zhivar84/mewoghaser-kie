import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect, useState } from "react";
import Link from "@/components/AppLink.js";
import {
  PenLine,
  MessageCircle,
  Crown,
  PawPrint,
  ShieldCheck,
  ArrowLeft,
  HideCat,
} from "@/components/CatIcons.js";
import { readActivity, changeWriting } from "@/components/activity.js";
import { limits } from "@/lib/stories.js";
import styles from "./activity.module.css";
const sections = [
  ["stories", "داستان‌های من", PenLine, "هنوز داستانی با این پیشی ننوشتی."],
  ["comments", "نظرهای من", MessageCircle, "نظرها و پاسخ‌هات اینجا جمع می‌شن."],
  ["votes", "رأی‌های من", PawPrint, "به یه داستان رأی بده تا اینجا ببینیش."],
  ["likes", "لایک دریافتی", Crown, "هنوز نوشته‌ای از این پیشی لایک نگرفته."],
];
export function Activity({ owner, name }) {
  const [active, select] = useState("stories");
  const [data, setData] = useState();
  const [status, notify] = useState("");
  const [version, refresh] = useState(0);
  useEffect(() => {
    function load() {
      try {
        setData(readActivity(owner));
      } catch {
        setData(undefined);
        notify(
          "خوندن فعالیت‌ها ممکن نیست. دسترسی مرورگر به حافظه رو بررسی کن.",
        );
      }
    }
    load();
    window.addEventListener("storage", load);
    window.addEventListener("pageshow", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("pageshow", load);
    };
  }, [owner, version]);
  const current = sections.find(([key]) => key === active);
  return html`<section className=${styles.panel} aria-label="فعالیت‌های من">
      <header>
        <h1>
          پیشی من <bdi>${name || "گربهٔ ناشناس"}</bdi>
        </h1>
        <a href="#customize">
          <${ShieldCheck} size=${26} />
          پروفایل و حریم خصوصی
        </a>
      </header>
      <div className=${styles.stats}>
        ${sections.map(
          ([key, label, Icon]) =>
            html`<button
            type="button"
            key=${key}
            aria-pressed=${key === active}
            onClick=${() => {
              select(key);
              notify("");
            }}
          >
            <${Icon} size=${34} />
            <b>${data ? data[key].length.toLocaleString("fa-IR") : "…"}</b>
            <span>${label}</span>
          </button>`,
        )}
      </div>
      <p className=${styles.hint}>
        ${
          active === "votes"
            ? "رأی‌های ثبت‌شده با این پروفایل در همین مرورگر."
            : active === "likes"
              ? "در نسخهٔ آزمایشی فقط لایک‌های محلی روی داستان‌ها و نظرهات شمرده می‌شن."
              : "فقط نوشته‌های این پروفایل در همین تب. با بستن تب، نوشته‌ها از دسترس خارج می‌شن."
        }
      </p>
      <p role="status">${status}</p>
      ${
        data &&
        !data[active].length &&
        html`<div className=${styles.empty}>
          <span>${current[3]}</span>
          <${Link} href=${active === "stories" ? "/submit" : "/"}>
            ${active === "stories" ? "نوشتن داستان" : "دیدن داستان‌ها"}
            <${ArrowLeft} size=${24} />
          <//>
        </div>`
      }
      ${data?.[active].map(
        (item) =>
          html`<${Entry}
          key=${active + ":" + item.storyId + ":" + item.noteIndex}
          item=${item}
          canEdit=${active === "stories" || active === "comments"}
          onChange=${(edit) => {
            try {
              changeWriting(owner, item, edit);
              refresh((v) => v + 1);
              notify(edit ? "تغییرات ذخیره شد." : "نوشته حذف شد.");
              return true;
            } catch {
              notify("تغییر ذخیره نشد. صفحه رو دوباره بررسی کن.");
              return false;
            }
          }}
        />`,
      )}
    </section>`;
}
function Entry({ item, canEdit, onChange }) {
  const [mode, setMode] = useState("read");
  const note = item.noteIndex !== undefined;
  return html`<article className=${styles.entry}>
      ${
        mode === "edit"
          ? html`<form
          onSubmit=${(e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            const title = note
              ? item.title
              : String(values.get("title")).trim();
            const text = String(values.get("text")).trim();
            if (!title || !text) {
              const field = e.currentTarget.elements.namedItem(
                !title ? "title" : "text",
              );
              field.setCustomValidity("متن خالیه.");
              field.reportValidity();
              return;
            }
            if (onChange({ title, text, anonymous: values.has("anonymous") }))
              setMode("read");
          }}
        >
          ${
            !note &&
            html`<label>
              عنوان داستان
              <input
                required
                name="title"
                defaultValue=${item.title}
                maxLength=${limits.title}
                onInput=${(e) => e.currentTarget.setCustomValidity("")}
              />
            </label>`
          }
          <label>
            ${note ? "متن نظر" : "متن داستان"}
            <textarea
              required
              name="text"
              defaultValue=${item.text}
              maxLength=${note ? limits.comment : limits.body}
              onInput=${(e) => e.currentTarget.setCustomValidity("")}
            />
          </label>
          <label>
            <input
              name="anonymous"
              type="checkbox"
              defaultChecked=${item.anonymous}
            />${" "}
            نمایش ناشناس
          </label>
          <div>
            <button type="submit">ذخیرهٔ نوشته</button>
            <button type="button" onClick=${() => setMode("read")}>
              انصراف
            </button>
          </div>
        </form>`
          : html`<${Fragment}>
          <${Link}
            href=${item.local ? "/#" + item.storyId : "/stories/" + item.storyId}
          >
            ${item.title}
            <${ArrowLeft} size=${24} />
          <//>
          ${item.anonymous && html`<small>ناشناس</small>`}
          <p>${item.text}</p>
          ${
            canEdit &&
            (mode === "remove"
              ? html`<div>
                <span>
                  ${
                    note
                      ? "نظر حذف بشه؟ پاسخ‌ها باقی می‌مونن."
                      : "داستان و گفت‌وگوهاش از این تب حذف بشن؟"
                  }
                </span>
                <button onClick=${() => onChange()}>تأیید حذف</button>
                <button onClick=${() => setMode("read")}>انصراف</button>
              </div>`
              : html`<div>
                <button onClick=${() => setMode("edit")}>
                  <${PenLine} />
                  ویرایش
                </button>
                <button onClick=${() => setMode("remove")}>
                  <${HideCat} />
                  حذف
                </button>
              </div>`)
          }
        <//>`
      }
    </article>`;
}
