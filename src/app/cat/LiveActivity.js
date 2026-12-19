import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect, useState } from "react";
import { api, problem } from "@/lib/client.js";
import { limits, VERDICT_OPTIONS } from "@/lib/stories.js";
import Link from "@/components/AppLink.js";
import { useList } from "@/components/useList.js";
import {
  PenLine,
  MessageCircle,
  Crown,
  PawPrint,
  HideCat,
} from "@/components/CatIcons.js";
import styles from "./activity.module.css";
const tabs = [
  ["mine", "داستان‌های من", PenLine, "stories"],
  ["comments", "نظرهای من", MessageCircle, "comments"],
  ["voted", "رأی‌های من", PawPrint, "votes"],
  ["received", "لایک دریافتی", Crown, "likes"],
];
export function LiveActivity() {
  const [scope, choose] = useState("mine");
  const [counts, stats] = useState();
  const [failed, fail] = useState(false);
  const [version, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    function read() {
      api("me/stats")
        .then((data) => {
          if (active) {
            stats(data);
            fail(false);
          }
        })
        .catch(() => {
          if (active) fail(true);
        });
    }
    read();
    window.addEventListener("focus", read);
    return () => {
      active = false;
      window.removeEventListener("focus", read);
    };
  }, [version]);
  return html`<section className=${styles.panel} aria-label="فعالیت‌های من">
      <header>
        <h2 className="font-bold text-lg">فعالیت‌های من</h2>
        <button
          className="cat-secondary"
          aria-pressed=${scope === "liked"}
          onClick=${() => choose("liked")}
        >
          لایک‌های من
        </button>
      </header>
      <div className=${styles.stats}>
        ${tabs.map(
          ([value, label, Icon, field]) =>
            html`<button
            key=${value}
            aria-pressed=${scope === value}
            onClick=${() => choose(value)}
          >
            <${Icon} size=${34} />
            <b>${counts?.[field].toLocaleString("fa-IR") ?? "–"}</b>
            <span>${label}</span>
          </button>`,
        )}
      </div>
      ${
        failed &&
        html`<button onClick=${() => refresh((n) => n + 1)}>
          آمار دریافت نشد. تلاش دوباره
        </button>`
      }
      ${
        scope === "received"
          ? html`<p className=${styles.hint}>
          مجموع لایک‌های دیگران روی داستان‌ها، نظرها و پاسخ‌های قابل مشاهدهٔ تو. لایک‌های خودت حساب نمی‌شن.
        </p>`
          : html`<${History}
          key=${scope + version}
          scope=${scope}
          changed=${() => refresh((n) => n + 1)}
        />`
      }
    </section>`;
}
function History({ scope, changed }) {
  const { items, controls } = useList(
    scope === "comments" ? "me/comments" : "stories?scope=" + scope,
  );
  const [editing, edit] = useState("");
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  async function commit(row, data) {
    const comment = "storyId" in row;
    if (
      !data &&
      !confirm(
        comment
          ? "این نظر حذف بشه؟ پاسخ‌ها هم از دید عموم پنهان می‌شن."
          : "این داستان حذف بشه؟ نظرها هم از دید عموم پنهان می‌شن.",
      )
    )
      return;
    const anonymous = row.anonymous || !!data?.has("anonymous");
    if (
      data &&
      anonymous &&
      !row.anonymous &&
      !confirm("نامت برای همیشه از این نوشته برداشته بشه؟")
    )
      return;
    wait(true);
    warn("");
    try {
      const body = data
        ? {
            anonymous,
            ...(comment
              ? { text: data.get("text") }
              : { title: data.get("title"), body: data.get("text") }),
          }
        : undefined;
      await api(
        (comment ? "comments/" : "stories/") + row.id,
        data ? "PUT" : "DELETE",
        body,
      );
      changed();
    } catch (e) {
      warn(problem(e));
    } finally {
      wait(false);
    }
  }
  return html`<${Fragment}>
      ${items.map(
        (row) =>
          html`<article key=${row.id} className=${styles.entry}>
          ${
            editing === row.id
              ? html`<form
              onSubmit=${(e) => {
                e.preventDefault();
                commit(row, new FormData(e.currentTarget));
              }}
            >
              <fieldset disabled=${busy}>
                ${
                  "title" in row &&
                  html`<label>
                    عنوان داستان
                    <input
                      required
                      name="title"
                      defaultValue=${row.title}
                      maxLength=${limits.title}
                    />
                  </label>`
                }
                <label>
                  متن نوشته
                  <textarea
                    required
                    name="text"
                    defaultValue=${"text" in row ? row.text : row.body}
                    maxLength=${"text" in row ? limits.comment : limits.body}
                  />
                </label>
                ${
                  row.anonymous
                    ? html`<p>این نوشته ناشناس می‌مونه.</p>`
                    : html`<label>
                    <input type="checkbox" name="anonymous" /> نامم برای همیشه از این نوشته برداشته بشه
                  </label>`
                }
                <div>
                  <button>ذخیرهٔ نوشته</button>
                  <button type="button" onClick=${() => edit("")}>
                    انصراف
                  </button>
                </div>
              </fieldset>
            </form>`
              : html`<${Fragment}>
              <${Link}
                href=${"/stories/" + ("storyId" in row ? row.storyId : row.id)}
              >
                ${"text" in row ? row.text : row.title}
              <//>
              ${
                scope === "voted" &&
                "poll" in row &&
                html`<p>
                  ${VERDICT_OPTIONS.find((v) => v.key === row.poll.mine)?.label}
                </p>`
              }
              ${
                row.isMine &&
                html`<div>
                  ${row.anonymous && html`<small>ناشناس</small>`}
                  <button disabled=${busy} onClick=${() => edit(row.id)}>
                    <${PenLine} />
                    ویرایش
                  </button>
                  <button disabled=${busy} onClick=${() => commit(row)}>
                    <${HideCat} />
                    حذف
                  </button>
                </div>`
              }
            <//>`
          }
        </article>`,
      )}
      ${error && html`<p role="alert">${error}</p>`}
      ${controls}
    <//>`;
}
