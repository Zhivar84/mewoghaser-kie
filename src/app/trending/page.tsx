import { StoryFeed } from "@/components/StoryFeed";
import { Flame } from "lucide-react";

export default function TrendingPage() {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--bg-soft)] text-[var(--accent-primary)]">
          <Flame className="h-4 w-4" />
        </span>
        <div>
          <h1 className="text-base font-bold sm:text-lg">داغ‌ترین داستان‌ها</h1>
          <p className="text-xs text-[var(--text-muted)]">
            مرتب‌شده بر اساس بیشترین رأی
          </p>
        </div>
      </div>

      <StoryFeed trending />
    </div>
  );
}
