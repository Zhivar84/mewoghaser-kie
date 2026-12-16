import Link from "next/link";
import { PenLine } from "lucide-react";
import {
  StoryCardPreview,
  type StoryPreviewItem,
} from "@/components/StoryCardPreview";

const SAMPLE_STORIES: StoryPreviewItem[] = [
  {
    id: "sample-1",
    tag: "شکست عشقی",
    timeAgo: "۲ ساعت پیش",
    title: "بعد از ۲ سال رابطه، سر یه سوءتفاهم کوچیک بلاکم کرد",
    body: "قرار بود آخر هفته همو ببینیم ولی به خاطر کارم مجبور شدم دو ساعت دیرتر برم. قبلش هم خبر دادم اما گفت براش اولویت نیستم و همه‌چیز رو تموم کرد. الان نمی‌دونم من مقصرم یا اون زیادی سخت گرفته.",
    initialVotes: {
      GIRL: 18,
      BOY: 9,
      BOTH: 24,
      NOT_ENOUGH_INFO: 11,
      NO_OPINION: 4,
    },
    commentsCount: 14,
  },
  {
    id: "sample-2",
    tag: "دوراهی رابطه",
    timeAgo: "۵ ساعت پیش",
    title: "پسورد گوشیم رو می‌خواست و من ندادم، قهر کرد",
    body: "هیچ چیز پنهانی ندارم ولی حس می‌کنم حریم شخصی باید بمونه. از اون روز می‌گه حتماً یه چیزی رو قایم می‌کنی. به نظرتون حق با کیه؟",
    initialVotes: {
      GIRL: 31,
      BOY: 7,
      BOTH: 12,
      NOT_ENOUGH_INFO: 6,
      NO_OPINION: 3,
    },
    commentsCount: 22,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      {/* Cozy Welcome Banner */}
      <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-soft)] p-5">
        <h1 className="mb-1.5 text-lg font-bold sm:text-xl">
          دلت پره؟ بدون اسم بنویس، بذار بقیه قضاوت کنن
        </h1>
        <p className="mb-4 text-xs leading-6 text-[var(--text-muted)] sm:text-sm">
          نه ثبت‌نامی لازمه، نه اسمی ثبت می‌شه. داستانت رو تعریف کن یا با یک لمس
          درباره داستان‌های بقیه نظر بده.
        </p>
        <Link
          href="/submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary-hover)] active:scale-[0.98] sm:text-sm"
        >
          <PenLine className="h-4 w-4" />
          داستانت رو ناشناس بنویس
        </Link>
      </section>

      {/* Story Feed */}
      <div className="flex flex-col gap-4">
        {SAMPLE_STORIES.map((story) => (
          <StoryCardPreview key={story.id} story={story} />
        ))}
      </div>
    </div>
  );
}
