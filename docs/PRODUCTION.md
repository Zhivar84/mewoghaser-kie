# انتشار میوقصر کیه روی اوبونتو

نسخهٔ متصل از Node 24، PostgreSQL 17 و Docker Compose استفاده می‌کند. GitHub Pages همچنان نسخهٔ آزمایشی مستقل است. داده‌های نمونه به سرور منتقل نمی‌شوند.

## دامنه و شبکه

در DNS آروان، رکورد A با نام `mewoghaser-kie` در دامنهٔ `nonnoqteh.ir` باید به IPv4 عمومی سرور اشاره کند. فقط در صورت تنظیم IPv6 سرور، AAAA بسازید. برای حالت مستقیم و صدور اولیهٔ گواهی Caddy، پروکسی این رکورد را در صورت مجاز بودن خاموش کنید. این کار IP مبدأ را نمایان می‌کند. اگر مبدأ باید خصوصی بماند، از گواهی معتبر مبدأ و پراکسی موجود استفاده کنید.

فقط TCP ورودی ۸۰ و ۴۴۳ را برای وب باز کنید. دسترسی مدیریت سرور را به شبکهٔ مورداعتماد محدود کنید. پورت‌های ۳۱۰۰، ۳۰۸۰، ۳۱۹۰ و ۵۴۳۲ نباید عمومی باشند. در حالت CDN، HTTPS تا مبدأ با اعتبارسنجی گواهی و ارسال Host اصلی لازم است. کش /api/* و پاسخ‌های دارای کوکی را غیرفعال کنید. محدودیت‌های مبتنی بر IP در حالت CDN ممکن است چند کاربر را مشترک حساب کنند. IP واقعی را فقط از پراکسی‌های مورداعتماد و به‌روز بپذیرید.

## نصب روی سرور اختصاصی این سایت

[Docker Engine و افزونهٔ Compose](https://docs.docker.com/engine/install/ubuntu/) و git، curl، openssl و iproute2 لازم‌اند. برای راه‌اندازی تازه، داخل ریپو اجرا کنید.

```sh
sh deploy/launch.sh mewoghaser-kie.nonnoqteh.ir
```

این فرمان فایل خصوصی .env.production-server را یک‌بار می‌سازد. یک نسخهٔ رمزگذاری‌شده خارج از سرور نگه دارید. این فایل را در چت یا گیت قرار ندهید. برنامه با حساب محدود به دیتابیس وصل می‌شود. migration و بکاپ از حساب مدیریتی استفاده می‌کنند. Caddy گواهی را می‌گیرد و تمدید می‌کند. هنگام به‌روزرسانی، پیش از اجرای مجدد دستور، نسخهٔ قبلی کد و پشتیبان معتبر داشته باشید. برای مشاهدهٔ وضعیت سرویس‌ها از تابع زیر در همان پوشه استفاده کنید.

```sh
export RELEASE_TAG=$(git rev-parse --short=12 HEAD)
mewo_compose() { docker compose -p mewoghaser --env-file .env.production-server "$@"; }
mewo_compose ps -a
mewo_compose logs --tail 30 edge
```

## وقتی Nginx روی سرور فعال است

ابتدا یک میزبان مجازی با TLS معتبر برای همین زیردامنه بسازید. به سایت‌های دیگر دست نزنید. برای نصب اولیه بدون Caddy از فرمان‌های زیر استفاده کنید. اگر فایل تنظیمات قبلاً ساخته شده، مرحلهٔ configure را رد کنید.

```sh
sh deploy/configure.sh mewoghaser-kie.nonnoqteh.ir
chmod 755 deploy/init-db.sh
export RELEASE_TAG=$(git rev-parse --short=12 HEAD)
mewo_compose() { docker compose -p mewoghaser --env-file .env.production-server -f compose.yaml -f compose.proxy.yaml "$@"; }
mewo_compose build --pull web
mewo_compose up -d --no-build --wait --wait-timeout 240
```

فقط در بلوک HTTPS همان دامنه، مسیرهای [نمونهٔ Nginx](../deploy/nginx-locations.conf) را با تنظیمات موجود تطبیق دهید. پیش از بارگذاری مجدد nginx -t را اجرا کنید. در هر دو حالت، پنل را فقط روی رایانهٔ مدیر با تونل SSH به ۱۲۷.۰.۰.۱ پورت ۳۱۰۰ و تنظیمات ADMIN_TOKEN و APP_ORIGIN متناظر اجرا کنید. توکن را به مرورگر یا کاربر عمومی ندهید.

## پشتیبان و بازیابی آزمایشی

در شروع و هر ۲۴ ساعت یک pg_dump در volume پشتیبان ثبت می‌شود. فایل‌ها پس از حدود ۱۴ روز پاک می‌شوند. فضای دیسک و وضعیت سلامت سرویس backup را پایش کنید. این نسخه روی همان ماشین است. پیش از پذیرش داده‌های واقعی کپی رمزگذاری‌شدهٔ برون‌سروری و هشدار خرابی را برای فضای ذخیره‌سازی خود تنظیم کنید. از فرمان down -v روی سرور اصلی استفاده نکنید.

با تابع mewo_compose متناسب با روش نصب، یک آزمایش بازیابی در دیتابیس تازه انجام دهید. فایل پشتیبان دادهٔ خصوصی دارد.

```sh
set -e
umask 077
mewo_compose exec -T backup sh /backup.sh
archive=$(mewo_compose exec -T backup sh -c 'ls -1t /backups/*.dump | head -1')
test -n "$archive"
scratch="restore_$(date +%s)"
mewo_compose exec -T db createdb -U postgres "$scratch"
mewo_compose exec -T backup pg_restore -d "$scratch" --exit-on-error "$archive"
mewo_compose exec -T db psql -U postgres -d "$scratch" -c 'SELECT count(*) FROM migrations; SELECT count(*) FROM posts;'
```

آمار را با زمان تهیهٔ نسخه مقایسه کنید. پاک‌سازی دیتابیس آزمایشی پس از راستی‌آزمایی با مسئول سرور است. در صورت شکست انتشار، قبل از بازگردانی کد، سازگاری آن نسخه با schema جدید را بررسی کنید. اگر سازگار نیست، سرویس نوشتن را متوقف و نسخهٔ قبلی را به دیتابیس بازیابی‌شدهٔ جداگانه وصل کنید. دادهٔ فعلی را بازنویسی نکنید.

## پذیرش عمومی

از یک شبکهٔ دیگر صفحهٔ اصلی و /api/me را بررسی کنید. مسیر /api/admin/overview باید از اینترنت ۴۰۴ بگیرد. در دو مرورگر مستقل داستان آزمایشی، نظر، رأی، اعلان و حذف را بررسی کنید. پیش از دعوت عمومی، گزارش‌ها، بازیابی، پایش خطا و مسئول رسیدگی به محتوای گزارش‌شده را با تیم مرور کنید.
