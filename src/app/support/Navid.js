import { html } from "htm/react";
import styles from "./support.module.css";
export default function Navid() {
  return html`<svg
      className=${styles.navid}
      viewBox="0 0 98 65"
      role="img"
      aria-label="نوید، گربهٔ عینکی پشت لپ‌تاپ با یک فنجان قهوه"
      shapeRendering="crispEdges"
      fill="#452639"
    >
      <ellipse cx="50" cy="60" rx="45" ry="3" opacity=".14" />
      <path
        fill="#fff5c6"
        d="M13 18h2v3h3v2h-3v3h-2v-3h-3v-2h3zM84 27h2v2h2v2h-2v2h-2v-2h-2v-2h2z"
      />
      <g className=${styles.heart} fill="#bd364e">
        <path d="M75 6h5v2h3V6h5v2h2v5h-2v2h-2v2h-2v2h-5v-2h-2v-2h-2v-2h-2V8h2z" />
      </g>
      <path d="M29 52H18v-3h-3V38h-3v-3H6v3H4v10h3v6h4v3h18z" />
      <path fill="#ffb562" d="M29 54H16v-3h-3V40h-3v-2H7v9h3v5h3v3h16z" />
      <path d="M24 6h6v3h4v3h4v2h17v-2h4V9h4V6h6v17h3v12h-3v4h-5v14H27V40h-4v-4h-3V24h4z" />
      <path
        fill="#ffb562"
        d="M27 9h2v3h4v3h4v2h19v-2h4v-3h4V9h2v16h3v9h-3v3h-5v12H30V38h-4v-4h-3v-9h4z"
      />
      <path fill="#e47a46" d="M39 17h3v5h-3zm6 0h3v7h-3zm6 0h3v5h-3z" />
      <path
        fill="#ff838a"
        d="M29 15h2v2h2v2h-4zm35 0h-2v2h-2v2h4zM25 32h6v3h-6zm37 0h6v3h-6z"
      />
      <path fill="#fff1d2" d="M34 34h7v-3h11v3h7v9H34z" />
      <path d="M26 24h17v2h7v-2h17v3h-3v6H50v-5h-7v5H29v-6h-3zM44 33h5v2h-2v1h-2v-1h-1z" />
      <path fill="#fff1d2" d="M31 26h10v5H31zm21 0h10v5H52z" />
      <path className=${styles.eyes} d="M36 27h3v4h-3zm18 0h3v4h-3z" />
      <path d="M23 37h46v19h4v4H19v-4h4z" />
      <path fill="#a097ce" d="M26 40h40v15H26zM22 57h48v1H22z" />
      <path
        fill="#eee3ff"
        d="M26 40h40v2H26zM39 44h3v2h-3v2h-2v1h2v2h3v2h-3v-2h-3v-2h-2v-2h2v-1h3zm11 0h3v2h3v1h2v2h-2v2h-3v2h-3v-2h3v-2h2v-1h-2v-2h-3zm-4 0h2v4h-2v5h-2v-5h2z"
      />
      <path d="M74 45h15v2h6v9h-6v2h-2v2H76v-2h-2z" />
      <path fill="#76d6bf" d="M76 47h11v9h-2v2h-7v-2h-2zm13 2h4v5h-4z" />
      <path
        fill="#fff1d2"
        className=${styles.steam}
        d="M78 43v-5h-2v-4h2v4h2v5zm5 0v-4h2v-3h2v4h-2v3z"
      />
    </svg>`;
}
