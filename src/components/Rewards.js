import { html } from "htm/react";
import { Fragment } from "react";
import { api, connected } from "@/lib/client.js";
import { useEffect, useState } from "react";
import { rank, tasks, goal } from "@/lib/rewards.js";
import { loadRewards, reactionEvent, rewardsKey } from "./rewardEvents.js";
import { readActivity } from "./activity.js";
import {
  Bookmark,
  Crown,
  Flame,
  MessageCircle,
  PawPrint,
  PenLine,
  CheckCircle,
} from "./CatIcons.js";
import Link from "./AppLink.js";
import styles from "./Rewards.module.css";
const fa = (n) => n.toLocaleString("fa-IR");
export function Rewards({ owner, full = false, onProgress }) {
  const [state, setState] = useState();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (connected) {
      let version = 0;
      const syncRemote = () => {
        const request = ++version;
        api("me/progress")
          .then((next) => {
            if (request === version) {
              setState(next);
              setFailed(false);
            }
          })
          .catch(() => {
            if (request === version) setFailed(true);
          });
      };
      syncRemote();
      const events = [reactionEvent, "pageshow", "focus"];
      events.forEach((e) => window.addEventListener(e, syncRemote));
      const tick = setInterval(() => {
        if (!document.hidden) syncRemote();
      }, 60000);
      return () => {
        version++;
        clearInterval(tick);
        events.forEach((e) => window.removeEventListener(e, syncRemote));
      };
    }
    let timer;
    function sync() {
      clearTimeout(timer);
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = window.setTimeout(
        sync,
        Math.max(100, midnight.getTime() - Date.now() + 50),
      );
      try {
        const next = loadRewards(owner);
        if (full) {
          // Historical records have no timestamp. Award medals without guessing the day.
          const activity = readActivity(owner);
          const previous = [];
          if (activity.stories.length) previous.push("story");
          if (activity.comments.length) previous.push("comment");
          if (activity.votes.length) previous.push("vote");
          if (previous.some((t) => !next.earned.includes(t))) {
            next.earned = [...new Set([...next.earned, ...previous])];
            localStorage.setItem(rewardsKey(owner), JSON.stringify(next));
          }
        }
        setState(next);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }
    sync();
    const events = [reactionEvent, "pageshow", "focus", "storage"];
    events.forEach((e) => window.addEventListener(e, sync));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, sync));
    };
  }, [owner, full]);
  useEffect(() => {
    if (state) onProgress?.(state);
  }, [state, onProgress]);
  const ready = !!state && !failed;
  useEffect(() => {
    if (full && ready && window.location.hash === "#medals") {
      document.getElementById("medals")?.scrollIntoView();
    }
  }, [full, ready]);
  if (failed)
    return html`<p role="status">دسترسی به مدال‌ها در این مرورگر ممکن نیست.</p>`;
  if (!state) return null;
  const { today, earned, days } = state;
  const { xp, level } = rank(state);
  const done = today.length >= goal;
  const medals = [
    [PawPrint, "داور کوچولو", "اولین رأی", earned.includes("vote")],
    [Bookmark, "کلکسیونر", "ذخیرهٔ داستان", earned.includes("save")],
    [MessageCircle, "خوش‌صحبت", "اولین نظر", earned.includes("comment")],
    [PenLine, "قصه‌گو", "اولین داستان", earned.includes("story")],
    [Crown, "پیشی طلایی", "یک روز موفق", days >= 1],
    [Flame, "پیشی پیگیر", "سه روز موفق", days >= 3],
  ];
  return html`<section id="medals" className=${styles.box} aria-label="مأموریت روزانه">
      <div className=${styles.line}>
        <span aria-live="polite">
          ${done ? html`<${Crown} size=${26} />` : html`<${PawPrint} size=${24} />`}
          ${
            done
              ? "مأموریت امروز کامل شد!"
              : "مأموریت امروز · " + fa(today.length) + " از " + fa(goal)
          }
        </span>
        ${!full && html`<${Link} href="/cat#medals">مدال‌هام<//>`}
      </div>
      <p>
        ${
          done
            ? "فردا یه مأموریت تازه داری."
            : connected
              ? "تا نیمه‌شب تهران دو کار متفاوت از این فهرست انجام بده."
              : "تا نیمه‌شب دو کار متفاوت از این فهرست انجام بده."
        }
      </p>
      ${
        !full &&
        html`<${Link}
          className="inline-block text-xs font-bold mt-2 text-[var(--accent-primary)]"
          href="/cat#wardrobe"
        >
          سطح ${fa(level)} · ${fa(xp)} امتیاز · کمد پیشی
        <//>`
      }
      <ul className=${styles.tasks}>
        ${Object.keys(tasks).map(
          (t) =>
            html`<li key=${t} data-done=${today.includes(t)}>
            ${today.includes(t) && html`<${CheckCircle} size=${18} label="انجام شد" />`}
            ${tasks[t]}
          </li>`,
        )}
      </ul>
      ${
        full &&
        html`<${Fragment}>
          <div className=${styles.line}>
            <h2>
              مدال‌های من · ${fa(medals.filter((m) => m[3]).length)} از${" "}
              ${fa(medals.length)}
            </h2>
            <small>${fa(days)} روز موفق</small>
          </div>
          <ul className=${styles.shelf}>
            ${medals.map(
              ([Icon, name, hint, won]) =>
                html`<li key=${name} data-done=${won}>
                <div>
                  <${Icon} size=${34} />
                </div>
                <b>${name}</b>
                <small>${hint}</small>
                <span>${won ? "گرفتی!" : "قفل"}</span>
              </li>`,
            )}
          </ul>
          <p>
            ${
              connected
                ? "مدال‌ها در حسابت ذخیره می‌شن. شروع روز به وقت تهرانه."
                : "مدال‌ها و روزهای موفق فقط در همین مرورگر می‌مونن."
            }
          </p>
        <//>`
      }
    </section>`;
}
