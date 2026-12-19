import { html } from "htm/react";
import { connected } from "@/lib/client.js";
import { CommunityRules } from "./CommunityRules.js";
import { authorName } from "./catProfile.js";
export function Byline({ cat, anonymous, onChange }) {
  return html`<div className="text-sm font-normal">
      <p className="leading-7" aria-live="polite">
        به نام${" "}
        <bdi className="font-bold text-[var(--accent-primary)]">
          ${authorName(cat, anonymous ? undefined : cat.profileId)}
        </bdi>
      </p>
      ${
        !cat.profileId &&
        cat.name &&
        html`<p className="text-xs leading-6">
          اسم قبلی پیشی خصوصی بود. برای استفاده از اون کنار نوشته‌هات، یک بار «پیشی من» رو ذخیره کن.
        </p>`
      }
      ${
        cat.profileId &&
        html`<label className="flex items-center gap-2 min-h-11">
          <input
            type="checkbox"
            checked=${anonymous}
            onChange=${(e) => onChange(e.target.checked)}
          />
          اسم و آواتارم روی این نوشته مخفی باشه
        </label>`
      }
      ${
        connected &&
        html`<p className="text-xs leading-6">
          این نوشته برای همه قابل دیدنه. حالت ناشناس اسم رو پنهان می‌کنه و نوشته برای مدیریت به نشستت وصل می‌مونه.
        </p>`
      }
      <${CommunityRules} />
    </div>`;
}
