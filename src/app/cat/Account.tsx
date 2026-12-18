"use client";
import { useEffect, useState } from "react";
import { api, problem } from "@/lib/client";
import type { RecoveryCode } from "@/lib/api";
import { clearWelcomeDestination } from "@/components/FirstVisit";
import { ShieldCheck } from "@/components/CatIcons";
import styles from "./activity.module.css";

export function Account({ welcome = false }: { welcome?: boolean }) {
  const [expires, setExpiry] = useState<string | null>();
  const [issued, show] = useState("");
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [confirmText, confirmDelete] = useState("");
  useEffect(() => {
    let active = true;
    if (!welcome)
      api<{ expiresAt: string | null }>("me/recovery")
        .then((result) => {
          if (active) setExpiry(result.expiresAt);
        })
        .catch((e) => {
          if (active) warn(problem(e));
        });
    const clear = () => show("");
    window.addEventListener("pagehide", clear);
    return () => {
      active = false;
      window.removeEventListener("pagehide", clear);
    };
  }, [welcome]);
  async function run(job: () => Promise<void>) {
    if (busy) return;
    warn("");
    wait(true);
    try {
      await job();
    } catch (e) {
      warn(problem(e));
    } finally {
      wait(false);
    }
  }
  async function leave(path: string, body?: object) {
    await api(path, path === "me" ? "DELETE" : "POST", body);
    show("");
    clearWelcomeDestination();
    try {
      localStorage.setItem(
        "mewoghaser-kie:session-changed",
        String(Date.now()),
      );
    } catch {
      /* other tabs refresh on navigation */
    }
    window.location.replace("/cat");
  }
  return (
    <details
      className={styles.panel}
      onToggle={(e) => {
        if (!e.currentTarget.open) {
          show("");
          confirmDelete("");
        }
      }}
    >
      <summary className="font-bold cursor-pointer">
        <ShieldCheck className="inline-block" size={26} />{" "}
        {welcome
          ? "قبلاً پیشی داشتی؟ بازیابی حساب"
          : "بازیابی، خروج و حذف حساب"}
      </summary>
      <fieldset disabled={busy} className={styles.entry}>
        {!welcome && (
          <>
            <h3 className="font-bold">کد بازیابی یک‌بارمصرف</h3>
            <p>
              با پاک شدن کوکی یا خروج، برای برگشت به حساب به این کد نیاز داری.
              هر کسی کد رو داشته باشه می‌تونه وارد حسابت بشه. فقط یک بار نشونش
              می‌دیم. در جای امن نگهش دار.
            </p>
            {expires && (
              <p>اعتبار کد تا {new Date(expires).toLocaleString("fa-IR")}</p>
            )}
            {issued && (
              <>
                <code
                  dir="ltr"
                  className="block p-3 rounded-xl select-all bg-[var(--bg-soft)]"
                >
                  {issued}
                </code>
                <button onClick={() => show("")}>کد رو ذخیره کردم</button>
              </>
            )}
            <div>
              <button
                disabled={expires === undefined}
                onClick={() =>
                  run(async () => {
                    if (
                      expires &&
                      !confirm("کد قبلی باطل بشه و کد جدید بسازیم؟")
                    )
                      return;
                    const result = await api<RecoveryCode>(
                      "me/recovery",
                      "POST",
                    );
                    show(result.code);
                    setExpiry(result.expiresAt);
                  })
                }
              >
                {expires ? "ساخت کد جایگزین" : "ساخت کد بازیابی"}
              </button>
              {expires && (
                <button
                  onClick={() =>
                    run(async () => {
                      if (!confirm("کد فعلی باطل بشه؟")) return;
                      await api("me/recovery", "DELETE");
                      show("");
                      setExpiry(null);
                    })
                  }
                >
                  لغو کد
                </button>
              )}
            </div>
          </>
        )}
        <form
          className="my-4"
          onSubmit={(e) => {
            e.preventDefault();
            const code = String(
              new FormData(e.currentTarget).get("code"),
            ).trim();
            if (
              confirm(
                "حساب فعلی روی این مرورگر جایگزین می‌شه. بدون کد جداگانه نمی‌تونی بهش برگردی. ادامه می‌دی؟",
              )
            )
              run(() => leave("recover", { code, replaceSession: true }));
          }}
        >
          <label>
            کد بازیابی
            <input
              type="password"
              dir="ltr"
              autoComplete="off"
              name="code"
              required
              minLength={43}
              maxLength={43}
            />
          </label>
          <p>
            بعد از بازیابی، کد مصرف می‌شه و دستگاه قبلی از حساب خارج می‌شه. یک
            کد تازه بساز.
          </p>
          <button>بازیابی حساب</button>
        </form>
        {!welcome && (
          <>
            <button
              onClick={() => {
                if (
                  confirm(
                    "از حساب خارج بشی؟ بدون کد معتبر، دسترسی به این حساب رو از دست می‌دی.",
                  )
                )
                  run(() => leave("logout"));
              }}
            >
              خروج از حساب
            </button>
            <details className="mt-4">
              <summary className="cursor-pointer text-[var(--accent-primary)]">
                حذف دائمی حساب
              </summary>
              <label>
                پروفایل، نوشته‌ها، فعالیت‌ها و مدال‌ها حذف می‌شن و امکان بازگشت
                نیست. برای تأیید بنویس «حذف».
                <input
                  autoComplete="off"
                  value={confirmText}
                  onChange={(e) => confirmDelete(e.target.value)}
                />
              </label>
              <button
                disabled={confirmText.trim() !== "حذف"}
                className="disabled:opacity-40"
                onClick={() => {
                  if (confirm("حساب و نوشته‌هات برای همیشه حذف بشن؟"))
                    run(() => leave("me", { confirm: "DELETE" }));
                }}
              >
                تأیید حذف حساب
              </button>
            </details>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </details>
  );
}
