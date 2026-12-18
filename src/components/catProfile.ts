"use client";
import { limits } from "@/lib/stories";
import { readStored } from "./readStored";
import { useEffect, useState } from "react";
export const coats = [
  ["نارنجی", "#ffb55e", "#cc6634"],
  ["سفید", "#fffaf0", "#e7cdbb"],
  ["مشکی", "#494354", "#282332"],
  ["خاکستری", "#b6b3c5", "#716c84"],
  ["سه‌رنگ", "#fff1d2", "#ed8e44"],
  ["راه‌راه", "#e6bb96", "#7a4846"],
] as const;
export const extras = ["پاپیون", "عینک", "تاج", "کلاه"] as const;
export type CatProfile = {
  profileId?: string;
  name: string;
  coat: number;
  extras: string[];
  avatar: boolean;
  anonymous?: boolean;
};
export const initialCat: CatProfile = {
  name: "",
  coat: 0,
  extras: [],
  avatar: false,
};
const key = "mewoghaser-kie:cat";
export function useCat() {
  const [cat, setCat] = useState(initialCat);
  useEffect(() => {
    function read() {
      try {
        const value = JSON.parse(readStored(localStorage, key) ?? "null");
        if (!value) {
          setCat(initialCat);
          return;
        }
        if (
          typeof value.name === "string" &&
          Number.isInteger(value.coat) &&
          coats[value.coat] &&
          Array.isArray(value.extras)
        )
          setCat({
            profileId:
              typeof value.profileId === "string" ? value.profileId : undefined,
            name: value.name.slice(0, limits.nickname),
            coat: value.coat,
            extras: extras.filter((x) => value.extras.includes(x)),
            avatar: value.avatar === true,
            anonymous: value.anonymous === true,
          });
      } catch {
        /* Defaults remain usable when storage is disabled. */
      }
    }
    read();
    window.addEventListener("pageshow", read);
    window.addEventListener("storage", read);
    window.addEventListener(key, read);
    return () => {
      window.removeEventListener("pageshow", read);
      window.removeEventListener("storage", read);
      window.removeEventListener(key, read);
    };
  }, []);
  return cat;
}
export function saveCat(cat: CatProfile) {
  const profileId = cat.profileId ?? crypto.randomUUID();
  localStorage.setItem(key, JSON.stringify({ ...cat, profileId }));
  window.dispatchEvent(new Event(key));
}

// A guest post must not acquire an identity when a profile is created later.
export function authorName(
  cat: CatProfile,
  profileId?: string,
  fallback?: string,
) {
  const name = profileId && profileId === cat.profileId ? cat.name : fallback;
  return name?.trim() || "گربهٔ ناشناس";
}
