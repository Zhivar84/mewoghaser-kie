"use client";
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
  name: string;
  coat: number;
  extras: string[];
  avatar: boolean;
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
            name: value.name.slice(0, 20),
            coat: value.coat,
            extras: extras.filter((x) => value.extras.includes(x)),
            avatar: value.avatar === true,
          });
      } catch {
        /* Defaults remain usable when storage is disabled. */
      }
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener(key, read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener(key, read);
    };
  }, []);
  return cat;
}
export function saveCat(cat: CatProfile) {
  localStorage.setItem(key, JSON.stringify(cat));
  window.dispatchEvent(new Event(key));
}
