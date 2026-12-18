import { CommunityRules } from "./CommunityRules";
import { authorName, type CatProfile } from "./catProfile";

export function Byline({ cat }: { cat: CatProfile }) {
  return (
    <div className="text-sm font-normal">
      <p className="leading-7" aria-live="polite">
        نام نویسنده‌ات{" "}
        <bdi className="font-bold text-[var(--accent-primary)]">
          {authorName(cat, cat.profileId)}
        </bdi>
      </p>
      {!cat.profileId && cat.name && (
        <p className="text-xs leading-6">
          اسم قبلی پیشی خصوصی بود. برای استفاده از اون کنار نوشته‌هات، یک بار
          «پیشی من» رو ذخیره کن.
        </p>
      )}
      <CommunityRules />
    </div>
  );
}
