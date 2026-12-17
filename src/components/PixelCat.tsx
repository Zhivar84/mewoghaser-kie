import styles from "./Cats.module.css";
const coats = [
  ["#ffdeb4", "#ffab60", "#bc623c"],
  ["#e6dcfc", "#b4a1d5", "#74619a"],
  ["#d0eee6", "#87c9b9", "#449f90"],
  ["#ffdbdd", "#fff0d6", "#ed977b"],
];
export function PixelCat({
  seed = "",
  size = 46,
  happy = false,
}: {
  seed?: string;
  size?: number;
  happy?: boolean;
}) {
  const index =
    Array.from(seed).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0) %
    coats.length;
  const [bg, fur, stripe] = coats[index];
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="shrink-0"
      fill="#462638"
    >
      <rect width="24" height="24" rx="8" fill={bg} />
      <g className={styles.avatar} shapeRendering="crispEdges">
        <path d="M3 4h3v1h2v2h8V5h2V4h3v7h1v6h-2v2h-3v1H7v-1H4v-2H2v-6h1z" />
        <path
          fill={fur}
          d="M4 5h2v1h1v2h10V6h1V5h2v7h1v4h-2v2h-3v1H8v-1H5v-2H3v-4h1z"
        />
        <path
          fill="#ff8591"
          d="M5 7h1v1h1v1H5zm14 0h-1v1h-1v1h2zM5 15h3v1H5zm11 0h3v1h-3z"
        />
        <path
          fill={stripe}
          d="M9 8h1v2H9zm2 0h2v3h-2zm3 0h1v2h-1zM3 12h2v1H3zm16 0h2v1h-2z"
        />
        <path fill="#fff5df" d="M8 16h2v-2h4v2h2v2H8z" />
        <path
          className={styles.eyes}
          d={
            happy
              ? "M6 13h1v-1h2v1h1v1H9v-1H7v1H6zm8 0h1v-1h2v1h1v1h-1v-1h-2v1h-1z"
              : "M7 12h2v2H7zm8 0h2v2h-2z"
          }
        />
        <path d="M11 14h2v2h-2zm-2 2h2v1H9zm4 0h2v1h-2zM1 14h3v1H1zm19 0h3v1h-3z" />
      </g>
    </svg>
  );
}
