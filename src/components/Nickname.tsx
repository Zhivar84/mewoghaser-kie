"use client";
import { CommunityRules } from "./CommunityRules";
import { useId } from "react";

export function readNickname(data: FormData) {
  return String(data.get("nickname") ?? "").trim() || undefined;
}

export function Nickname() {
  const hint = useId();
  return (
    <div className="mb-3 text-sm">
      <label className="block font-bold">
        نام مستعار <span className="text-xs font-normal">(اختیاری)</span>
        <input
          name="nickname"
          autoComplete="off"
          maxLength={24}
          aria-describedby={hint}
          placeholder="مثلاً پیشیِ دارچینی"
          className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border-warm)] bg-[var(--bg-page)] px-3 py-2 text-base font-normal focus:ring-2 focus:ring-[var(--accent-primary)]"
        />
      </label>
      <p
        id={hint}
        className="mt-1 text-xs font-normal leading-6 text-[var(--text-muted)]"
      >
        برای حفظ حریم خصوصی، یه اسم ساختگی انتخاب کن و از اسم واقعی خودت یا بقیه
        استفاده نکن. اگه خالی بذاری، «گربهٔ ناشناس» نشون داده می‌شه.
      </p>
      <CommunityRules />
    </div>
  );
}
