#!/bin/sh
set -eu
umask 077
backup(){
  file="/backups/mewo-$(date -u +%Y%m%dT%H%M%SZ).dump"
  pg_dump --no-owner -Fc -f "$file.part"
  pg_restore -l "$file.part" >/dev/null
  mv "$file.part" "$file"
  find /backups -name 'mewo-*.dump' -type f -mtime +13 -delete
  echo "Saved $file"
}
backup
if [ "${1:-}" = daily ]; then
  while sleep 86400; do backup; done
fi
