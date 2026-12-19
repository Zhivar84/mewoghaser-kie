import { html } from "htm/react";
import { linkPath } from "@/lib/routes.js";

export default function AppLink({ href, ...props }) {
  return html`<a
    href=${linkPath(href, import.meta.env.BASE_URL)}
    ...${props}
  />`;
}
