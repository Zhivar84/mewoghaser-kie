import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { PwaRegister } from "@/components/PwaRegister";
import { ThemeProvider } from "@/components/ThemeProvider";
import { FirstVisit } from "@/components/FirstVisit";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "میوقصر کیه | روایت و قضاوت ناشناس",
  description:
    "بدون ثبت‌نام و بدون اسم، داستان عاشقانه یا شکست عشقی‌ت رو بنویس و بذار بقیه منصفانه قضاوتش کنن.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "میوقصر کیه",
  },
  icons: {
    icon: (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/icon.svg",
    apple: (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF7EC" },
    { media: "(prefers-color-scheme: dark)", color: "#201720" },
  ],
  width: "device-width",
  initialScale: 1,
};

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body
        className={vazirmatn.className}
        style={
          {
            "--sunset-image": "url(" + base + "/sunset.png)",
            "--heart-image": "url(" + base + "/icon.svg)",
          } as React.CSSProperties
        }
      >
        <ThemeProvider>
          <FirstVisit />
          {!process.env.NEXT_PUBLIC_BASE_PATH && <PwaRegister />}
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
