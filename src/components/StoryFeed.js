import { html } from "htm/react";
import { Fragment } from "react";
import { reward } from "@/components/rewardEvents.js";
import { Rewards } from "@/components/Rewards.js";
import { readStored } from "./readStored.js";
import { useEffect, useState } from "react";
import { Bookmark, PawPrint } from "@/components/CatIcons.js";
import { voteKey } from "./activity.js";
import { StoryQuest } from "./StoryQuest.js";
import { searchable } from "@/lib/discovery.js";
import { voteTotal, VERDICT_OPTIONS } from "@/lib/stories.js";
import { StoryCardPreview } from "./StoryCardPreview.js";
import { readStories } from "./localStories.js";
import { authorName, useCat } from "./catProfile.js";
import { SAMPLE_STORIES } from "./sampleStories.js";
import { connected } from "@/lib/client.js";
import { LiveFeed } from "./LiveFeed.js";
const savedKey = "mewoghaser-kie:saved";
export function StoryFeed(props) {
  return connected
    ? html`<${LiveFeed} ...${props} />`
    : html`<${PreviewFeed} ...${props} />`;
}
function PreviewFeed({ detail, trending = false }) {
  const cat = useCat();
  const [local, setLocal] = useState([]);
  const [saved, setSaved] = useState([]);
  const [filter, setFilter] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [votes, setVotes] = useState({});
  const [hidden, setHidden] = useState(new Set());
  useEffect(() => {
    function sync() {
      const next = {};
      const skipped = new Set();
      try {
        for (const { id } of [...local, ...SAMPLE_STORIES]) {
          const choice = readStored(localStorage, voteKey(id, cat.profileId));
          const valid = VERDICT_OPTIONS.find((v) => v.key === choice);
          if (valid) next[id] = valid.key;
          if (sessionStorage.getItem("hidden:" + id) === "yes") skipped.add(id);
        }
      } catch {
        setNotice("ذخیره‌سازی در این مرورگر در دسترس نیست.");
      }
      setVotes(next);
      setHidden(skipped);
    }
    function changed(e) {
      if (!e.key || e.key.startsWith("mewoghaser-kie:vote:")) sync();
    }
    sync();
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", sync);
    };
  }, [local, cat.profileId]);
  function vote(id, choice) {
    setVotes((prev) => ({ ...prev, [id]: choice }));
    try {
      localStorage.setItem(voteKey(id, cat.profileId), choice);
      reward(cat.profileId, "vote");
    } catch {
      setNotice("رأی فقط در این صفحه می‌مونه.");
    }
  }
  function hide(id, value) {
    const next = new Set(hidden);
    if (value) next.add(id);
    else next.delete(id);
    setHidden(next);
    try {
      sessionStorage.setItem("hidden:" + id, value ? "yes" : "no");
    } catch {
      setNotice("تغییر فقط در این صفحه اعمال شد.");
    }
  }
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
    if (detail || trending) return;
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
  function toggle(id) {
    const ids = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(ids);
    try {
      localStorage.setItem(savedKey, JSON.stringify(ids));
      if (ids.includes(id)) reward(cat.profileId, "save");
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
  const term = searchable(query);
  const list = stories.filter(
    (s) =>
      (!term ||
        (!hidden.has(s.id) &&
          [s.title, s.body, s.tag].some((field) =>
            searchable(field).includes(term),
          ))) &&
      (!filter || s.tag === filter) &&
      (!onlySaved || saved.includes(s.id)),
  );
  if (trending)
    list.sort((a, b) => voteTotal(b.initialVotes) - voteTotal(a.initialVotes));
  const visible = list.filter((s) => !hidden.has(s.id)).map((s) => s.id);
  const voted = new Set(Object.keys(votes));
  return html`<${Fragment}>
      ${
        !detail &&
        html`<${Fragment}>
          ${
            !trending &&
            cat.profileId &&
            html`<${Rewards} key=${cat.profileId} owner=${cat.profileId} />`
          }
          <input
            className="story-search"
            type="search"
            aria-label="جست‌وجوی داستان"
            placeholder="جست‌وجو در عنوان، متن یا موضوع داستان…"
            value=${query}
            onChange=${(e) => setQuery(e.target.value)}
          />
          <div className="filters">
            <label>
              <${PawPrint} size=${21} />
              <select
                aria-label="موضوع داستان"
                value=${filter}
                onChange=${(e) => setFilter(e.target.value)}
              >
                <option value="">همه موضوع‌ها</option>
                ${Array.from(new Set(stories.map((s) => s.tag))).map(
                  (t) => html`<option key=${t}>${t}</option>`,
                )}
              </select>
            </label>
            <button
              aria-pressed=${onlySaved}
              onClick=${() => setOnlySaved(!onlySaved)}
            >
              <${Bookmark} size=${26} />
              ذخیره‌ها (${saved.length.toLocaleString("fa-IR")})
            </button>
          </div>
          <${StoryQuest} visible=${visible} voted=${voted} />
        <//>`
      }
      ${notice && html`<p role="status">${notice}</p>`}
      <div className="grid gap-5">
        ${
          list.length === 0 &&
          html`<div className="text-center py-8">
            ${
              term
                ? "داستانی با این عبارت پیدا نشد."
                : "اینجا هنوز داستانی نیست."
            }${" "}
            <button
              className="underline"
              onClick=${() => {
                setQuery("");
                setFilter("");
                setOnlySaved(false);
              }}
            >
              نمایش همه
            </button>
          </div>`
        }
        ${list.map((story, i) =>
          detail && story.id !== detail
            ? null
            : html`<${StoryCardPreview}
              key=${story.id}
              owner=${cat.profileId}
              selected=${votes[story.id] ?? null}
              hidden=${hidden.has(story.id)}
              onVote=${(choice) => vote(story.id, choice)}
              onHide=${(value) => hide(story.id, value)}
              story=${story}
              detail=${!!detail}
              saved=${saved.includes(story.id)}
              toggle=${() => toggle(story.id)}
              previous=${
                list.length > 1
                  ? list[(i + list.length - 1) % list.length].id
                  : null
              }
              next=${list.length > 1 ? list[(i + 1) % list.length].id : null}
            />`,
        )}
      </div>
    <//>`;
}
