import { html } from "htm/react";
import { Fragment } from "react";
const ink = "#452639",
  cream = "#fff1d2",
  ginger = "#ffb562",
  rose = "#fa7080",
  gold = "#ffcf50",
  mint = "#74d7ba",
  lilac = "#baadfc";
function icon(name, art) {
  return function CatIcon({ size = 24, className = "", label }) {
    return html`<svg
        data-cat-icon=${name}
        viewBox="0 0 24 24"
        width=${size}
        height=${size}
        className=${"shrink-0 " + className}
        aria-hidden=${label ? undefined : true}
        aria-label=${label}
        role=${label ? "img" : undefined}
        fill=${ink}
        stroke=${ink}
        strokeWidth="1.4"
        strokeLinejoin="round"
        shapeRendering="crispEdges"
      >
        ${art}
      </svg>`;
  };
}
function Kitten({ x = 5, y = 7, fur = ginger, sleep = false }) {
  return html`<g transform=${`translate(${x} ${y})`}>
      <path fill=${fur} d="M1 1h2v1h2v2h4V2h2V1h2v6h1v3h-2v2H2v-2H0V7h1z" />
      <g stroke="none">
        <path fill=${rose} d="M2 3h1v2H2zm9 0h1v2h-1zM1 9h3v1H1zm9 0h3v1h-3z" />
        <path d=${sleep ? "M2 8h3v1H2zm7 0h3v1H9z" : "M3 7h2v2H3zm6 0h2v2H9z"} />
        <path d="M6 9h2v1H6zm-1 1h1v1H5zm3 0h1v1H8z" />
      </g>
    </g>`;
}
const pad = html`<g stroke="none">
    <path d="M3 6h3V3h4v4H7v4H3zm11-3h4v3h3v5h-4V7h-3zM6 15h2v-3h2v-2h4v2h2v3h2v5H6z" />
  </g>`;
