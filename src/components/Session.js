import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect, useState } from "react";
import { api, problem } from "@/lib/client.js";
import { CatContext, initialCat } from "./catProfile.js";
export function Session({ children }) {
  const [cat, setCat] = useState();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    function update(profile) {
      if (active)
        setCat(
          profile
            ? { ...profile, name: profile.nickname ?? "", profileId: "current" }
            : initialCat,
        );
    }
    function changed(event) {
      update(event.detail);
    }
    // Avoid issuing concurrent first-session cookies during React's development replay.
    const timer = setTimeout(
      () =>
        api("me")
          .then((result) => update(result.profile))
          .catch((e) => {
            if (active) setError(problem(e));
          }),
      0,
    );
    function sessionChanged(event) {
      if (event.key === "mewoghaser-kie:session-changed") location.reload();
    }
    function restored(event) {
      if (event.persisted) location.reload();
    }
    window.addEventListener("storage", sessionChanged);
    window.addEventListener("pageshow", restored);
    window.addEventListener("profile-saved", changed);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("storage", sessionChanged);
      window.removeEventListener("pageshow", restored);
      window.removeEventListener("profile-saved", changed);
    };
  }, []);
  if (!cat)
    return html`<div role="status" className="p-8 text-center">
        ${
          error
            ? html`<${Fragment}>
            ${error}${" "}
            <button className="underline" onClick=${() => location.reload()}>
              تلاش دوباره
            </button>
          <//>`
            : "در حال دریافت پروفایل…"
        }
      </div>`;
  return html`<${CatContext.Provider} value=${cat}>${children}<//>`;
}
