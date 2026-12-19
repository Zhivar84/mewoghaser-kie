import "@fontsource-variable/vazirmatn";
import { Fragment } from "react";
import { html } from "htm/react";
import { createRoot } from "react-dom/client";
import { AppShell } from "./components/AppShell.js";
import { FirstVisit } from "./components/FirstVisit.js";
import { Session } from "./components/Session.js";
import { ThemeProvider } from "./components/ThemeProvider.js";
import { PwaRegister } from "./components/PwaRegister.js";
import { connected } from "./lib/client.js";
import { pathname } from "./lib/routes.js";
import Link from "./components/AppLink.js";
import Home from "./app/page.js";
import Submit from "./app/submit/page.js";
import Cat from "./app/cat/page.js";
import Support from "./app/support/page.js";
import Trending from "./app/trending/page.js";
import Story from "./app/stories/page.js";

const routes = new Map([
  ["/", [Home, "روایت و قضاوت ناشناس"]],
  ["/submit", [Submit, "نوشتن داستان"]],
  ["/cat", [Cat, "پیشی من"]],
  ["/trending", [Trending, "داغ‌ترین‌ها"]],
  ["/support", [Support, "پشتیبانی"]],
]);

function NotFound() {
  return html`<div><h1>این صفحه رو پیدا نکردیم.</h1>
    <${Link} href="/">برگشت به داستان‌ها<//></div>`;
}
const id = pathname.match(/^\/stories\/([^/]+)$/)?.[1];
const [Page, title] = id
  ? [Story, "داستان"]
  : (routes.get(pathname) ?? [NotFound, "صفحه پیدا نشد"]);
document.title = title + " | میوقصر کیه";
const base = import.meta.env.BASE_URL;
document.body.style.setProperty(
  "--sunset-image",
  "url(" + base + "sunset.png)",
);
document.body.style.setProperty("--heart-image", "url(" + base + "icon.svg)");

function Content() {
  return html`<${Fragment}>
    <${FirstVisit} />
    <${AppShell}><${Page} id=${id} /><//>
  <//>`;
}
const content = html`<${Content} />`;
createRoot(document.getElementById("app")).render(
  html`<${ThemeProvider}>
    ${base === "/" && html`<${PwaRegister} />`}
    ${connected ? html`<${Session}>${content}<//>` : content}
  <//>`,
);
