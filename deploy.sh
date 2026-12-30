#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
docker compose version >/dev/null
if [[ ! -f .env ]]; then
  domain=${1:-}
  email=${2:-}
  if [[ ! $domain =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]+$ || ! $email =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]+$ ]]; then
    echo 'Usage: ./deploy.sh portfolio.example.com admin@example.com' >&2
    exit 1
  fi
  dbpass=$(openssl rand -hex 32)
  rootpass=$(openssl rand -hex 32)
  adminpass=$(openssl rand -hex 24)
  cat >.env <<CONFIG
STRIKE_SITE=https://$domain
ADMIN_USER=strike_editor
ADMIN_EMAIL=$email
ADMIN_PASSWORD=$adminpass
DB_PASSWORD=$dbpass
DB_ROOT_PASSWORD=$rootpass
CONFIG
fi
# Read literal values without executing the configuration as a shell script.
get_setting() { sed -n "s/^$1=//p" .env; }
site=$(get_setting STRIKE_SITE)
if [[ -n ${1:-} && "https://$1" != "$site" ]]; then
  echo 'This directory is already configured for another domain.' >&2
  exit 1
fi
docker compose build web
docker compose up -d --wait db wordpress
printf '%s\n' "$(get_setting ADMIN_USER)" "$(get_setting ADMIN_EMAIL)" "$(get_setting ADMIN_PASSWORD)" |
  docker compose exec -T --user www-data wordpress php /opt/strike-install.php
docker compose exec -T --user www-data wordpress php -r '
  $json = @file_get_contents("http://127.0.0.1/?rest_route=/strike/v1/portfolio");
  if (!isset(json_decode($json,true)["projects"])) {fwrite(STDERR, "WordPress API check failed\n"); exit(1);}
'
docker compose up -d --wait web
echo "Portfolio $site"
echo "WordPress $site/wp-admin/ — initial login is in .env (ADMIN_USER and ADMIN_PASSWORD)."
