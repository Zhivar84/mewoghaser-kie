import type { Outfit as Name } from "@/lib/rewards";

export function Outfit({ name }: { name: Name }) {
  switch (name) {
    case "شال نعناعی":
      return (
        <g>
          <path d="M6 22h21v2h-2v6h-6v-3H8v-2H6z" />
          <path fill="#24877e" d="M20 24h4v5h-4z" />
          <path fill="#66e4c4" d="M7 23h19v1h-2v1h-5v1H9v-1H7zM20 27h4v1h-4z" />
          <path fill="#fff5c5" d="M10 23h2v3h-2zm5 0h2v3h-2zm5 0h2v2h-2z" />
        </g>
      );
    case "ملوان":
      return (
        <g>
          <path d="M6 22h22v2h2v5H6z" />
          <path fill="#fff7df" d="M7 23h20v2h2v3H7z" />
          <path
            fill="#34639f"
            d="M7 23h6v2h-3v1H7zm12 0h8v2h-5v1h-3zM7 27h22v1H7z"
          />
          <path fill="#ea435c" d="M12 24h3v1h2v-1h3v2h-3v3h-2v-3h-3z" />
        </g>
      );
    case "توت‌فرنگی":
      return (
        <g>
          <path d="M5 22h23v2h2v5h-3v1H9v-1H5z" />
          <path fill="#ea4065" d="M6 23h21v2h2v3h-3v1H10v-1H6z" />
          <path fill="#ffb5a2" d="M7 24h3v2H7zm17 0h2v1h-2z" />
          <path
            fill="#ffec96"
            d="M9 26h1v1H9zm4 1h1v1h-1zm4-1h1v1h-1zm4 1h1v1h-1zm4-1h1v1h-1z"
          />
          <path fill="#55aa5d" d="M9 22h15v3h-3v-1h-3v2h-3v-2h-3v1H9z" />
        </g>
      );
    case "شنل کیهانی":
      return (
        <g>
          <path d="M4 20h24v3h2v2h2v2h2v3h-9v-2h-4v-2H10v2H4v-3h2v-2H4z" />
          <path
            fill="#7352bd"
            d="M5 21h22v3h2v2h2v2h2v1h-7v-2h-4v-2H9v2H5v-1h2v-4H5z"
          />
          <path
            fill="#ffcf56"
            d="M7 23h18v1H7zm7 1h4v3h-4zm12 1h1v1h1v1h-1v1h-1v-1h-1v-1h1z"
          />
          <path fill="#fff4dd" d="M15 24h2v2h-2zm7-2h2v1h-2zM30 27h1v1h-1z" />
        </g>
      );
  }
}
