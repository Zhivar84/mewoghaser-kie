import { html } from "htm/react";
import { useRef } from "react";

export function StorySearch({ value, change, submit, live }) {
  const input = useRef(null);
  function clear() {
    change("");
    input.current.focus();
  }
  return html`<form
    className="story-search"
    role="search"
    onSubmit=${(e) => {
      e.preventDefault();
      submit?.();
    }}
  >
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" />
    </svg>
    <input
      type="search"
      ref=${input}
      enterkeyhint="search"
      autocomplete="off"
      maxlength=${80}
      aria-label="جست‌وجوی داستان"
      placeholder=${live ? "جست‌وجو در همهٔ داستان‌ها و برچسب‌ها…" : "جست‌وجو در داستان‌های این مرورگر…"}
      value=${value}
      onChange=${(e) => change(e.target.value)}
      onKeyDown=${(e) => {
        if (e.key === "Escape") clear();
      }}
    />
    ${value && html`<button type="button" aria-label="پاک کردن جست‌وجو" onClick=${clear}>×</button>`}
  </form>`;
}

export function SearchStatus({ count, more, reset }) {
  return html`<div className="search-status">
    <span role="status"
      >${
        count
          ? count.toLocaleString("fa-IR") +
            (more ? " داستان تا اینجا" : " داستان پیدا شد")
          : "داستانی با این انتخاب‌ها پیدا نشد."
      }</span
    >
    <button type="button" onClick=${reset}>نمایش همه</button>
  </div>`;
}
