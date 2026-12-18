"use client";
import { readStored } from "./readStored";
import { celebrateVote } from "./Companion";

import { StoryPoster } from "./StoryPoster";
import { VoteCat } from "./CatReaction";
import { useState, useEffect } from "react";
import {
  ReportCat,
  HideCat,
  ReplyCat,
  Crown,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  PawPrint,
} from "@/components/CatIcons";

type VerdictKey = "GIRL" | "BOY" | "BOTH" | "NOT_ENOUGH_INFO" | "NO_OPINION";

interface VerdictOption {
  key: VerdictKey;
  label: string;
}

const VERDICT_OPTIONS: VerdictOption[] = [
  { key: "GIRL", label: "میوقصر دختره" },
  { key: "BOY", label: "میوقصر پسره" },
  { key: "BOTH", label: "میوقصر هردوشونن" },
  { key: "NOT_ENOUGH_INFO", label: "اطلاعات کافی نیست" },
  { key: "NO_OPINION", label: "نظر ندم" },
];

export interface StoryPreviewItem {
  profileId?: string;
  local?: boolean;
  nickname?: string;
  id: string;
  tag: string;
  timeAgo: string;
  title: string;
  body: string;
  initialVotes: Record<VerdictKey, number>;
  initialLikes?: number;
  initialDislikes?: number;
  comments: string[];
}

import Link from "@/components/AppLink";
import { PixelCat } from "./PixelCat";
import { Discussion } from "./Discussion";

