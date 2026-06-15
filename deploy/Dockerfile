# syntax=docker/dockerfile:1.7
# SPDX-License-Identifier: MPL-2.0
#
# Static site served by a tiny Bun server. Run-from-source (no build step):
# Bun runs the TypeScript directly and serves ./public. The site has no
# dependencies, so there is no `bun install`.
FROM docker.io/oven/bun:1-slim AS runtime
WORKDIR /app
# readOnlyRootFilesystem in the chart → point Bun's writable paths at /tmp
# (mounted as an emptyDir by the Deployment).
ENV NODE_ENV=production \
    PORT=8080 \
    TMPDIR=/tmp \
    XDG_CACHE_HOME=/tmp/.cache \
    BUN_INSTALL_CACHE_DIR=/tmp/.bun-cache
COPY package.json ./
COPY src ./src
COPY public ./public
EXPOSE 8080
USER bun
ENTRYPOINT ["bun", "run", "src/serve.ts"]
