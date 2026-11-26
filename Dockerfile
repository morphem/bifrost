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
# Use the Unraid application user and group.
USER 99:100
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1
# Start nginx directly for a read-only root filesystem.
ENTRYPOINT ["nginx"]
CMD ["-e", "stderr", "-g", "daemon off;"]
