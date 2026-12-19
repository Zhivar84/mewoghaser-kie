import { html } from "htm/react";
import { readStored } from "./readStored.js";
import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
});
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    let stored = null;
    try {
      stored = readStored(localStorage, "mewoghaser-kie:theme");
    } catch {
      // Use the system theme when storage is blocked.
    }
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const initial = stored ?? (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);
  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem("mewoghaser-kie:theme", next);
      } catch {
        // The current page can still switch themes.
      }
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };
  return html`<${ThemeContext.Provider} value=${{ theme, toggleTheme }}>
      ${children}
    <//>`;
}
export function useTheme() {
  return useContext(ThemeContext);
}
