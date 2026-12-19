import { html } from "htm/react";
import { Fragment } from "react";
import { connected, problem } from "@/lib/client.js";
import { Wardrobe } from "./Wardrobe.js";
import { isOutfit } from "@/lib/rewards.js";
import { Account } from "./Account.js";
import { LiveActivity } from "./LiveActivity.js";
import { Rewards } from "@/components/Rewards.js";
import { limits } from "@/lib/stories.js";
import { useState, useRef, useEffect } from "react";
import { useCat, saveCat, coats, extras } from "@/components/catProfile.js";
import { Mascot } from "@/components/Companion.js";
import { PawPrint } from "@/components/CatIcons.js";
import { welcomeDestination } from "@/components/FirstVisit.js";
import { CommunityRules } from "@/components/CommunityRules.js";
import { Activity } from "./Activity.js";
import styles from "./room.module.css";
export default function Room() {
  const [progress, setProgress] = useState();
  const saved = useCat();
  const [destination, setDestination] = useState(null);
  useEffect(() => {
    const path = welcomeDestination();
    if (path) setDestination(path);
  }, []);
  const [draft, edit] = useState(null);
  const cat = draft ?? saved;
  const [saving, setSaving] = useState(false);
  const [status, message] = useState("");
  const [pose, act] = useState("rest");
  const [hits, score] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function play(action) {
    clearTimeout(timer.current);
    act(action);
    if (action === "jump") score((x) => x + 1);
    timer.current = window.setTimeout(() => act("rest"), 1150);
  }
  function change(values) {
    edit({ ...cat, ...values });
    message("");
  }
  function wear(item) {
    const other = item === "کلاه" ? "تاج" : item === "تاج" ? "کلاه" : "";
    const next = cat.extras.filter(
      (x) => x !== item && x !== other && !(isOutfit(item) && isOutfit(x)),
    );
    change({ extras: cat.extras.includes(item) ? next : [...next, item] });
  }
  return html`<${Fragment}>
      <div
        className=${styles.room}
        id="customize"
        style=${{ scrollMarginTop: 100 }}
      >
        ${
          destination &&
          html`<header className=${styles.welcome}>
            <div>
              <h1 className="text-xl font-bold">به «میوقصر کیه» خوش اومدی!</h1>
              <p>توی «پیشی من» می‌تونی با یه اسم مستعار پروفایل بسازی.</p>
              <p>
                مسئولیت اطلاعاتی که منتشر می‌کنی با خودته. مشخصات شخصی خودت و بقیه رو ننویس.
              </p>
            </div>
            <button onClick=${() => window.location.replace(destination)}>
              ادامه بدون پروفایل
            </button>
          </header>`
        }
        <section className=${styles.preview}>
          ${
            !destination &&
            (connected || !saved.profileId) &&
            html`<h1 className="text-xl font-bold mb-4">پیشی من</h1>`
          }
          <div className=${styles.stage}>
            <b>
              <bdi>${cat.name.trim() || "پیشی"}</bdi>
            </b>
            <button
              aria-label="ناز کردن پیشی"
              className=${styles.cat}
              data-action=${pose}
              onClick=${() => play("love")}
            >
              <${Mascot} key=${hits} cat=${cat} pose=${pose} />
            </button>
            <button
              className=${styles.ball}
              aria-label="بازی با توپ"
              onClick=${() => play("jump")}
              style=${{ left: [10, 75, 18, 68, 43][hits % 5] + "%" }}
            >
              <svg
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                aria-hidden="true"
              >
                <path
                  fill="#b33358"
                  d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"
                />
                <path fill="#ff8395" d="M5 3h6v2h2v5h-2v2H5v-2H3V5h2z" />
                <path fill="#ffe5ab" d="M3 9h3V7h3V5h3v2h-2v2H7v2H3z" />
              </svg>
            </button>
          </div>
          <p className="text-sm leading-7 mt-3">
            پیشی رو ناز کن یا برای بازی روی توپ بزن.
          </p>
          <p
            aria-live="polite"
            className="text-sm text-[var(--accent-primary)]"
          >
            ${hits > 0 && hits.toLocaleString("fa-IR") + " بار پرید!"}
          </p>
          ${
            !destination &&
            progress &&
            (connected || saved.profileId) &&
            html`<${Wardrobe}
              state=${progress}
              cat=${cat}
              wear=${(item) => {
                wear(item);
                play("love");
              }}
            />`
          }
          <${CommunityRules} expanded=${!!destination} />
        </section>
        <section>
          <label>
            نام مستعار پیشی (اختیاری)
            <input
              aria-describedby="cat-name-hint"
              maxLength=${limits.nickname}
              autoComplete="off"
              placeholder="مثلاً دارچین"
              value=${cat.name}
              onChange=${(e) => change({ name: e.target.value })}
            />
          </label>
          <small id="cat-name-hint" className="block leading-6">
            اسم واقعی‌ت رو ننویس. این اسم کنار داستان‌ها، نظرها و پاسخ‌های این پروفایل میاد مگر اینکه ناشناس بنویسی. اگه تغییرش بدی، نوشته‌های قبلی هم با اسم تازه نشون داده می‌شن. اگه خالی بذاری، «گربهٔ ناشناس» دیده می‌شه.
          </small>
          <fieldset>
            <legend>رنگ و طرح</legend>
            ${coats.map(
              ([title, color], i) =>
                html`<button
                key=${title}
                aria-pressed=${cat.coat === i}
                onClick=${() => change({ coat: i })}
              >
                <span
                  style=${{
                    background:
                      i === 4
                        ? "linear-gradient(120deg,#ffb55e 33%,#fff 33% 66%,#655569 66%)"
                        : i === 5
                          ? "repeating-linear-gradient(45deg,#e6bb96 0 4px,#7a4846 4px 7px)"
                          : color,
                  }}
                />
                ${title}
              </button>`,
            )}
          </fieldset>
          <fieldset>
            <legend>وسایل پیشی</legend>
            ${extras.map(
              (x) =>
                html`<button
                key=${x}
                aria-pressed=${cat.extras.includes(x)}
                onClick=${() => wear(x)}
              >
                ${x}
              </button>`,
            )}
          </fieldset>
          <label className="flex items-center gap-2 my-4 text-sm">
            <input
              type="checkbox"
              checked=${cat.anonymous ?? false}
              onChange=${(e) => change({ anonymous: e.target.checked })}
            />
            نوشته‌های جدیدم پیش‌فرض ناشناس باشن
          </label>
          <label className="flex items-center gap-2 my-4 text-sm">
            <input
              type="checkbox"
              checked=${cat.avatar}
              onChange=${(e) => change({ avatar: e.target.checked })}
            />
            آواتار نظرها و پاسخ‌های با نامم همین پیشی باشه
          </label>
          <button
            className=${styles.save}
            disabled=${saving}
            onClick=${async () => {
              setSaving(true);
              try {
                await saveCat({ ...cat, name: cat.name.trim() });
                if (destination) {
                  window.location.replace(destination);
                  return;
                }
                edit(null);
                message(
                  connected
                    ? "پروفایل ذخیره شد."
                    : "تغییرات روی این دستگاه ذخیره شد.",
                );
                play("love");
              } catch (e) {
                message(connected ? problem(e) : "مرورگر اجازهٔ ذخیره نمی‌ده.");
              } finally {
                setSaving(false);
              }
            }}
          >
            <${PawPrint} />
            ${destination ? "ذخیرهٔ پیشی و ادامه" : "ذخیرهٔ تغییرات"}
          </button>
          <p role="status" className="text-sm mt-2">
            ${status}
          </p>
        </section>
      </div>
      ${
        !destination &&
        connected &&
        html`<${Fragment}>
          <${LiveActivity} />
          <${Rewards} owner="current" full onProgress=${setProgress} />
        <//>`
      }
      ${
        connected &&
        html`<${Account} key=${String(!!destination)} welcome=${!!destination} />`
      }
      ${
        !destination &&
        !connected &&
        saved.profileId &&
        html`<${Fragment}>
          <${Activity}
            key=${saved.profileId}
            owner=${saved.profileId}
            name=${saved.name}
          />
          <${Rewards}
            onProgress=${setProgress}
            full
            owner=${saved.profileId}
            key=${"medals" + saved.profileId}
          />
        <//>`
      }
    <//>`;
}
