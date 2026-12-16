import { Flame } from "lucide-react";

export default function TrendingPage() {
  return (
    <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)] p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--bg-soft)] text-[var(--accent-primary)]">
          <Flame className="h-4 w-4" />
        </span>
        <div>
          <h1 className="text-base font-bold sm:text-lg">
            داغ‌ترین و پرچالش‌ترین داستان‌ها
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            مرتب‌شده بر اساس بیشترین رأی و اختلاف نظر
          </p>
        </div>
      </div>

      <p className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--bg-soft)] p-5 text-center text-xs leading-6 text-[var(--text-muted)]">
        این بخش پس از پیاده‌سازی API فید توسط{" "}
        <span className="font-bold">@Zhivar84</span> به داستان‌های واقعی متصل
        می‌شود.
      </p>
    </div>
  );
}