export const PawPrint = icon("paw", html`<g fill="currentColor">${pad}</g>`);
export const Home = icon(
  "cat-house",
  html`<${Fragment}>
    <path fill=${cream} d="M4 10h16v12H4z" />
    <path
      fill=${rose}
      d="M1 10h2V8h1V2h3v2h2v1h2V3h2v2h2V4h2V2h3v6h1v2h2v3h-4v-2h-3V9h-3V7h-2v2H8v2H5v2H1z"
    />
    <path d="M7 22v-8h2v-2h6v2h2v8z" />
    <g transform="translate(7 13) scale(.72)">
      <${Kitten} x=${0} y=${0} />
    </g>
  <//>`,
);
export const PenLine = icon(
  "cat-pencil",
  html`<${Fragment}>
    <${Kitten} x=${1} y=${4} fur=${cream} />
    <path fill=${gold} d="M7 22v-5l12-12 4 4-12 12z" />
    <path fill=${rose} d="M16 8l3-3 4 4-3 3z" />
    <path fill=${ginger} d="M4 16h4v1h1v3H4zM14 16h4v4h-5v-3h1z" />
  <//>`,
);
export const Flame = icon(
  "fire-cat",
  html`<${Fragment}>
    <path
      fill="#ff6843"
      d="M3 18H2v-6h2V8h2v3h2V6h2V1h3v2h2v3h2v5h2V8h2v4h1v6h-2v2h-3v2H7v-2H3z"
    />
    <${Kitten} y=${9} fur=${gold} />
  <//>`,
);
export const Moon = icon(
  "sleeping-cat",
  html`<${Fragment}>
    <path
      fill=${gold}
      d="M14 2H8v2H5v3H3v9h2v3h3v2h9v-2h3v-3h2v-3h-4v2h-5v-2h-3V7h2V4h2z"
    />
    <${Kitten} x=${8} y=${8} sleep fur=${lilac} />
    <path fill=${gold} stroke="none" d="M18 1h2v2h2v2h-2v2h-2V5h-2V3h2z" />
  <//>`,
);
export const Sun = icon(
  "sun-cat",
  html`<${Fragment}>
    <path
      stroke=${ginger}
      strokeWidth="2"
      d="M12 0v4m0 16v4M0 12h4m16 0h4M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3"
    />
    <${Kitten} y=${5} fur=${gold} />
  <//>`,
);
export const Bookmark = icon(
  "cat-bookmark",
  html`<${Fragment}>
    <path fill="var(--bookmark-color,#ffe8ba)" d="M5 2h14v20l-7-5-7 5z" />
    <${Kitten} y=${2} fur=${cream} />
  <//>`,
);
export const Share2 = icon(
  "cat-share",
  html`<${Fragment}>
    <path fill=${mint} d="M8 13V9h2V7h5V3l8 6-8 6v-4h-3v2z" />
    <${Kitten} x=${1} y=${10} fur=${mint} />
  <//>`,
);
export const MessageCircle = icon(
  "meow",
  html`<${Fragment}>
    <path fill=${cream} d="M5 23v-6h8v6z" />
    <${Kitten} x=${1} y=${7} fur=${lilac} />
    <path fill="#fffdf7" d="M10 3h2V2h9v1h2v7h-2v1h-5l-3 3v-3h-3z" />
    <path stroke="none" d="M12 6h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2z" />
  <//>`,
);
export const ReportCat = icon(
  "report-cat",
  html`<${Fragment}>
    <path fill=${rose} d="M12 2h10v9H12z" />
    <path fill="#fff" stroke="none" d="M16 3h2v4h-2zm0 5h2v2h-2z" />
    <path fill=${cream} d="M4 23v-6h8v6z" />
    <${Kitten} x=${1} y=${7} fur=${ginger} />
    <path d="M13 1v22" />
    <path fill=${ginger} d="M10 18h6v3h-6z" />
  <//>`,
);
export const HideCat = icon(
  "hide-cat",
  html`<${Fragment}>
    <${Kitten} y=${4} fur=${lilac} sleep />
    <path fill=${ginger} d="M3 13h18v9H3z" />
    <path fill=${cream} d="M1 12h22v3H1z" />
    <path d="M9 18h6" />
  <//>`,
);
export const ReplyCat = icon(
  "reply-cat",
  html`<${Fragment}>
    <${Kitten} x=${1} y=${8} fur=${mint} />
    <path fill=${cream} d="M10 6h6V2l7 6-7 6v-4h-6v2H7V8h3z" />
  <//>`,
);
function Direction({ back = false }) {
  return html`<g transform=${back ? "translate(24 0) scale(-1 1)" : undefined}>
      <path fill=${ginger} d="M1 12l8-8v5h8v6H9v5z" />
      <g transform="translate(11 6) scale(.86)">
        <${Kitten} x=${0} y=${0} fur=${cream} />
      </g>
    </g>`;
}
export const ArrowLeft = icon("next-cat", html`<${Direction} />`);
export const ArrowRight = icon("back-cat", html`<${Direction} back />`);
export const ShieldCheck = icon(
  "guardian-cat",
  html`<${Fragment}>
    <path
      fill=${mint}
      d="M2 4h4V3h4V1h4v2h4v1h4v10h-2v3h-3v2h-2v2h-2v2h-2v-2H9v-2H7v-2H4v-3H2z"
    />
    <${Kitten} y=${4} fur=${cream} />
  <//>`,
);
export const Send = icon(
  "cat-mail",
  html`<${Fragment}>
    <${Kitten} y=${1} />
    <path fill=${cream} d="M2 10h20v11H2z" />
    <path fill=${rose} d="M2 10h20l-10 7z" />
  <//>`,
);
export const CheckCircle = icon(
  "happy-cat",
  html`<${Fragment}>
    <${Kitten} x=${2} y=${3} fur=${gold} />
    <path fill="none" stroke=${mint} strokeWidth="4" d="M10 17l4 4 9-10" />
  <//>`,
);
export const X = icon(
  "cancel-cat",
  html`<${Fragment}>
    <${Kitten} x=${1} y=${2} fur=${lilac} />
    <path stroke=${rose} strokeWidth="3" d="M12 12l10 10m0-10L12 22" />
  <//>`,
);
export const Crown = icon(
  "royal-cat",
  html`<${Fragment}>
    <${Kitten} y=${10} fur=${ginger} />
    <path fill=${gold} d="M4 11V3l5 4 3-6 3 6 5-4v8z" />
    <path fill=${rose} stroke="none" d="M11 7h2v2h-2z" />
  <//>`,
);
export const SupportCat = icon(
  "coffee-cat",
  html`<${Fragment}>
    <${Kitten} x=${3} y=${1} />
    <path fill=${cream} d="M15 12h6v5h-6z" />
    <path fill=${mint} d="M2 11h15v8h-2v2H4v-2H2z" />
    <path
      fill=${rose}
      stroke="none"
      d="M6 14h2v1h2v-1h2v3h-1v1h-1v1H8v-1H7v-1H6z"
    />
  <//>`,
);
export const AlertCat = icon(
  "cat-bell",
  html`<${Fragment}>
    <${Kitten} x=${3} y=${2} fur=${cream} />
    <path fill=${gold} d="M12 18v-5h1v-2h2V9h3v2h2v2h1v5h2v2H10v-2z" />
    <path fill=${rose} d="M15 20h3v2h-3z" />
    <path stroke="none" fill=${cream} d="M14 13h2v3h-2z" />
  <//>`,
);
