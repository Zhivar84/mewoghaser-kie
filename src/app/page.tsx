import { StoryFeed } from "@/components/StoryFeed";
import Link from "@/components/AppLink";
import { PenLine } from "@/components/CatIcons";

export default function HomePage() {
  return (
    <>
      <section className="sunset">
        <h1>
          دلت پره؟ <span>تو بگو!</span>
        </h1>
        <p>بی‌اسم بنویس و ببین بقیه چی فکر می‌کنن.</p>
        <Link href="/submit">
          <PenLine size={26} />
          نوشتن داستان
        </Link>
      </section>
      <div className="my-5 flex items-center gap-3 text-lg font-bold">
        <span className="pixel-heart" />
        تازه‌ترین داستان‌ها
        <span className="h-px grow bg-[var(--border-warm)]" />
      </div>
      <StoryFeed />
    </>
  );
}
