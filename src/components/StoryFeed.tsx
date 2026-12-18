"use client";
import { readStored } from "./readStored";
import { useEffect, useState } from "react";
import { Bookmark, PawPrint } from "@/components/CatIcons";
import type { StoryPreviewItem } from "./storyPreview";
import { voteTotal } from "@/lib/stories";
import { StoryCardPreview } from "./StoryCardPreview";
import { readStories } from "./localStories";
import { authorName, useCat } from "./catProfile";
import { SAMPLE_STORIES } from "./sampleStories";

const savedKey = "mewoghaser-kie:saved";
export function StoryFeed({
  detail,
  trending = false,
}: {
  detail?: string;
  trending?: boolean;
}) {
  const cat = useCat();
  const [local, setLocal] = useState<StoryPreviewItem[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    function read() {
      try {
        const ids = JSON.parse(readStored(localStorage, savedKey) ?? "[]");
        if (Array.isArray(ids)) setSaved(ids);
      } catch {
        setNotice("ذخیره‌سازی در این مرورگر در دسترس نیست.");
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_BASE_PATH || detail || trending) return;
    function loadStories() {
      try {
        setLocal(readStories());
      } catch {
        setNotice("خوندن داستان‌های این تب ممکن نیست.");
      }
    }
    loadStories();
    window.addEventListener("pageshow", loadStories);
    return () => window.removeEventListener("pageshow", loadStories);
  }, [detail, trending]);
  useEffect(() => {
    if (location.hash.startsWith("#local-") && local.length)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [local]);
  function toggle(id: string) {
    const ids = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(ids);
    try {
      localStorage.setItem(savedKey, JSON.stringify(ids));
    } catch {
      setNotice("تغییرات فقط تا وقتی این صفحه بازه می‌مونن.");
    }
  }
  const stories = [...local, ...SAMPLE_STORIES].map((story) =>
    story.anonymous
      ? { ...story, nickname: undefined }
      : story.profileId
        ? {
            ...story,
            nickname: authorName(cat, story.profileId, story.nickname),
          }
        : story,
  );
  const list = stories.filter(
    (s) =>
      (!filter || s.tag === filter) && (!onlySaved || saved.includes(s.id)),
  );
  if (trending)
    list.sort((a, b) => voteTotal(b.initialVotes) - voteTotal(a.initialVotes));
  return (
    <>
      {!detail && (
        <div className="filters">
          <label>
            <PawPrint size={21} />
            <select
              aria-label="موضوع داستان"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">همه موضوع‌ها</option>
              {Array.from(new Set(stories.map((s) => s.tag))).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved(!onlySaved)}
          >
            <Bookmark size={26} />
            ذخیره‌ها ({saved.length.toLocaleString("fa-IR")})
          </button>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className="grid gap-5">
        {list.length === 0 && (
          <div className="text-center py-8">
            اینجا هنوز داستانی نیست.{" "}
            <button
              className="underline"
              onClick={() => {
                setFilter("");
                setOnlySaved(false);
              }}
            >
              نمایش همه
            </button>
          </div>
        )}
        {list.map((story, i) =>
          detail && story.id !== detail ? null : (
            <StoryCardPreview
              key={story.id}
              story={story}
              detail={!!detail}
              saved={saved.includes(story.id)}
              toggle={() => toggle(story.id)}
              previous={
                list.length > 1
                  ? list[(i + list.length - 1) % list.length].id
                  : null
              }
              next={list.length > 1 ? list[(i + 1) % list.length].id : null}
            />
          ),
        )}
      </div>
    </>
  );
}
