"use client";
import { useEffect, useState, type ReactNode } from "react";
import { api, problem } from "@/lib/client";
import type { Profile } from "@/lib/api";
import { CatContext, initialCat, type CatProfile } from "./catProfile";

export function Session({ children }: { children: ReactNode }) {
  const [cat, setCat] = useState<CatProfile>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    function update(profile: Profile | null) {
      if (active)
        setCat(
          profile
            ? { ...profile, name: profile.nickname ?? "", profileId: "current" }
            : initialCat,
        );
    }
    function changed(event: Event) {
      update((event as CustomEvent<Profile>).detail);
    }
    // Avoid issuing concurrent first-session cookies during React's development replay.
    const timer = setTimeout(
      () =>
        api<{ profile: Profile | null }>("me")
          .then((result) => update(result.profile))
          .catch((e) => {
            if (active) setError(problem(e));
          }),
      0,
    );
    function sessionChanged(event: StorageEvent) {
      if (event.key === "mewoghaser-kie:session-changed") location.reload();
    }
    function restored(event: PageTransitionEvent) {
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
    return (
      <div role="status" className="p-8 text-center">
        {error ? (
          <>
            {error}{" "}
            <button className="underline" onClick={() => location.reload()}>
              تلاش دوباره
            </button>
          </>
        ) : (
          "در حال دریافت پروفایل…"
        )}
      </div>
    );
  return <CatContext.Provider value={cat}>{children}</CatContext.Provider>;
}
