import Link from "next/link";
import { PenLine } from "lucide-react";
import { StoryCardPreview } from "@/components/StoryCardPreview";

import { SAMPLE_STORIES } from "@/components/sampleStories";

export default function HomePage() {
  return (
    <>
      <section className="sunset">
        <h1>
          دلت پره؟ <span>تو بگو!</span>
        </h1>
        <p>بی‌اسم بنویس و ببین بقیه چی فکر می‌کنن.</p>
        <Link href="/submit">
          <PenLine size={17} />
          نوشتن داستان
        </Link>
      </section>
      <div className="my-5 flex items-center gap-3 text-lg font-bold">
        <span className="pixel-heart" />
        تازه‌ترین داستان‌ها
        <span className="h-px grow bg-[var(--border-warm)]" />
      </div>
      <div className="grid gap-5">
        {SAMPLE_STORIES.map((story) => (
          <StoryCardPreview key={story.id} story={story} />
        ))}
      </div>
    </>
  );
}
