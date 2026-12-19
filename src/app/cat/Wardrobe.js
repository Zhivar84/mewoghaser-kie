import { html } from "htm/react";
import { useEffect } from "react";
import { rank, outfits, threshold } from "@/lib/rewards.js";
import { Mascot } from "@/components/Companion.js";
import { PawPrint } from "@/components/CatIcons.js";
import styles from "./wardrobe.module.css";
const fa = (value) => value.toLocaleString("fa-IR");
export function Wardrobe({ state, cat, wear }) {
  const { level, xp, start, next } = rank(state);
  useEffect(() => {
    if (location.hash === "#wardrobe" || location.hash === "#medals")
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return html`<section id="wardrobe" className=${styles.box} aria-label="کمد پیشی">
      <header>
        <h2>کمد پیشی</h2>
        <strong>
          <${PawPrint} size=${18} />
          سطح ${fa(level)}
        </strong>
      </header>
      <div
        className=${styles.track}
        role="progressbar"
        aria-label="امتیاز سطح"
        aria-valuemin=${start}
        aria-valuemax=${next}
        aria-valuenow=${xp}
      >
        <div style=${{ width: (100 * (xp - start)) / (next - start) + "%" }} />
      </div>
      <div className=${styles.caption}>
        <b dir="ltr">${fa(xp)} XP</b>
        <span>${fa(next - xp)} امتیاز تا سطح بعد</span>
      </div>
      <div className=${styles.rail}>
        ${outfits.map((item, i) => {
          const active = cat.extras.includes(item);
          const locked = level < i + 2;
          return html`<button
              key=${item}
              type="button"
              disabled=${locked}
              aria-pressed=${active}
              onClick=${() => wear(item)}
            >
              <${Mascot}
                pose=${active ? "love" : "rest"}
                cat=${{ ...cat, extras: [item] }}
              />
              <b>${item}</b>
              <small>
                ${
                  locked
                    ? fa(threshold(i + 2)) + " امتیاز"
                    : active
                      ? "درآوردن"
                      : "پوشیدن"
                }
              </small>
            </button>`;
        })}
      </div>
      <details>
        <summary>چطور امتیاز بگیرم؟</summary>
        اولین رأی، ذخیره، لایک، نظر و داستان هر کدوم ۱۰ امتیاز دارن. هر روز با دو نوع فعالیت متفاوت، ۲۰ امتیاز دیگه می‌گیری. برای نگه داشتن لباس، تغییرات رو ذخیره کن.
      </details>
    </section>`;
}
