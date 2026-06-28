// SPDX-License-Identifier: MPL-2.0
// March Vector homepage — a tiny static file server (Bun). Serves the studio
// site + /privacy + /tos from ./public. Pretty paths map to .html; everything
// else is served from disk with a sane content-type. No framework, no build.

import { join, normalize } from "node:path";
import { APPS, appMarkSvg, defaultAppUrl, type AppId } from "@marchvector/app-catalog";

const PORT = Number(process.env.PORT ?? "8080");
const ROOT = join(import.meta.dir, "../public");

// Fleet app-launcher data — single-sourced from @marchvector/app-catalog so the
// homepage never duplicates the suite list. Each app's public URL is overridable
// server-side via HOMEPAGE_APP_URL_<ID> (e.g. HOMEPAGE_APP_URL_TAROT), else the
// catalog default (`<id>.mvr.tools`, klaxon → klaxon.sh). The mark SVG is baked in
// here so the client launcher stays dumb (no catalog code ships to the browser).
function appUrl(id: AppId): string {
  return process.env[`HOMEPAGE_APP_URL_${id.toUpperCase()}`] || defaultAppUrl(id);
}

const LAUNCHER_APPS = APPS.map((a) => ({
  id: a.id,
  name: a.name,
  tag: a.tag,
  url: appUrl(a.id),
  markSvg: appMarkSvg(a.id, 30),
}));

// One <script> injected before </head> so the client launcher needs no extra
// request. JSON is HTML-escaped at "<" to avoid prematurely closing the tag.
const MV_BOOT = `<script>window.__MV__=Object.assign({},window.__MV__,{apps:${JSON.stringify(
  LAUNCHER_APPS,
).replace(/</g, "\\u003c")}});</script>`;

function injectBoot(html: string): string {
  return html.includes("</head>") ? html.replace("</head>", `${MV_BOOT}</head>`) : html;
}

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  ico: "image/x-icon",
  woff2: "font/woff2",
  ttf: "font/ttf",
  json: "application/json",
  txt: "text/plain; charset=utf-8",
};

// Pretty path → file under ./public. Extend here as pages are added.
const PAGES: Record<string, string> = {
  "/": "index.html",
  "/privacy": "privacy.html",
  "/tos": "tos.html",
};

function contentType(path: string): string {
  return TYPES[path.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
}

async function serveFile(relPath: string): Promise<Response | null> {
  // Confine to ROOT — reject traversal.
  const clean = normalize(relPath).replace(/^(\.\.[/\\])+/, "");
  const abs = join(ROOT, clean);
  if (!abs.startsWith(ROOT)) return null;
  const file = Bun.file(abs);
  if (!(await file.exists())) return null;
  const immutable = clean.startsWith("assets/");
  return new Response(file, {
    headers: {
      "Content-Type": contentType(abs),
      "Cache-Control": immutable ? "public, max-age=3600" : "public, max-age=300",
    },
  });
}

const server = Bun.serve({
  port: PORT,
  idleTimeout: 30,
  async fetch(req) {
    const url = new URL(req.url);
    const path = decodeURIComponent(url.pathname);

    if (path === "/healthz") {
      return Response.json({ ok: true, service: "marchvector-homepage" });
    }

    // Pretty pages (also accept a trailing slash). Inject the fleet launcher
    // boot script so the page ships the catalog-sourced app list inline.
    const page = PAGES[path] ?? PAGES[path.replace(/\/$/, "")];
    if (page) {
      const res = await serveFile(page);
      if (res) {
        const html = injectBoot(await res.text());
        return new Response(html, { headers: res.headers });
      }
    }

    // Static assets and any direct file path.
    if (path !== "/") {
      const res = await serveFile(path.slice(1));
      if (res) return res;
    }

    // 404 → home (single-surface site); keep it simple.
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
  },
});

// eslint-disable-next-line no-console
console.log(`marchvector-homepage listening on :${server.port}`);
