# Bifrost deployment and security

## Target

Serve `https://bifrost.blinkneuron.eu` through SWAG on Node304 (`192.168.88.98`).
Publish one static image to `ghcr.io/morphem/bifrost:latest` after CI passes on `main`.
Use the Unraid Docker tab or the install script for an explicit update.

The site is public. The container has no application account, API, database, data volume, or runtime secret.
Keep preferences in browser storage. Put shared preferences in the URL fragment so browsers omit them from HTTP requests.
Bundle the comparison data, fonts, and images. Open external sources as links on user action.
The origin and the Bifrost SWAG virtual host disable per-request access logs. SWAG can still log operational errors.

## 1. Node304 port inventory

The inventory covers all 12 templates in `/data/home/projects/*/unraid/*.xml` and all six configurations in
`/data/home/projects/*/deploy/*.conf`. It records template defaults and configured upstreams.
A template can describe a stopped container or an old configuration.

| Host TCP port | Container port | Evidence |
| --- | --- | --- |
| 4000 | 4000 | [DadQuest template](../../../dadquest/unraid/dadquest.xml) |
| 4100 | 4100 | [Overworked template](../../../overworked/unraid/overworked.xml) |
| 4170 | 80 | [Minerals template](../../../minerals/unraid/minerals.xml) |
| 4180 | 8000 | [Frigg template](../../../frigg/unraid/my-frigg.xml) binds `127.0.0.1`. [Ulam's SWAG file](../../../ulam/deploy/ulam.subdomain.conf) points to `192.168.88.98:4180`. The two Ulam audit copies use the same upstream. Count 4180 as reserved. |
| 4190 | 4190 | [Brokkr template](../../../brokkr/unraid/my-brokkr.xml) and [SWAG file](../../../brokkr/deploy/brokkr.subdomain.conf) |
| 4195 | 4195 | [Andvari template](../../../andvari/unraid/my-andvari.xml) and [SWAG file](../../../andvari/deploy/andvari.subdomain.conf) |
| 8390, 8392 | 8080, 7681 | [Lab Oskar template](../../../lab/unraid/lab-oskar.xml) binds `172.18.0.1`. |
| 8391 | 80 | [Sites Oskar template](../../../lab/unraid/sites-oskar.xml) |
| 8490, 8492 | 8080, 7681 | [Lab Krzysztof template](../../../lab/unraid/lab-krzysztof.xml) binds `172.18.0.1`. |
| 8491 | 80 | [Sites Krzysztof template](../../../lab/unraid/sites-krzysztof.xml) |
| 8688 | 8688 | [Kvasir template](../../../kvasir/unraid/my-Kvasir.xml) and [SWAG file](../../../kvasir/deploy/kvasir.blinkneuron.eu.conf) |
| 42343 | 42343 | [Muninn template](../../../muninn/unraid/my-muninn.xml) uses host networking. |

SWAG shares TCP 443 across its virtual hosts. TCP 80 serves the HTTP-01 challenge.
The [Paseo pilot](../../../lab/docs/handoff-paseo-2026-11-25.md) also records Huginn on Node304 TCP 8686.
It records TCP 8690 in the lab container's loopback namespace. The [Homelab inventory](../../../homelab/CLAUDE.md) covers other services.

**Proposed allocation:** Node304 TCP **8692** to container TCP **8080**. The surveyed files contain no reservation for 8692.
Before the first install, check the Node304 Docker tab for existing mappings, including stopped containers.
At the Node304 console, run `ss -lnt '( sport = :8692 )'` to check listeners.
Keep the template, SWAG upstream, and install script on the same host port.
Allow SWAG to reach the port over the LAN. Leave WAN port forwarding limited to the existing SWAG ports.

## 2. Build and container

Use Node.js 24 and commit `package-lock.json`. Use the same Vite build for both destinations.
Set `base: './'`, `build.outDir: 'dist'`, `build.assetsDir: 'assets'`, and `build.assetsInlineLimit: 0`.
Keep all files under `dist/assets/` content-hashed. Reserve `public/` for stable names outside `assets/`.
Move the current illustrations from `public/assets/` into the Vite asset graph before enabling immutable caching.
Keep links to app files relative. Use query or fragment state on the entry page without path-based routing.
[Vite public base path](https://vite.dev/guide/build.html#public-base-path), [Vite asset handling](https://vite.dev/guide/assets.html).

### Dockerfile

The requested `nginx:1.27-alpine` matches the Minerals base image. Use it for a local parity check with a build argument.
Its nginx branch has published vulnerabilities. For a public release, use the patched `nginx:1.30.8-alpine` shown below.
Review the upstream advisories when you update the base image.
[Actual Minerals Dockerfile](../../../minerals/Dockerfile), [nginx advisories](https://nginx.org/en/security_advisories.html),
[Docker Official Image tags](https://github.com/docker-library/official-images/blob/master/library/nginx).

```dockerfile
ARG NGINX_IMAGE=nginx:1.30.8-alpine
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run validate:data && npm run build && npm run check:links \
    && node scripts/render-nginx.mjs

FROM ${NGINX_IMAGE}
LABEL org.opencontainers.image.source="https://github.com/morphem/bifrost"
COPY --from=build /app/nginx.generated.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/ /srv/bifrost/
USER 99:100
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1
ENTRYPOINT ["nginx"]
CMD ["-e", "stderr", "-g", "daemon off;"]
```

Exclude `.git`, `.github`, `node_modules`, `dist`, `publish`, `docs`, `.env*`, and local credentials from the Docker context.
Run nginx as UID 99 and GID 100. Mount a writable `/tmp` for its PID and temporary paths.
Start nginx directly so the image entrypoint scripts do not edit files on a read-only root filesystem.
The image serves only the files under `/srv/bifrost`.

### nginx configuration

Save this as `deploy/nginx.conf.template`. The build replaces `__THEME_HASH__` before the image copies the file.
Declare all response headers at server level. This keeps the security headers on assets and error responses.
[nginx header inheritance](https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header).

```nginx
worker_processes 1;
pid /tmp/nginx.pid;
error_log stderr warn;

events {
    worker_connections 512;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    charset utf-8;
    server_tokens off;
    access_log off;

    client_body_temp_path /tmp/client-body;
    proxy_temp_path /tmp/proxy;
    fastcgi_temp_path /tmp/fastcgi;
    uwsgi_temp_path /tmp/uwsgi;
    scgi_temp_path /tmp/scgi;

    map "$status:$uri" $cache_control {
        ~^(200|206|304):/health$   "no-store";
        ~^(200|206|304):/assets/  "public, max-age=31536000, immutable";
        ~^(200|206|304):          "no-cache";
        default                  "no-store";
    }

    map $status $allow_header {
        405      "GET, HEAD";
        default  "";
    }

    server {
        listen 8080 default_server;
        server_name _;
        root /srv/bifrost;

        add_header Content-Security-Policy "default-src 'none'; script-src 'self' '__THEME_HASH__'; script-src-attr 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer" always;
        add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
        add_header X-Frame-Options "DENY" always;
        add_header Cache-Control $cache_control always;
        add_header Allow $allow_header always;

        if ($request_method !~ ^(GET|HEAD)$) {
            return 405;
        }

        location = /health {
            default_type text/plain;
            if (!-f $document_root/index.html) {
                return 503;
            }
            return 200 "ok\n";
        }

        location ~ (?:^|/)\. {
            return 404;
        }

        location = / {
            try_files /index.html =404;
        }

        location / {
            try_files $uri =404;
        }
    }
}
```

Use external CSS and classes for visual state. Use SVG presentation attributes or canvas for dynamic graphics.
Keep third-party demos as external links. The policy denies frames, inline event handlers, and remote asset loads.
SWAG manages HTTPS and any HSTS policy. Check the public response for conflicting CSP or frame headers.

### Pre-paint theme

Place this block in the source `index.html` head before stylesheets and module scripts.
CSS uses `prefers-color-scheme` until the reader selects a theme. The script applies a saved `bn.theme` before first paint.

```html
<meta name="color-scheme" content="light dark">
<script id="theme-init">
try {
  const theme = localStorage.getItem('bn.theme');
  if (theme === 'dark' || theme === 'light') {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="color-scheme"]').content = theme;
  }
} catch {
  // Keep the system theme if browser storage is unavailable.
}
</script>
```

Use the following `scripts/render-nginx.mjs`. Hash the inline script in the final HTML, including its whitespace.
Normalize line endings as the browser does. Copy the HTML and generated policy from the same build stage.
The hash authorizes one inline script without `unsafe-inline` or a per-request nonce.
[Content Security Policy Level 3](https://www.w3.org/TR/CSP3/#match-element-to-source-list).

```js
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8').replace(/\r\n?/g, '\n');
const scripts = [...html.matchAll(/<script id="theme-init">([\s\S]*?)<\/script>/g)];
if (scripts.length !== 1) {
  throw new Error('Expected one theme-init script in dist/index.html.');
}

const digest = createHash('sha256').update(scripts[0][1], 'utf8').digest('base64');
const template = readFileSync('deploy/nginx.conf.template', 'utf8');
if (template.split('__THEME_HASH__').length !== 2) {
  throw new Error('Expected one theme hash placeholder in the nginx template.');
}

writeFileSync('nginx.generated.conf', template.replace('__THEME_HASH__', `sha256-${digest}`));
```

## 3. GitHub Actions and GHCR

Use the Kvasir workflow structure and restrict package publication to `main` after CI succeeds.
The publish workflow runs from the same commit as its CI caller.
PRs use a read-only token. The publish job uses the automatic token with `contents: read` and `packages: write`.
[Kvasir CI](../../../kvasir/.github/workflows/ci.yml), [Kvasir publish workflow](../../../kvasir/.github/workflows/docker-publish.yml),
[GitHub reusable workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations).

Define these commands in `package.json` before you enable the workflows.

| Command | Required result |
| --- | --- |
| `npm test` | Run tests for fit calculations, URL state, and data validation. Return a nonzero status on failure. |
| `npm run validate:data` | Check schemas, IDs, references, verification dates, source URLs, and metadata snapshots under `src/data/`. Check source URL syntax and HTTPS without network requests. |
| `npm run build` | Build a clean `dist/` from the current sources and metadata snapshot. |
| `npm run check:links` | Check internal links, fragments where applicable, and built asset references at `/` and `/dev/bifrost/`. Fail on missing files or root-relative app assets. |
| `npm run refresh:github` | Run `node scripts/refresh-github.mjs`. Refresh only the GitHub metadata snapshot. |

The link check treats external links as data. Use a separate manual or scheduled check if you need remote availability results.
The metadata script reads GitHub's REST API with a timeout for each request.
Collect stars, license, latest release tag and date, last push date, and GitHub's open issue count.
Name the count according to GitHub's definition, which can include pull requests.
Preserve the checked-in entry on timeout, rate limit, or an invalid response. Preserve its original freshness date.
Use the latest release endpoint separately. Treat a missing release on an accessible repository as a valid empty value.
Restrict authenticated requests to `api.github.com`. Validate repository names from source data.
Never embed the token in data, an image layer, or client code. The refresh step runs only when `BIFROST_REFRESH_GITHUB=true`.
[GitHub repository REST API](https://docs.github.com/en/rest/repos/repos#get-a-repository),
[Latest release API](https://docs.github.com/en/rest/releases/releases#get-the-latest-release).

### `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, master, "claude/**"]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: "24"
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run validate:data
      - run: npm run build
      - run: npm run check:links
      - run: node scripts/render-nginx.mjs

  publish:
    needs: validate
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    permissions:
      contents: read
      packages: write
    uses: ./.github/workflows/docker-publish.yml
```

### `.github/workflows/docker-publish.yml`

```yaml
name: Publish Docker image

on:
  workflow_call:

env:
  IMAGE_NAME: ghcr.io/morphem/bifrost

jobs:
  publish-image:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash
    concurrency:
      group: bifrost-ghcr-latest
      queue: max
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
        with:
          ref: ${{ github.sha }}
          persist-credentials: false
      - uses: actions/setup-node@v6
        if: vars.BIFROST_REFRESH_GITHUB == 'true'
        with:
          node-version: "24"
      - name: Refresh GitHub metadata
        if: vars.BIFROST_REFRESH_GITHUB == 'true'
        env:
          GH_TOKEN: ${{ github.token }}
        run: node scripts/refresh-github.mjs
      - name: Build image
        run: |
          docker build --pull --platform linux/amd64 \
            --label "org.opencontainers.image.revision=$GITHUB_SHA" \
            --tag "$IMAGE_NAME:sha-$GITHUB_SHA" .
      - name: Check image
        run: |
          docker run -d --name bifrost-ci --read-only --cap-drop=ALL \
            --security-opt=no-new-privileges \
            --tmpfs /tmp:rw,noexec,nosuid,nodev,mode=1777,size=16m \
            -p 127.0.0.1:18080:8080 "$IMAGE_NAME:sha-$GITHUB_SHA"
          trap 'docker logs bifrost-ci; docker rm -f bifrost-ci' EXIT
          curl --fail --silent --show-error --retry 10 --retry-connrefused \
            --max-time 3 http://127.0.0.1:18080/health | grep -x ok
          curl --fail --silent --show-error --output /dev/null http://127.0.0.1:18080/
      - name: Log in to GHCR
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Publish commit and latest tags
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          main_sha="$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/main" --jq .object.sha)"
          if [ "$main_sha" != "$GITHUB_SHA" ]; then
            echo "Skip publication because main advanced."
            exit 0
          fi
          docker push "$IMAGE_NAME:sha-$GITHUB_SHA"
          docker tag "$IMAGE_NAME:sha-$GITHUB_SHA" "$IMAGE_NAME:latest"
          docker push "$IMAGE_NAME:latest"
```

The Docker build validates the refreshed data and the final bundle before publication. It uses the checked-in snapshot when refresh is off.
Keep `validate` required on `main`. Publish only after the image smoke check passes.
The queue and main-branch check prevent an older workflow rerun from replacing a newer image.
After the first publish, set GHCR package visibility to public so Unraid can pull without credentials.
The OCI source label links the package to the repository. Record the image digest from the publish log for each deployment.
[GitHub concurrency](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency),
[GHCR permissions and visibility](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).

## 4. Unraid and SWAG

### `unraid/my-Bifrost.xml`

The template defines the image, port, and runtime restrictions. There is no appdata mount.
Use the container port in the WebUI token. Unraid resolves it to the published port.
[Kvasir template](../../../kvasir/unraid/my-Kvasir.xml), [Unraid port substitution](https://github.com/unraid/webgui/blob/master/emhttp/plugins/dynamix.docker.manager/include/DockerClient.php#L279-L290).

```xml
<?xml version="1.0"?>
<Container version="2">
  <Name>bifrost</Name>
  <Repository>ghcr.io/morphem/bifrost:latest</Repository>
  <Registry>https://github.com/morphem/bifrost/pkgs/container/bifrost</Registry>
  <Network>bridge</Network>
  <MyIP/>
  <Shell>sh</Shell>
  <Privileged>false</Privileged>
  <Support>https://github.com/morphem/bifrost/issues</Support>
  <Project>https://github.com/morphem/bifrost</Project>
  <Overview>Compare AI agent control planes, autonomous agents, and ACP-capable tools.</Overview>
  <Category>Tools: Productivity: Other:</Category>
  <WebUI>http://[IP]:[PORT:8080]/</WebUI>
  <TemplateURL>https://raw.githubusercontent.com/morphem/bifrost/main/unraid/my-Bifrost.xml</TemplateURL>
  <ExtraParams>--read-only --cap-drop=ALL --security-opt=no-new-privileges --tmpfs /tmp:rw,noexec,nosuid,nodev,mode=1777,size=16m</ExtraParams>
  <PostArgs/>
  <CPUset/>
  <Config Name="WebUI port" Target="8080" Default="8692" Mode="tcp" Description="Host HTTP port for SWAG." Type="Port" Display="always" Required="true" Mask="false">8692</Config>
</Container>
```

### `deploy/bifrost.blinkneuron.eu.conf`

Use Kvasir's secondary-domain pattern. Install the file in `/mnt/user/appdata/swag/nginx/site-confs/`.
The virtual host allows public access and has no forward-auth include.
[Kvasir SWAG file](../../../kvasir/deploy/kvasir.blinkneuron.eu.conf).

```nginx
server {
    listen 443 ssl;
    listen [::]:443 ssl;

    server_name bifrost.blinkneuron.eu;

    include /config/nginx/ssl.conf;
    access_log off;

    location / {
        include /config/nginx/resolver.conf;

        proxy_http_version 1.1;
        proxy_connect_timeout 60;
        proxy_read_timeout 60;
        proxy_send_timeout 60;
        proxy_redirect http:// $scheme://;

        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Real-IP $remote_addr;

        set $upstream_app 192.168.88.98;
        set $upstream_port 8692;
        set $upstream_proto http;
        proxy_pass $upstream_proto://$upstream_app:$upstream_port;
    }
}
```

### `deploy/install-unraid.sh`

Follow Kvasir's two modes. With `--template`, copy the template and site file. In both modes, update through Unraid.
For the first installation, use Docker → Add Container → `bifrost` after the script copies the template.
Upstream `update_container` preserves the start state of an existing container.
The running-state check directs the operator to the Docker tab before the script attempts an update.
[Kvasir install script](../../../kvasir/deploy/install-unraid.sh),
[Unraid update script](https://github.com/unraid/webgui/blob/master/emhttp/plugins/dynamix.docker.manager/scripts/update_container).

```bash
#!/usr/bin/env bash
set -euo pipefail

BIFROST_SERVER="${BIFROST_SERVER:-root@192.168.88.98}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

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
```

### First deployment and updates

1. Check Node304 port 8692 and the green CI and publish jobs.
2. Make the GHCR package public. Check that the image tag points to the intended commit.
3. Create the Bifrost CNAME with the same public DDNS target as Kvasir or Decks. Keep the BlinkNeuron apex on GitHub Pages.
4. Run the executable install script with `--template`. Add the container in the Docker tab on first install.
5. Append `bifrost.blinkneuron.eu` to SWAG's comma-separated `EXTRA_DOMAINS` in its Unraid template. Preserve the existing domains.
6. Check that public TCP 80 reaches SWAG. Check the nginx configuration with `docker exec swag nginx -t` on Node304.
7. Apply the SWAG template change from the Docker tab. Check the SWAG logs for certificate issuance.
8. Check Bifrost's certificate, root page, and health response from outside the LAN. Check Kvasir after the SWAG change.
9. For image-only updates, run the install script without arguments. Use `--template` for repository template or site file changes.

After an update, compare the running image revision with the commit from the publish job.
On Node304, use `docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' bifrost`.
If the site file changes independently, check nginx configuration and reload SWAG through its supported controls.
Keep a dated copy of any existing template and site file before replacement. The stateless Bifrost container has no data backup step.
For rollback, set the Unraid template's image to the previous tested `sha-<commit>` tag or digest.
Use the Docker tab to apply it. Repeat the Bifrost and Kvasir smoke checks.
[SWAG variables](https://docs.linuxserver.io/images/docker-swag/#parameters),
[Homelab deployment policy](../../../homelab/CLAUDE.md).

## 5. Lab preview

Expose `npm run build:preview` for use in the Bifrost checkout. It runs the production build once and mirrors its output.
Leave `npm run build` as the pure build for CI and Docker. Treat `publish/` as generated output.

```json
{
  "scripts": {
    "build": "vite build",
    "build:preview": "npm run build && rsync -r --checksum --delay-updates --delete-delay dist/ publish/ && diff -qr dist/ publish/"
  }
}
```

Run one preview build at a time. Migrate the existing scaffold page before you enable deletion.
Keep `dist/` and `publish/` out of source control and the Docker build context after that migration.
The checksum copy checks equal-size files. The delete phase removes old output. The diff checks the final tree.
The copy does not run if the build fails. The preview can briefly serve files from both builds during the copy.

The Lab panel serves `publish/` with `Cache-Control: no-store` behind the existing owner login.
Its slash redirect makes relative URLs work at `https://lab.prawdzik.eu/dev/bifrost/`.
The panel serves real files and has no SPA fallback. It does not apply the Bifrost container's CSP.
Test production headers against the container or the SWAG URL.
[Lab preview route](../../../lab/panel/lab/main.py#L202), [Lab route test](../../../lab/panel/tests/test_lab.py#L95).

## Acceptance checks

| Surface | Expected result |
| --- | --- |
| Image and runtime | The image starts as `99:100` with the template restrictions. `GET /health` returns 200 and `ok`. `GET /` returns the comparison app. |
| Cache and errors | Root HTML uses `no-cache`. Existing hashed assets use `public, max-age=31536000, immutable`. Health and 404 responses use `no-store`. A missing asset returns 404. |
| Browser policy | The five security headers appear on public HTML, assets, and origin error responses. The saved theme applies before first paint. The console reports no CSP violations in normal use. |
| Edge routing | HTTPS works with a certificate for Bifrost. A clean browser receives the page without an Authelia redirect. Kvasir still responds. |
| Data refresh | A failed GitHub API request preserves the checked-in entry. The refreshed bundle passes the same data and link checks. |
| Lab preview | The tree diff is empty. HTML, JS, CSS, images, and share state work under both URL bases. The Lab preview still requires the owner login. |

Local checks parsed the workflow YAML and Unraid XML and checked the shell syntax.
A Vite fixture kept the theme script and resolved hashed assets at both URL bases.
An nginx 1.30.8 binary check passed for health, response headers, cache rules, and missing assets.
The preview mirror matched the fixture build after it removed an obsolete file.
The image build, Node304 port, SWAG certificate, and public response checks remain deployment tasks.
