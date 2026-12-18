#!/bin/sh
set -euC
umask 077
host=${1:?Provide a DNS hostname without https://}
case "$host" in *[!A-Za-z0-9.-]*|.*|*.) exit 1;; esac
case "${MEWO_REGISTRY:-docker.io/library}" in
  docker.io/library|docker.arvancloud.ir/library|public.ecr.aws/docker/library)
    true ;;
  *) echo "Unsupported image source" >&2; exit 1 ;;
esac
[ ! -e .env.production-server ] || { echo 'Existing configuration preserved.'; exit 1; }
{
  echo "SITE_HOST=$host"
  echo "MEWO_REGISTRY=${MEWO_REGISTRY:-docker.io/library}"
  for key in POSTGRES_PASSWORD APP_DB_PASSWORD SESSION_SECRET ADMIN_TOKEN; do
    value=$(openssl rand -hex 32)
    echo "$key=$value"
  done
} > .env.production-server
