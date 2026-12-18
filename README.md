# میوقصر کیه (mewoghaser-kie)

یک وب‌اپلیکیشن ریسپانسیو و اپ‌مانند (Mobile-First & Desktop) برای روایت **ناشناس** داستان‌های عاشقانه و شکست‌های عشقی و **قضاوت ناشناس** آن‌ها توسط کاربران دیگر — **بدون نیاز به ثبت‌نام یا ورود**.

## ایده اصلی (Core Concept)
- **بدون ثبت‌نام و کاملاً ناشناس:** کاربران بدون ساخت اکانت و بدون ذکر نام، داستان خودشان را می‌نویسند.
- **قضاوت جمعی:** سایر کاربران (باز هم بدون نام و ثبت‌نام) داستان را می‌خوانند و رأی می‌دهند که مقصر کیست:
  - میوقصر دختره
  - میوقصر پسره
  - میوقصر هردوشونن
  - اطلاعات کافی نیست
  - نظری ندارم / رد کردن
- **نمایش نتایج زنده:** پس از ثبت رأی، درصد آرای جامعه و نظرات ناشناس نمایش داده می‌شود.

## Team
- **@nonnoqteh** — Full-Stack Developer
- **@Zhivar84** — Full-Stack Developer

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/nonnoqteh/mewoghaser-kie.git
   cd mewoghaser-kie
   ```
2. Check [`TASKS.md`](./TASKS.md) for the task division, feature breakdown, and Git workflow.

## Workflow
- Keep `main` clean and deployable.
- Create a branch per feature: `feat/<feature-name>` or `fix/<bug-name>`.
- Open a Pull Request (PR) and have the other teammate review before merging.

## GitHub Pages

[پیش‌نمایش عمومی میوقصر کیه](https://nonnoqteh.github.io/mewoghaser-kie/)

نسخهٔ نمایشی از شاخهٔ `gh-pages` منتشر می‌شود. رأی و نظر محلی‌اند و ارسال داستان روی این نسخه غیرفعال است.

برای انتشار نسخهٔ تازه از شاخهٔ فرانت‌اند در محیط لینوکس یا macOS با دسترسی نوشتن به ریپو، `npm ci` و سپس `npm run deploy:pages` را اجرا کنید. برای ساخت بدون انتشار از `npm run build:pages` استفاده کنید. خروجی در `out/` قرار می‌گیرد. تغییر شاخه‌های دیگر به‌تنهایی سایت را به‌روز نمی‌کند.
