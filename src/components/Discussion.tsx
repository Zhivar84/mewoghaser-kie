"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "@/components/CatIcons";
import { PixelCat } from "./PixelCat";

type Note = { text: string; parent: number | null };
export function Discussion({
  id,
  comments,
}: {
  id: string;
  comments: string[];
}) {
  const key = "tobego:notes:" + id;
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reply, setReply] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [temporary, setTemporary] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    try {
      const values = JSON.parse(sessionStorage.getItem(key) ?? "[]");
      if (Array.isArray(values)) setNotes(values);
    } catch {
      setTemporary(true);
    }
  }, [key]);
  const all: Note[] = [
    ...comments.map((text) => ({ text, parent: null })),
    ...notes,
  ];
  function renderNote(note: Note, i: number) {
    return (
      <div key={i} className="flex items-start gap-2 my-3">
        <PixelCat seed={id + i} size={32} />
        <div className="min-w-0 grow">
          <span className="text-xs font-bold">
            {i < comments.length ? "گربهٔ ناشناس" : "شما"}
          </span>
          <p className="whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]">
            {note.text}
          </p>
          {note.parent === null && (
            <>
              <button
                className="text-xs py-2 text-[var(--accent-primary)]"
                onClick={() => {
                  setReply(i);
                  input.current?.focus();
                }}
              >
                پاسخ
              </button>
              {all.map((child, j) =>
                child.parent === i ? renderNote(child, j) : null,
              )}
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <>
      <button
        className="notes-toggle"
        aria-expanded={open}
        aria-controls={key}
        onClick={() => setOpen(!open)}
      >
        <MessageCircle size={26} />
        {all.length.toLocaleString("fa-IR")} نظر
      </button>
      <section hidden={!open} id={key} className="notes">
        {all.map((n, i) => (n.parent === null ? renderNote(n, i) : null))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            const updated = [...notes, { text: draft.trim(), parent: reply }];
            setNotes(updated);
            setDraft("");
            setReply(null);
            try {
              sessionStorage.setItem(key, JSON.stringify(updated));
            } catch {
              setTemporary(true);
            }
          }}
        >
          {reply !== null && (
            <div className="flex items-center gap-2 text-xs mb-2">
              <span className="truncate">پاسخ به «{all[reply].text}»</span>
              <button
                type="button"
                aria-label="لغو پاسخ"
                onClick={() => setReply(null)}
              >
                <X size={22} />
              </button>
            </div>
          )}
          <textarea
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={600}
            rows={2}
            placeholder="تو چی فکر می‌کنی؟"
            aria-label="نظر ناشناس"
          />
          <div className="flex items-center justify-between gap-2">
            <small>
              {temporary
                ? "نظر فقط تا بارگذاری مجدد می‌مونه."
                : "پیش‌نمایش · نظرت فقط توی همین تب دیده می‌شه."}
            </small>
            <button className="send" disabled={!draft.trim()}>
              {reply === null ? "ثبت نظر" : "ثبت پاسخ"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
