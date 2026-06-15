# syntax=docker/dockerfile:1.7
# SPDX-License-Identifier: MPL-2.0
# Static site served by a tiny Bun server. Run-from-source (no build step):
# Bun runs the TypeScript directly and serves ./public.
FROM docker.io/oven/bun:1-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080
COPY package.json ./
COPY src ./src
COPY public ./public
EXPOSE 8080
USER bun
ENTRYPOINT ["bun", "run", "src/serve.ts"]
