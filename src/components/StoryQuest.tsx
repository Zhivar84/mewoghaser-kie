import { useState } from "react";
import { PixelCat } from "./PixelCat";
import { PawPrint } from "./CatIcons";
import { remainingStories } from "@/lib/discovery";
export function StoryQuest({
  visible,
  voted,
}: {
  visible: string[];
  voted: Set<string>;
}) {
  const [last, setLast] = useState<string>();
  const done = visible.filter((id) => voted.has(id)).length;
  const pool = remainingStories(visible, voted, last);
  function surprise() {
    const id = pool[Math.floor(Math.random() * pool.length)];
    const target = document.getElementById(id);
    if (!target) return;
    setLast(id);
    target.focus({ preventScroll: true });
    target.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <>
      {" "}
      {!!visible.length && (
        <section className="story-quest" aria-label="پیشرفت رأی‌ها">
          <PixelCat seed="quest" size={40} happy={!pool.length} />
          <div className="grow">
            <strong aria-live="polite">
              {pool.length
                ? "به " +
                  done.toLocaleString("fa-IR") +
                  " از " +
                  visible.length.toLocaleString("fa-IR") +
                  " داستان رأی دادی"
                : "به همهٔ این داستان‌ها رأی دادی!"}
            </strong>
            <div className="quest-track">
              <span style={{ width: (100 * done) / visible.length + "%" }} />
            </div>
          </div>
          {!!pool.length && (
            <button onClick={surprise}>
              <PawPrint size={20} />
              پیشی برام انتخاب کن
            </button>
          )}
        </section>
      )}
    </>
  );
}
