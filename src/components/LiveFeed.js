import { html } from "htm/react";
import { Fragment } from "react";
import { Rewards } from "./Rewards.js";
import { StoryQuest } from "./StoryQuest.js";
import { useState } from "react";
import { api, problem } from "@/lib/client.js";
import { categories } from "@/lib/stories.js";
import { searchable } from "@/lib/discovery.js";
import { StoryCardPreview } from "./StoryCardPreview.js";
import { Bookmark, PawPrint } from "./CatIcons.js";
import { reward } from "./rewardEvents.js";
import { useList } from "./useList.js";
export function LiveFeed({ detail, trending }) {
  const [category, choose] = useState("");
  const [saved, toggle] = useState(false);
  const query = new URLSearchParams({ sort: trending ? "trending" : "latest" });
  if (category) query.set("category", category);
  if (saved) query.set("saved", "true");
  const path = detail ? "stories/" + detail : "stories?" + query;
  return html`<${Fragment}>
      ${!detail && !trending && html`<${Rewards} owner="current" />`}
      ${
        !detail &&
        html`<div className="filters">
          <label>
            <${PawPrint} />
            <select
              aria-label="موضوع داستان"
              value=${category}
              onChange=${(e) => choose(e.target.value)}
            >
              <option value="">همه موضوع‌ها</option>
              ${categories.map((c) => html`<option key=${c}>${c}</option>`)}
            </select>
          </label>
          <button aria-pressed=${saved} onClick=${() => toggle(!saved)}>
            <${Bookmark} />
            ذخیره‌ها
          </button>
        </div>`
      }
      <${Stories} key=${path} path=${path} single=${!!detail} saved=${saved} />
    <//>`;
}
function Stories({ path, single, saved }) {
  const { items, set, controls } = useList(path, single);
  const [hidden, hide] = useState(new Set());
  const [query, search] = useState("");
  const list = items.filter((s) =>
    searchable(s.title + s.body + s.category).includes(searchable(query)),
  );
  return html`<div className="grid gap-5">
      ${
        !single &&
        !!items.length &&
        html`<input
          className="story-search"
          type="search"
          aria-label="جست‌وجو در داستان‌های دریافت‌شده"
          placeholder="جست‌وجو در داستان‌های دریافت‌شده…"
          value=${query}
          onChange=${(e) => search(e.target.value)}
        />`
      }
      ${!!items.length && !list.length && html`<p>داستانی با این عبارت پیدا نشد.</p>`}
      ${
        !single &&
        html`<${StoryQuest}
          visible=${list.filter((s) => !hidden.has(s.id)).map((s) => s.id)}
          voted=${new Set(list.filter((s) => s.poll.mine).map((s) => s.id))}
        />`
      }
      ${list.map(
        (s, i) =>
          html`<${LiveCard}
          key=${s.id}
          data=${s}
          hidden=${hidden.has(s.id)}
          onHide=${(value) => {
            const next = new Set(hidden);
            if (value) next.add(s.id);
            else next.delete(s.id);
            hide(next);
          }}
          detail=${single}
          previous=${
            list.length > 1
              ? list[(i + list.length - 1) % list.length].id
              : null
          }
          next=${list.length > 1 ? list[(i + 1) % list.length].id : null}
          change=${(patch) =>
            set((old) =>
              old
                .map((item) =>
                  item.id === s.id ? { ...item, ...patch } : item,
                )
                .filter((item) => !saved || item.saved),
            )}
        />`,
      )}
      ${controls}
    </div>`;
}
function LiveCard({ data: s, change, ...nav }) {
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  const path = "stories/" + s.id;
  async function run(job) {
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
  return html`<div className="min-w-0" aria-busy=${busy}>
      <${StoryCardPreview}
        ...${nav}
        story=${{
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
        selected=${s.poll.mine}
        saved=${s.saved}
        onVote=${(choice) =>
          run(async () => {
            change({
              poll: await api(path + "/vote", "PUT", { choice }),
            });
            reward(undefined, "vote");
          })}
        toggle=${() =>
          run(async () => {
            change(
              await api(path + "/saved", "PUT", {
                saved: !s.saved,
              }),
            );
            if (!s.saved) reward(undefined, "save");
          })}
        live=${{
          rating: r.mine === "like" ? 1 : r.mine === "dislike" ? -1 : 0,
          count: s.commentCount,
          added: () => change({ commentCount: s.commentCount + 1 }),
          rate: (value) =>
            run(async () => {
              const reaction =
                value === 1 ? "like" : value === -1 ? "dislike" : null;
              change({
                reactions: await api(path + "/reaction", "PUT", {
                  reaction,
                }),
              });
              if (reaction) reward(undefined, reaction);
            }),
        }}
      />
      ${error && html`<p role="alert">${error}</p>`}
    </div>`;
}
