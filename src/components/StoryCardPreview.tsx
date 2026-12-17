"use client";

import { useState } from "react";
import { MessageCircle, Sparkles } from "lucide-react";

type VerdictKey = "GIRL" | "BOY" | "BOTH" | "NOT_ENOUGH_INFO" | "NO_OPINION";

interface VerdictOption {
  key: VerdictKey;
  label: string;
}

const VERDICT_OPTIONS: VerdictOption[] = [
  { key: "GIRL", label: "تقصیر دختره" },
  { key: "BOY", label: "تقصیر پسره" },
  { key: "BOTH", label: "تقصیر هردوشون" },
  { key: "NOT_ENOUGH_INFO", label: "اطلاعات کافی نیست" },
  { key: "NO_OPINION", label: "نظر ندم" },
];

export interface StoryPreviewItem {
  id: string;
  tag: string;
  timeAgo: string;
  title: string;
  body: string;
  initialVotes: Record<VerdictKey, number>;
  commentsCount: number;
}

export function StoryCardPreview({ story }: { story: StoryPreviewItem }) {
  const [selected, setSelected] = useState<VerdictKey | null>(null);
  const [votes, setVotes] = useState<Record<VerdictKey, number>>(
    story.initialVotes,
  );

  const totalVotes = Object.values(votes).reduce((sum, n) => sum + n, 0);

  const handleVote = (key: VerdictKey) => {
    if (selected === key) return;
    setVotes((prev) => {
      const next = { ...prev };
      if (selected) {
        next[selected] = Math.max(0, next[selected] - 1);
      }
      next[key] += 1;
      return next;
    });
    setSelected(key);
  };

  return (
    <article className="story rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-soft)] px-2.5 py-1 font-medium text-[var(--accent-primary)]">
          <Sparkles className="h-3 w-3" />
          {story.tag}
        </span>
        <span>ناشناس • {story.timeAgo}</span>
      </div>

      <h2 className="mb-2 text-base font-bold leading-snug sm:text-lg">
        {story.title}
      </h2>
      <p className="mb-4 text-[15px] leading-8">{story.body}</p>

      {/* 5-Option Judging Buttons */}
      <p className="mb-3 text-sm font-bold" aria-live="polite">
        {selected ? "بقیه چی گفتن؟" : "حالا تو بگو، تقصیر کیه؟"}
      </p>
      <div className="choices">
        {VERDICT_OPTIONS.map((option) => {
          const isSelected = selected === option.key;
          const count = votes[option.key];
          const percent =
            totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

          return (
            <button
              aria-pressed={isSelected}
              key={option.key}
              type="button"
              onClick={() => handleVote(option.key)}
              className={`relative overflow-hidden rounded-xl border px-1 py-2 text-xs font-medium transition-transform active:scale-[0.97] ${
                isSelected
                  ? "border-[var(--accent-primary)] bg-[var(--bg-soft)] font-bold text-[var(--accent-primary)]"
                  : "border-[var(--border-warm)] bg-[var(--bg-page)] text-[var(--text-main)] hover:border-[var(--accent-primary)]/50"
              }`}
            >
              <span>{option.label}</span>
              {selected !== null && (
                <span className="mr-1.5 text-[11px] opacity-80">
                  {percent.toLocaleString("fa-IR")}٪
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-warm)] pt-3 text-xs text-[var(--text-muted)]">
        <span>{totalVotes.toLocaleString("fa-IR")} رأی ثبت‌شده</span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="h-3.5 w-3.5" />
          {story.commentsCount.toLocaleString("fa-IR")} نظر ناشناس
        </span>
      </div>
    </article>
  );
}
