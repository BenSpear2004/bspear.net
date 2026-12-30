#!/usr/bin/env bash
# Build the site and ship it to a server as a new release.
#   ./deploy/deploy.sh             build, upload, switch to the new release
#   ./deploy/deploy.sh rollback    go back one release
# Needs SSH_HOST, set in the environment or in deploy/.env (not committed).
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f deploy/.env ]]; then source deploy/.env; fi
: "${SSH_HOST:?Set SSH_HOST in deploy/.env}"
DIR=portfolio
PORT="${PORTFOLIO_PORT:-8088}"
# SSH_ARGS is optional, for extra ssh options.
remote() { ssh ${SSH_ARGS:-} "$SSH_HOST" "$@"; }

if [[ "${1:-}" == "rollback" ]]; then
  remote "cd $DIR/releases && cur=\$(readlink current) && prev=\$(ls -1d 2* | sort | awk -v c=\"\$cur\" '\$0 < c' | tail -n 1) && test -n \"\$prev\" && ln -sfn \"\$prev\" next && mv -Tf next current && echo \"Now serving \$prev\""
  exit 0
fi

echo "==> Checking server access"
remote 'docker compose version >/dev/null && echo ok'

echo "==> Building"
npm ci
npm run lint
npm test
npm run build

# The security policy only allows the one inline script in index.html, by hash.
HASH=$(python3 -c "import re,hashlib,base64;s=re.search(r'<script>(.*?)</script>',open('dist/index.html').read(),re.S).group(1);print(base64.b64encode(hashlib.sha256(s.encode()).digest()).decode())")
sed -i.bak -E "s#'sha256-[A-Za-z0-9+/=]+'#'sha256-${HASH}'#g" deploy/nginx.conf && rm -f deploy/nginx.conf.bak

REL=$(date +%Y%m%d-%H%M%S)
echo "==> Uploading release $REL"
remote "mkdir -p $DIR/releases/$REL"
COPYFILE_DISABLE=1 tar --no-xattrs -C dist -cf - . | remote "tar -C $DIR/releases/$REL -xf -"
COPYFILE_DISABLE=1 tar --no-xattrs -C deploy -cf - docker-compose.yml nginx.conf connect.sh | remote "tar -C $DIR --overwrite -xf -"
remote "test -s $DIR/releases/$REL/index.html"

echo "==> Switching over"
remote "cd $DIR/releases && ln -sfn $REL next && mv -Tf next current"
remote "cd $DIR && PORTFOLIO_PORT=$PORT docker compose up -d && PORTFOLIO_PORT=$PORT docker compose restart portfolio"
remote "curl -fsS --retry 5 --retry-connrefused --retry-delay 1 http://127.0.0.1:$PORT/ | grep -q 'Benjamin Spear'"
remote "cd $DIR/releases && ls -1d 2* | sort | head -n -5 | xargs -r rm -rf"
echo "Release $REL is live on the server."
