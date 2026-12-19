import { html } from "htm/react";
import Link from "@/components/AppLink.js";
import { ArrowRight } from "@/components/CatIcons.js";
import { StoryFeed } from "@/components/StoryFeed.js";
import { SAMPLE_STORIES } from "@/components/sampleStories.js";
import { connected } from "@/lib/client.js";

export default function Story({ id }) {
  const valid = connected
    ? /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)
    : SAMPLE_STORIES.some((story) => story.id === id);
  return html`<div>
    <${Link} className="inline-flex items-center gap-2 mb-4 text-sm" href="/">
      <${ArrowRight} /> همه داستان‌ها
    <//>
    ${valid ? html`<${StoryFeed} detail=${id} />` : html`<p>این داستان پیدا نشد.</p>`}
  </div>`;
}
