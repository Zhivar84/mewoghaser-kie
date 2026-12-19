import { html } from "htm/react";
import { Fragment } from "react";
import { useEffect, useState, useRef } from "react";
import { api, problem } from "@/lib/client.js";
export function useList(path, single = false, customEmpty = false) {
  const current = useRef(null);
  const [items, set] = useState([]);
  const [cursor, more] = useState(null);
  const [busy, wait] = useState(true);
  const [error, warn] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    current.current = controller;
    const load = () =>
      api(path, "GET", undefined, undefined, controller.signal);
    wait(true);
    warn("");
    set([]);
    more(null);
    const request = single
      ? load().then((item) => ({ items: [item], nextCursor: null }))
      : load();
    request
      .then((page) => {
        if (!controller.signal.aborted) {
          set(page.items);
          more(page.nextCursor);
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) warn(problem(e));
      })
      .finally(() => {
        if (!controller.signal.aborted) wait(false);
      });
    return () => {
      controller.abort();
    };
  }, [path, single, attempt]);
  async function next() {
    if (busy) return;
    const { signal } = current.current;
    if (!cursor) {
      retry((n) => n + 1);
      return;
    }
    wait(true);
    warn("");
    try {
      const page = await api(
        path +
          (path.includes("?") ? "&" : "?") +
          "cursor=" +
          encodeURIComponent(cursor),
        "GET",
        undefined,
        undefined,
        signal,
      );
      if (signal.aborted) return;
      set((old) => [
        ...old,
        ...page.items.filter((v) => !old.some((o) => o.id === v.id)),
      ]);
      more(page.nextCursor);
    } catch (e) {
      if (!signal.aborted) warn(problem(e));
    } finally {
      if (!signal.aborted) wait(false);
    }
  }
  const controls = html`<div role="status" className="text-center text-sm">
    ${
      busy
        ? "در حال دریافت…"
        : html`<${Fragment}>
            ${error}
            ${
              (cursor || error) &&
              html`<button className="cat-secondary" onClick=${next}>
                ${error ? "تلاش دوباره" : "نمایش بیشتر"}
              </button>`
            }
            ${!customEmpty && !error && !items.length && "هنوز چیزی اینجا نیست."}
          <//>`
    }
  </div>`;
  return { items, set, controls, busy, error, cursor };
}