const fa = (n: number) => n.toLocaleString("fa-IR");
type Props = {
  story: StoryPreviewItem;
  saved: boolean;
  toggle: () => void;
  previous: string | null;
  next: string | null;
  detail: boolean;
};
export function StoryCardPreview({
  story,
  saved,
  toggle,
  previous,
  next,
  detail,
}: Props) {
  const { id, title, body, tag, timeAgo, initialVotes, comments } = story;
  const key = "mewoghaser-kie:vote:" + id;
  const likeKey = "mewoghaser-kie:like:" + id;
  const [rating, setRating] = useState<1 | 0 | -1>(0);
  useEffect(() => {
    function syncLike() {
      try {
        const saved = localStorage.getItem(likeKey);
        setRating(saved === "1" ? 1 : saved === "-1" ? -1 : 0);
      } catch {
        setNotice("ذخیره‌سازی در مرورگر در دسترس نیست.");
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === likeKey || event.key === null) syncLike();
    }
    syncLike();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", syncLike);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", syncLike);
    };
  }, [likeKey]);
  function rateStory(value: 1 | -1) {
    const updated = rating === value ? 0 : value;
    setRating(updated);
    if (updated) celebrateVote();
    try {
      if (updated) localStorage.setItem(likeKey, String(updated));
      else localStorage.removeItem(likeKey);
    } catch {
      setNotice("واکنشت فقط در این صفحه می‌مونه.");
    }
  }
  const [selected, setSelected] = useState<VerdictKey | null>(null);
  const [pulse, setPulse] = useState(0);
  const [notice, setNotice] = useState("");
  const [report, setReport] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      const vote = readStored(localStorage, key);
      setSelected(VERDICT_OPTIONS.find((v) => v.key === vote)?.key ?? null);
      setHidden(sessionStorage.getItem("hidden:" + id) === "yes");
    } catch {
      setNotice("ذخیره‌سازی در مرورگر در دسترس نیست.");
    }
  }, [key, id]);
  const votes = { ...initialVotes };
  if (selected) votes[selected]++;
  const total = Object.values(votes).reduce((a, b) => a + b, 0);
  const best = Math.max(...Object.values(votes));
  const url = "/stories/" + id;
  function hide(value: boolean) {
    setHidden(value);
    setReport(false);
    try {
      sessionStorage.setItem("hidden:" + id, value ? "yes" : "no");
    } catch {
      setNotice("تغییر فقط در این صفحه اعمال شد.");
    }
  }
  const Heading = detail ? "h1" : "h2";
  if (hidden)
    return (
      <div
        id={id}
        tabIndex={-1}
        className="flex items-center justify-between text-sm py-4"
      >
        داستان پنهان شد.
        <button className="cat-secondary" onClick={() => hide(false)}>
          <ReplyCat size={28} />
          برگردوندن
        </button>
      </div>
    );
  return (
    <article
      className="story [&>p]:whitespace-pre-wrap [&>p]:[overflow-wrap:anywhere] rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)]"
      tabIndex={-1}
      id={id}
    >
      <div className="cat-meta">
        <PixelCat seed={id} happy={!!selected} />
        <div className="grow">
          <b className="[overflow-wrap:anywhere]">
            <bdi>{story.nickname?.trim() || "گربهٔ ناشناس"}</bdi>
          </b>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {timeAgo} · {tag}
          </div>
        </div>
        {!story.local && (
          <>
            <button
              onClick={toggle}
              aria-pressed={saved}
              aria-label="ذخیره داستان"
            >
              <Bookmark size={26} />
            </button>
            <StoryPoster
              data={{
                id,
                title,
                body,
                tag,
                results: selected
                  ? VERDICT_OPTIONS.map(({ key, label }) => ({
                      label,
                      percent: Math.round((100 * votes[key]) / total),
                    }))
                  : [],
              }}
            />
          </>
        )}
      </div>
      <p role="status" className="text-sm">
        {notice}
      </p>
      <Heading className="mt-4 mb-2 [overflow-wrap:anywhere] font-bold leading-8 sm:text-lg">
        {detail || story.local ? (
          title
        ) : (
          <Link className="hover:underline" href={url}>
            {title}
          </Link>
        )}
      </Heading>
      <p className="text-[15px] leading-8">{body}</p>
      <div className="poll-title">
        <PawPrint size={21} />
        <strong>{selected ? "بقیه چی گفتن؟" : "به نظرت میوقصر کیه؟"}</strong>
        {pulse > 0 && <span key={pulse} className="pixel-heart pop" />}
        <small aria-live="polite">{fa(total)} رأی</small>
      </div>
      <div className={"choices" + (selected ? " results" : "")}>
        {VERDICT_OPTIONS.map(({ key: choice, label }) => {
          const percent = total ? Math.round((votes[choice] * 100) / total) : 0;
          return (
            <button
              key={choice}
              aria-pressed={selected === choice}
              onClick={() => {
                if (selected === choice) return;
                setPulse((p) => p + 1);
                setSelected(choice);
                celebrateVote();
                try {
                  localStorage.setItem(key, choice);
                } catch {
                  setNotice("رأی فقط در این صفحه می‌مونه.");
                }
              }}
            >
              {selected && (
                <span className="meter" style={{ width: percent + "%" }} />
              )}
              <VoteCat mood={choice} />
              {label}
              {selected && votes[choice] === best && (
                <Crown size={24} label="بیشترین رأی" />
              )}
              {selected && <b>{fa(percent)}٪</b>}
            </button>
          );
        })}
      </div>
      <footer className="actions">
        {([1, -1] as const).map((value) => {
          const positive = value === 1;
          const initial = positive ? story.initialLikes : story.initialDislikes;
          return (
            <button
              key={value}
              type="button"
              className={positive ? "story-like" : "story-dislike"}
              aria-pressed={rating === value}
              onClick={() => rateStory(value)}
            >
              <VoteCat mood={positive ? "agree" : "disagree"} />
              <span className="action-label">
                {positive ? "لایک" : "دیس‌لایک"}{" "}
                <span className="action-count" aria-live="polite">
                  {fa((initial ?? 0) + Number(rating === value))}
                </span>
              </span>
            </button>
          );
        })}
        <Discussion id={id} comments={comments} />
        <button
          className="report"
          aria-expanded={report}
          aria-controls={"report-" + id}
          onClick={() => setReport(!report)}
        >
          <ReportCat size={36} /> گزارش
        </button>
        {previous && next && (
          <nav className="story-nav" aria-label="جابه‌جایی بین داستان‌ها">
            {[
              {
                direction: "next",
                targetId: next,
                label: "داستان بعدی",
                Icon: ArrowRight,
              },
              {
                direction: "previous",
                targetId: previous,
                label: "داستان قبلی",
                Icon: ArrowLeft,
              },
            ].map(({ direction, targetId, label, Icon }) => {
              const content = (
                <>
                  <Icon size={36} />
                  {label}
                </>
              );
              return detail ? (
                <Link
                  key={direction}
                  className={direction}
                  href={"/stories/" + targetId}
                >
                  {content}
                </Link>
              ) : (
                <button
                  key={direction}
                  type="button"
                  className={direction}
                  onClick={() => {
                    const target = document.getElementById(targetId);
                    target?.focus({ preventScroll: true });
                    target?.scrollIntoView({ block: "start" });
                  }}
                >
                  {content}
                </button>
              );
            })}
          </nav>
        )}
        <div id={"report-" + id} hidden={!report} className="report-panel">
          ارسال گزارش هنوز فعال نیست. می‌تونی داستان رو فقط توی این تب پنهان
          کنی.{" "}
          <button className="cat-secondary" onClick={() => hide(true)}>
            <HideCat size={30} />
            پنهان کردن
          </button>
        </div>
      </footer>
    </article>
  );
}
