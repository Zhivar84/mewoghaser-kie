import Link from "next/link";
import { ArrowRight, PenLine, ShieldCheck } from "lucide-react";

export default function SubmitPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--bg-card)] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              <PenLine className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                روایت داستان ناشناس
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                بدون نام، بدون ثبت‌نام
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            بازگشت
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--bg-soft)] p-5 text-center text-xs leading-6 text-[var(--text-muted)]">
          <ShieldCheck className="mx-auto mb-2 h-6 w-6 text-[var(--accent-primary)]" />
          فرم ارسال داستان ناشناس و اتصال به{" "}
          <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-[11px]">
            POST /api/stories
          </code>{" "}
          در تسک بعدی اینجا قرار می‌گیرد.
        </div>
      </div>
    </div>
  );
}
