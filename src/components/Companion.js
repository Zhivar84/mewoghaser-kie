import { html } from "htm/react";
import { Fragment } from "react";
import { Outfit } from "./Outfit.js";
import { isOutfit } from "@/lib/rewards.js";
import { readStored } from "./readStored.js";
import { useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider.js";
import { PawPrint } from "./CatIcons.js";
import { coats, useCat } from "./catProfile.js";
import styles from "./Companion.module.css";
const preference = "mewoghaser-kie:hide-companion";
import { reactionEvent } from "./rewardEvents.js";
const reactions = {
  vote: ["jump", "میو! رأیت ثبت شد."],
  save: ["rest", "گذاشتمش توی ذخیره‌ها!"],
  like: ["love", "یه قلب از طرف تو!"],
  dislike: ["rest", "میو، سلیقه‌ها فرق دارن."],
  comment: ["write", "صدات به جمع رسید!"],
  story: ["love", "قصه‌گو شدی!"],
  complete: ["jump", "آفرین! مأموریت امروز تموم شد!"],
};
export function Mascot({ pose, night = false, cat }) {
  const [, fur, stripe] = coats[cat.coat];
  const has = (item) => cat.extras.includes(item);
  const outfit = cat.extras.find(isOutfit);
  const cap = has("کلاه");
  const crown = has("تاج");
  const asleep = pose === "sleep";
  const happy = pose === "love" || pose === "jump";
  return html`<svg
      viewBox="0 0 40 36"
      aria-hidden="true"
      fill="#452538"
      shapeRendering="crispEdges"
    >
      <ellipse cx="20" cy="33" rx="14" ry="1.5" opacity=".22" />
      <g className=${styles.motion}>
        <g transform=${asleep ? "translate(0 6)" : "translate(0 0)"}>
          <g className=${styles.tail}>
            <path d="M25 25h5v-2h1v-8h2v-2h4v2h1v4h-3v6h-2v3h-8z" />
            <path fill=${fur} d="M26 26h5v-2h1v-8h2v-2h2v2h1v2h-3v6h-2v3h-6z" />
            <path fill=${stripe} d="M32 20h2v2h-2z" />
          </g>
          <path d="M10 19h15v3h3v2h2v5H7v-6h3z" />
          <path fill=${fur} d="M10 21h14v2h3v2h2v3H8v-4h2z" />
          <path fill="#fff1d2" d="M12 21h8v7h-8z" />
          ${
            cat.coat === 5 &&
            html`<path fill=${stripe} d="M22 22h2v4h-2zm4 2h2v3h-2z" />`
          }
          ${
            !asleep &&
            [8, 16, 24].map(
              (x, i) =>
                html`<g key=${x} className=${i === 1 ? styles.stepB : styles.stepA}>
                <path d=${`M${x} 27h6v5h-7v-3h1z`} />
                <rect x=${x} y="28" width="5" height="3" fill="#fff1d2" />
              </g>`,
            )
          }
          <g
            className=${styles.head}
            transform=${asleep ? "translate(0 4)" : undefined}
          >
            <path d="M5 6h4v2h3v2h8V8h3V6h4v10h2v5h-2v2h-4v2H9v-2H5v-2H3v-5h2z" />
            <path
              fill=${fur}
              d="M6 8h2v1h3v2h10V9h3V8h2v9h2v3h-2v2h-4v2H10v-2H6v-2H4v-3h2z"
            />
            ${
              cat.coat === 4 &&
              html`<${Fragment}>
                <path fill=${stripe} d="M6 8h2v1h3v2h3v6h-3v2H5v-2h1z" />
                <path fill="#655569" d="M21 11V9h3V8h2v9h-3v-2h-4v-4z" />
              <//>`
            }
            ${
              cat.coat === 5 &&
              html`<path
                fill=${stripe}
                d="M6 14h4v1H6zm16 0h4v1h-4zM4 17h3v1H4zm21 0h3v1h-3z"
              />`
            }
            <path fill=${stripe} d="M12 11h2v3h-2zm3 0h2v4h-2zm3 0h2v3h-2z" />
            <path
              fill="#ff8090"
              d="M7 10h2v2H7zm16 0h2v2h-2zM6 19h4v2H6zm16 0h4v2h-4z"
            />
            <path fill="#fff4dd" d="M11 20h2v-2h6v2h2v3H11z" />
            <path
              fill=${cat.coat === 2 ? "#ffdf78" : undefined}
              className=${styles.eyes}
              d=${
                asleep
                  ? "M8 18h5v1H8zm11 0h5v1h-5z"
                  : happy
                    ? "M8 18v-2h1v-1h3v1h1v2h-1v-1H9v1zm11 0v-2h1v-1h3v1h1v2h-1v-1h-3v1z"
                    : "M9 16h3v3H9zm11 0h3v3h-3z"
              }
            />
            <path d="M15 19h2v2h-2zm-2 2h2v1h-2zm4 0h2v1h-2zM1 18h5v1H1zm25 0h5v1h-5z" />
            ${
              has("عینک") &&
              html`<path
                stroke=${cat.coat === 2 ? "#ffcf50" : "#452538"}
                strokeWidth="1.3"
                fill="none"
                d="M6 15h8v5H6zm12 0h8v5h-8zm-4 2h4"
              />`
            }
            ${
              outfit &&
              html`<g data-outfit=${outfit}>
                <${Outfit} name=${outfit} />
              </g>`
            }
            ${
              has("پاپیون") &&
              html`<path
                stroke="#562034"
                fill="#ff5475"
                d="M10 23h3v1h6v-1h3v5h-3v-1h-6v1h-3z"
              />`
            }
            ${
              crown &&
              html`<path
                stroke="#743e21"
                fill="#ffce39"
                d="M10 10V4l4 2 2-5 2 5 4-2v6z"
              />`
            }
            ${
              cap &&
              html`<path
                stroke="#452538"
                fill="#58c9b4"
                d="M6 11V8h4V5h3V3h8v2h2v4h4v2z"
              />`
            }
            ${
              night &&
              !cap &&
              !crown &&
              html`<g stroke="#452538" strokeWidth="1">
                <path fill="#9582e0" d="M8 10V7h3V4h4V2h10v2h4v4h-4V6h-3v4z" />
                <path fill="#fff3cd" d="M7 9h17v3H7zm20-2h4v4h-4z" />
              </g>`
            }
          </g>
        </g>
        ${
          pose === "write" &&
          html`<g className=${styles.pencil} stroke="#452538" strokeWidth="1.2">
            <path fill="#ffdc59" d="M19 32v-4l13-13 4 4-13 13z" />
            <path fill="#fa8493" d="M29 18l3-3 4 4-3 3z" />
            <path fill="#fff0d3" d="M18 25h6v4h-6z" />
          </g>`
        }
      </g>
      ${
        pose === "love" &&
        html`<path
          className=${styles.heart}
          fill="#fc4363"
          d="M27 1h4v2h2V1h4v2h2v4h-2v2h-2v2h-2v2h-2v-2h-2V9h-2V7h-2V3h2z"
        />`
      }
      ${
        asleep &&
        html`<path fill="#9881dc" d="M29 5h8v2h-2v2h-2v2h4v2h-8v-2h2V9h2V7h-4z" />`
      }
    </svg>`;
}
export function Companion() {
  const cat = useCat();
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(false);
  const [pose, setPose] = useState("rest");
  const [speech, say] = useState("");
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    try {
      setHidden(readStored(localStorage, preference) === "1");
    } catch {
      /* session only */
    }
  }, []);
  useEffect(() => {
    if (hidden) return;
    let idle, action;
    let busy = false;
    function wake() {
      clearTimeout(idle);
      idle = window.setTimeout(() => setPose("sleep"), 22000);
      if (!busy) setPose("rest");
    }
    function play(value, duration, message = "") {
      say(message);
      clearTimeout(action);
      busy = true;
      wake();
      setPose(value);
      if (value !== "write") setBeat((n) => n + 1);
      action = window.setTimeout(() => {
        busy = false;
        say("");
        setPose("rest");
      }, duration);
    }
    function react(event) {
      const response = reactions[event.detail];
      if (response) play(response[0], 2500, response[1]);
    }
    function pet() {
      play("love", 1450);
    }
    function type(e) {
      if (
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLInputElement && e.target.type === "text")
      )
        play("write", 2200);
    }
    function stroll() {
      if (!busy && !document.hidden) {
        busy = true;
        setPose("walk");
        action = window.setTimeout(() => {
          busy = false;
          setPose("rest");
        }, 4200);
      }
    }
    wake();
    const walking = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        performance.now() - lastActivity < 17000
      )
        stroll();
    }, 14000);
    let lastActivity = performance.now();
    function activity() {
      lastActivity = performance.now();
      wake();
    }
    const listeners = [
      ["pointerdown", activity],
      ["keydown", activity],
      ["scroll", activity],
      ["input", type],
      [reactionEvent, react],
      ["mewoghaser-kie:pet", pet],
    ];
    listeners.forEach(([event, fn]) => window.addEventListener(event, fn));
    return () => {
      clearTimeout(idle);
      clearTimeout(action);
      clearInterval(walking);
      listeners.forEach(([event, fn]) => window.removeEventListener(event, fn));
    };
  }, [hidden]);
  const label = hidden ? "نمایش گربهٔ همراه" : "مخفی کردن گربهٔ همراه";
  return html`<${Fragment}>
      <button
        className=${styles.toggle}
        aria-label=${label}
        title=${label}
        aria-pressed=${!hidden}
        onClick=${() => {
          say("");
          setHidden(!hidden);
          setPose("rest");
          try {
            localStorage.setItem(preference, hidden ? "0" : "1");
          } catch {
            /* session only */
          }
        }}
      >
        <${PawPrint} size=${21} />
      </button>
      ${
        !hidden &&
        html`<span role="status" className=${styles.speech}>
          ${speech}
        </span>`
      }
      ${
        !hidden &&
        html`<button
          title=${cat.name || "پیشی من"}
          aria-label="نوازش گربهٔ همراه"
          className=${styles.pet}
          data-pose=${pose}
          onClick=${() => window.dispatchEvent(new Event("mewoghaser-kie:pet"))}
        >
          <${Mascot} cat=${cat} key=${beat} pose=${pose} night=${theme === "dark"} />
        </button>`
      }
    <//>`;
}
