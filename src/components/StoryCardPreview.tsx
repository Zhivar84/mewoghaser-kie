"use client";
import { celebrateVote } from "./Companion";

import { CatReaction, VoteCat } from "./CatReaction";
import { useState, useEffect } from "react";
import {
  Crown,
  Bookmark,
  Share2,
  ArrowLeft,
  PawPrint,
} from "@/components/CatIcons";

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
  nickname?: string;
  id: string;
  tag: string;
  timeAgo: string;
  title: string;
  body: string;
  initialVotes: Record<VerdictKey, number>;
  comments: string[];
}

import Link from "next/link";
import { PixelCat } from "./PixelCat";
import { Discussion } from "./Discussion";

const fa = (n: number) => n.toLocaleString("fa-IR");
type Props = {
  story: StoryPreviewItem;
  saved: boolean;
  toggle: () => void;
  next: string | null;
  detail: boolean;
};
export function StoryCardPreview({
  story,
  saved,
  toggle,
  next,
  detail,
}: Props) {
  const { id, title, body, tag, timeAgo, initialVotes, comments } = story;
  const key = "tobego:vote:" + id;
  const [selected, setSelected] = useState<VerdictKey | null>(null);
  const [pulse, setPulse] = useState(0);
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState("");
  const [report, setReport] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      const vote = localStorage.getItem(key);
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
  async function share() {
    const link = new URL(
      process.env.NEXT_PUBLIC_BASE_PATH
        ? process.env.NEXT_PUBLIC_BASE_PATH + url + "/"
        : url,
      window.location.origin,
    ).href;
    setNotice("");
    setFallback("");
    if (navigator.share) {
      try {
        await navigator.share({ title, url: link });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setNotice("لینک داستان کپی شد.");
    } catch {
      setFallback(link);
    }
  }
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
        <button className="underline" onClick={() => hide(false)}>
          برگردوندن
        </button>
      </div>
    );
  return (
    <article
      className="story rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)]"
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
        <button onClick={toggle} aria-pressed={saved} aria-label="ذخیره داستان">
          <Bookmark size={26} />
        </button>
        <button onClick={share} aria-label="اشتراک‌گذاری">
          <Share2 size={26} />
        </button>
      </div>
      <p role="status" className="text-sm">
        {notice}
      </p>
      {fallback && (
        <input
          aria-label="لینک داستان برای کپی"
          className="w-full border p-2"
          dir="ltr"
          readOnly
          value={fallback}
          onFocus={(e) => e.target.select()}
        />
      )}
      <Heading className="mt-4 mb-2 font-bold leading-8 sm:text-lg">
        {detail ? (
          title
        ) : (
          <Link className="hover:underline" href={url}>
            {title}
          </Link>
        )}
      </Heading>
      <p className="text-[15px] leading-8">{body}</p>
      <CatReaction id={id} />
      <div className="poll-title">
        <PawPrint size={21} />
        <strong>
          {selected ? "بقیه چی گفتن؟" : "حالا تو بگو، تقصیر کیه؟"}
        </strong>
        {pulse > 0 && <span key={pulse} className="pixel-heart pop" />}
        <small aria-live="polite">{fa(total)} رأی</small>
      </div>
      <div className={"choices" + (selected ? " results" : "")}>
        {VERDICT_OPTIONS.map(({ key: choice, label }) => {
          const percent = Math.round((votes[choice] * 100) / total);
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
        <Discussion id={id} comments={comments} />
        <button
          className="report"
          aria-expanded={report}
          onClick={() => setReport(!report)}
        >
          گزارش
        </button>
        {next &&
          (detail ? (
            <Link href={"/stories/" + next}>
              داستان بعدی <ArrowLeft size={26} />
            </Link>
          ) : (
            <button
              className="next"
              onClick={() => {
                const target = document.getElementById(next);
                target?.focus({ preventScroll: true });
                target?.scrollIntoView({ block: "start" });
              }}
            >
              داستان بعدی <ArrowLeft size={26} />
            </button>
          ))}
        {report && (
          <div className="w-full py-3 leading-7">
            ارسال گزارش هنوز فعال نیست. می‌تونی داستان رو فقط توی این تب پنهان
            کنی.{" "}
            <button className="underline" onClick={() => hide(true)}>
              پنهان کردن
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
