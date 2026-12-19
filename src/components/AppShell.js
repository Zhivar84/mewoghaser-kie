import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect } from "react";
import { api, connected } from "@/lib/client.js";
import { Inbox } from "./Inbox.js";
import { Companion } from "./Companion.js";
import { PixelCat } from "./PixelCat.js";
import Link from "@/components/AppLink.js";
import { pathname } from "@/lib/routes.js";
import {
  PawPrint,
  SupportCat,
  Flame,
  Home,
  Moon,
  PenLine,
  Sun,
} from "@/components/CatIcons.js";
import { useTheme } from "./ThemeProvider.js";
const NAV_ITEMS = [
  { href: "/", label: "داستان‌ها", icon: Home },
  { href: "/submit", label: "نوشتن داستان", icon: PenLine, primary: true },
  { href: "/trending", label: "داغ‌ترین‌ها", icon: Flame },
  { href: "/cat", label: "پیشی من", icon: PawPrint },
  { href: "/support", label: "پشتیبانی", icon: SupportCat },
];
export function AppShell({ children }) {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!connected) return;
    const count = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", count);
      void api("visit", "POST").catch(() => undefined);
    };
    const timer = setTimeout(() => {
      document.addEventListener("visibilitychange", count);
      count();
    }, 200);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", count);
    };
  }, [pathname]);
  return html`<${Fragment}>
      <header className="topbar">
        <div className="mx-auto flex max-w-[896px] items-center justify-between px-4 py-3">
          <${Link}
            href="/"
            className="flex items-center gap-1 whitespace-nowrap max-[380px]:text-sm max-[380px]:[&>svg]:hidden min-[801px]:max-[960px]:[&>svg]:hidden text-lg font-bold min-[1120px]:text-2xl"
          >
            <${PixelCat} happy size=${40} />
            میوقصر کیه
          <//>
          <nav className="navigation" aria-label="منوی اصلی">
            ${NAV_ITEMS.map(
              ({ href, label, icon: Icon }) =>
                html`<${Link}
                key=${href}
                href=${href}
                aria-current=${pathname === href ? "page" : undefined}
              >
                <${Icon} size=${32} />
                ${label}
              <//>`,
            )}
          </nav>
          <div className="flex items-center gap-1">
            <${Inbox} />
            <${Companion} />
            <button
              onClick=${toggleTheme}
              className="grid size-11 place-items-center rounded-full border border-[var(--border-warm)]"
              aria-label=${theme === "light" ? "حالت تاریک" : "حالت روشن"}
            >
              ${theme === "light" ? html`<${Moon} size=${28} />` : html`<${Sun} size=${28} />`}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[896px] px-4 pt-5 pb-28 sm:pt-8">
        ${children}
      </main>
    <//>`;
}
