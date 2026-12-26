#!/usr/bin/env bash
# Usage: sudo bash deploy.sh i20.example.com
# Copies the site and adds one nginx site. Other nginx sites are left alone.
set -euo pipefail
DOMAIN="${1:?Give the domain, e.g. i20.example.com}"
[[ "$DOMAIN" =~ ^[a-z0-9.-]+$ ]] || { echo "Bad domain name"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"
CONF="/etc/nginx/sites-available/$DOMAIN"
LINK="/etc/nginx/sites-enabled/$DOMAIN"

command -v nginx >/dev/null || { echo "nginx is not installed. Stopping."; exit 1; }
nginx -t 2>/dev/null || { echo "nginx config is already broken. Fix that first; nothing changed."; exit 1; }

mkdir -p "/var/www/$DOMAIN"
cp -r "$HERE/site/." "/var/www/$DOMAIN/"
find "/var/www/$DOMAIN" -type d -exec chmod 755 {} + -o -type f -exec chmod 644 {} +

if [ -e "$CONF" ]; then
  echo "Site already set up; files updated."
else
  sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/nginx.conf.template" > "$CONF"
  ln -s "$CONF" "$LINK"
  if ! nginx -t; then rm -f "$LINK" "$CONF"; echo "New config failed; removed it. Other sites are unaffected."; exit 1; fi
fi
systemctl reload nginx
echo "Serving http://$DOMAIN"
