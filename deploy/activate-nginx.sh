#!/usr/bin/env bash
set -euo pipefail

app_dir="/home/zadkiel/projects/leadflow"
domain="lead.prav-buro.ru"

curl --fail --silent --show-error http://127.0.0.1:8031/api/v1/health >/dev/null
curl --fail --silent --show-error --head http://127.0.0.1:5180/ >/dev/null

sudo cp "$app_dir/deploy/lead.prav-buro.ru.nginx.conf" "/etc/nginx/sites-available/$domain"
sudo ln -sfn "/etc/nginx/sites-available/$domain" "/etc/nginx/sites-enabled/$domain"
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx \
  --domain "$domain" \
  --redirect \
  --non-interactive \
  --agree-tos \
  --register-unsafely-without-email

curl --fail --silent --show-error "https://$domain/api/v1/health"
printf '\nLeadFlow is available at https://%s\n' "$domain"
