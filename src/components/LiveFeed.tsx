"use client";
import { StoryQuest } from "./StoryQuest";
import { useState } from "react";
import { api, problem } from "@/lib/client";
import type { Story, StoryComment, Poll, Reactions } from "@/lib/api";
import { categories } from "@/lib/stories";
import { searchable } from "@/lib/discovery";
import Link from "./AppLink";
import { StoryCardPreview } from "./StoryCardPreview";
import { Bookmark, PawPrint } from "./CatIcons";
import { reward } from "./rewardEvents";

import { useList } from "./useList";
export function LiveFeed({
  detail,
  trending,
}: {
  detail?: string;
  trending?: boolean;
}) {
  const [category, choose] = useState("");
  const [saved, toggle] = useState(false);
  const query = new URLSearchParams({ sort: trending ? "trending" : "latest" });
  if (category) query.set("category", category);
  if (saved) query.set("saved", "true");
  const path = detail ? "stories/" + detail : "stories?" + query;
  return (
    <>
      {!detail && (
        <div className="filters">
          <label>
            <PawPrint />
            <select
              aria-label="موضوع داستان"
              value={category}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">همه موضوع‌ها</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <button aria-pressed={saved} onClick={() => toggle(!saved)}>
            <Bookmark />
            ذخیره‌ها
          </button>
        </div>
      )}
      <Stories key={path} path={path} single={!!detail} saved={saved} />
    </>
  );
}

function Stories({
  path,
  single,
  saved,
}: {
  path: string;
  single: boolean;
  saved: boolean;
}) {
  const { items, set, controls } = useList<Story>(path, single);
  const [hidden, hide] = useState<Set<string>>(new Set());
  const [query, search] = useState("");
  const list = items.filter((s) =>
    searchable(s.title + s.body + s.category).includes(searchable(query)),
  );
  return (
    <div className="grid gap-5">
      {!single && !!items.length && (
        <input
          className="story-search"
          type="search"
          aria-label="جست‌وجو در داستان‌های دریافت‌شده"
          placeholder="جست‌وجو در داستان‌های دریافت‌شده…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      {!!items.length && !list.length && <p>داستانی با این عبارت پیدا نشد.</p>}
      {!single && (
        <StoryQuest
          visible={list.filter((s) => !hidden.has(s.id)).map((s) => s.id)}
          voted={new Set(list.filter((s) => s.poll.mine).map((s) => s.id))}
        />
      )}
      {list.map((s, i) => (
        <LiveCard
          key={s.id}
          data={s}
          hidden={hidden.has(s.id)}
          onHide={(value) => {
            const next = new Set(hidden);
            if (value) next.add(s.id);
            else next.delete(s.id);
            hide(next);
          }}
          detail={single}
          previous={
            list.length > 1
              ? list[(i + list.length - 1) % list.length].id
              : null
          }
          next={list.length > 1 ? list[(i + 1) % list.length].id : null}
          change={(patch) =>
            set((old) =>
              old
                .map((item) =>
                  item.id === s.id ? { ...item, ...patch } : item,
                )
                .filter((item) => !saved || item.saved),
            )
          }
        />
      ))}
      {controls}
    </div>
  );
}

function LiveCard({
  data: s,
  change,
  ...nav
}: {
  data: Story;
  hidden: boolean;
  onHide: (value: boolean) => void;
  change: (patch: Partial<Story>) => void;
  detail: boolean;
  previous: string | null;
  next: string | null;
}) {
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");

  const path = "stories/" + s.id;
  async function run(job: () => Promise<void>) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      await job();
    } catch (e) {
      warn(problem(e));
    } finally {
      wait(false);
    }
  }
  // The shared preview adds the visitor's choice once. Subtract it from server totals first.
  const votes = { ...s.poll.counts };
  if (s.poll.mine) votes[s.poll.mine]--;
  const r = s.reactions;
  return (
    <div className="min-w-0" aria-busy={busy}>
      <StoryCardPreview
        {...nav}
        story={{
          id: s.id,
          title: s.title,
          body: s.body,
          timeAgo: new Date(s.createdAt).toLocaleDateString("fa-IR"),
          tag: s.category,
          nickname: s.author.nickname ?? undefined,
          initialVotes: votes,
          initialLikes: r.likes - Number(r.mine === "like"),
          initialDislikes: r.dislikes - Number(r.mine === "dislike"),
          comments: [],
        }}
        selected={s.poll.mine}
        saved={s.saved}
        onVote={(choice) =>
          run(async () => {
            change({
              poll: await api<Poll>(path + "/vote", "PUT", { choice }),
            });
            reward(undefined, "vote");
          })
        }
        toggle={() =>
          run(async () => {
            change(
              await api<{ saved: boolean }>(path + "/saved", "PUT", {
                saved: !s.saved,
              }),
            );
            if (!s.saved) reward(undefined, "save");
          })
        }
        live={{
          rating: r.mine === "like" ? 1 : r.mine === "dislike" ? -1 : 0,
          count: s.commentCount,
          added: () => change({ commentCount: s.commentCount + 1 }),
          rate: (value) =>
            run(async () => {
              const reaction =
                value === 1 ? "like" : value === -1 ? "dislike" : null;
              change({
                reactions: await api<Reactions>(path + "/reaction", "PUT", {
                  reaction,
                }),
              });
              if (reaction) reward(undefined, reaction);
            }),
        }}
      />
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function LiveActivity() {
  const [scope, choose] = useState("mine");
  return (
    <section
      className="mb-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-warm)] p-4"
      aria-label="فعالیت‌های من"
    >
      <h2 className="font-bold mb-3">فعالیت‌های من</h2>
      <div className="filters">
        {[
          ["mine", "داستان‌های من"],
          ["comments", "نظرهای من"],
          ["voted", "رأی‌های من"],
          ["liked", "لایک‌های من"],
        ].map(([value, label]) => (
          <button
            key={value}
            aria-pressed={scope === value}
            onClick={() => choose(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <History key={scope} scope={scope} />
    </section>
  );
}
function History({ scope }: { scope: string }) {
  const { items, set, controls } = useList<Story | StoryComment>(
    scope === "comments" ? "me/comments" : "stories?scope=" + scope,
  );
  const [error, warn] = useState("");
  async function remove(row: Story | StoryComment) {
    const comment = "storyId" in row;
    if (
      !confirm(
        comment
          ? "این نظر حذف بشه؟ پاسخ‌ها هم از دید عموم پنهان می‌شن."
          : "این داستان حذف بشه؟ نظرها هم از دید عموم پنهان می‌شن.",
      )
    )
      return;
    try {
      await api((comment ? "comments/" : "stories/") + row.id, "DELETE");
      set((old) => old.filter((i) => i.id !== row.id));
    } catch (e) {
      warn(problem(e));
    }
  }
  return (
    <>
      {items.map((row) => (
        <div
          key={row.id}
          className="flex items-center justify-between gap-2 py-2 text-sm"
        >
          <Link
            className="underline [overflow-wrap:anywhere]"
            href={"/stories/" + ("storyId" in row ? row.storyId : row.id)}
          >
            {"text" in row ? row.text : row.title}
          </Link>
          {row.isMine && (
            <button className="cat-secondary" onClick={() => remove(row)}>
              حذف
            </button>
          )}
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
      {controls}
    </>
  );
}
