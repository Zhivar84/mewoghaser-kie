import { html } from "htm/react";
import { Fragment } from "react";
import { StoryFeed } from "@/components/StoryFeed.js";
import Link from "@/components/AppLink.js";
import { PenLine } from "@/components/CatIcons.js";
export default function HomePage() {
  return html`<${Fragment}>
      <section className="sunset">
        <h1>
          <span>میوقصر کیه؟</span>
        </h1>
        <p>داستانت رو بنویس و ببین بقیه چی فکر می‌کنن.</p>
        <${Link} href="/submit">
          <${PenLine} size=${26} />
          نوشتن داستان
        <//>
      </section>
      <div className="my-5 flex items-center gap-3 text-lg font-bold">
        <span className="pixel-heart" />
        تازه‌ترین داستان‌ها
        <span className="h-px grow bg-[var(--border-warm)]" />
      </div>
      <${StoryFeed} />
    <//>`;
}
