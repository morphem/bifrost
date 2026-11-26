#!/usr/bin/env bash
set -euo pipefail

BIFROST_SERVER="${BIFROST_SERVER:-root@192.168.88.98}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Copy the template and site file in template mode.
if [ "${1:-}" = "--template" ]; then
  scp -q "$here/unraid/my-Bifrost.xml" \
    "$BIFROST_SERVER:/boot/config/plugins/dockerMan/templates-user/my-Bifrost.xml"
  scp -q "$here/deploy/bifrost.blinkneuron.eu.conf" \
    "$BIFROST_SERVER:/mnt/user/appdata/swag/nginx/site-confs/bifrost.blinkneuron.eu.conf"
fi

ssh "$BIFROST_SERVER" bash -s <<'REMOTE'
set -euo pipefail

if [ ! -f /boot/config/plugins/dockerMan/templates-user/my-Bifrost.xml ]; then
  echo "Run the install script with --template first." >&2
  exit 1
fi

if [ "$(docker container inspect --format '{{.State.Running}}' bifrost 2>/dev/null || true)" != true ]; then
  echo "Add or start bifrost in the Unraid Docker tab, then rerun this script." >&2
  exit 1
fi

/usr/local/emhttp/plugins/dynamix.docker.manager/scripts/update_container bifrost >/dev/null
if ! curl --fail --silent --show-error --retry 10 --retry-connrefused --max-time 3 \
    http://127.0.0.1:8692/health | grep -x ok; then
  docker logs --tail 40 bifrost
  exit 1
fi
curl --fail --silent --show-error --output /dev/null http://127.0.0.1:8692/
REMOTE
