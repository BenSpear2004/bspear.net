#!/usr/bin/env bash
# Run on the server once: asks for the Cloudflare Tunnel token and starts the tunnel.
set -euo pipefail
cd "$(dirname "$0")"
if [[ -t 0 ]]; then
  read -rsp "Paste your tunnel token, then press Enter (nothing will show): " INPUT
  echo
else
  INPUT=$(cat) # piped in, for example from the clipboard
fi
TOKEN=$(grep -oE 'eyJ[A-Za-z0-9+/=_-]{40,}' <<<"$INPUT" | tail -n 1 || true)
if [[ -z "$TOKEN" ]]; then
  echo "That doesn't look like a tunnel token. It should start with eyJ. Nothing was changed."
  exit 1
fi
umask 077
rm -f .env
printf 'COMPOSE_PROFILES=tunnel\nTUNNEL_TOKEN=%s\n' "$TOKEN" > .env
docker compose up -d
for _ in $(seq 1 20); do
  if docker logs bspear-tunnel 2>&1 | grep -q "Registered tunnel connection"; then
    echo "Connected. Cloudflare can now reach your site."
    exit 0
  fi
  sleep 1
done
echo "The tunnel started but hasn't connected yet. Check: docker logs bspear-tunnel"
exit 1
