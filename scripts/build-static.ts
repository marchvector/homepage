// SPDX-License-Identifier: MPL-2.0
// Static export of the homepage for GitHub Pages (or any static host).
// Copies ./public → ./dist, writes CNAME + .nojekyll + 404.html, and — when
// @marchvector/app-catalog is installed — injects the same window.__MV__ boot
// script serve.ts adds at request time. If the catalog can't be installed (it
// lives on the private Nexus registry), the pages still build; the app-launcher
// simply hides itself (app-launcher.js no-ops when the app list is empty).
//
// GitHub Pages resolves /privacy → privacy.html and /tos → tos.html on its own,
// so the pretty paths keep working with no rewrites.

import { cp, mkdir, readFile, rm, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const SRC = join(ROOT, "public");
const OUT = join(ROOT, process.env.OUT_DIR ?? "dist");
const DOMAIN = process.env.PAGES_DOMAIN ?? "marchvector.com";

async function bootScript(): Promise<string | null> {
  try {
    const { APPS, appMarkSvg, defaultAppUrl } = await import("@marchvector/app-catalog");
    const apps = APPS.map((a: { id: string; name: string; tag: string }) => ({
      id: a.id,
      name: a.name,
      tag: a.tag,
      url: process.env[`HOMEPAGE_APP_URL_${a.id.toUpperCase()}`] || defaultAppUrl(a.id),
      markSvg: appMarkSvg(a.id, 30),
    }));
    return `<script>window.__MV__=Object.assign({},window.__MV__,{apps:${JSON.stringify(apps).replace(/</g, "\\u003c")}});</script>`;
  } catch (err) {
    console.warn(`! @marchvector/app-catalog unavailable — building without the app launcher (${(err as Error).message})`);
    return null;
  }
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(SRC, OUT, { recursive: true });

const boot = await bootScript();
if (boot) {
  for (const f of await readdir(OUT)) {
    if (!f.endsWith(".html")) continue;
    const p = join(OUT, f);
    const html = await readFile(p, "utf8");
    if (html.includes("</head>")) await writeFile(p, html.replace("</head>", `${boot}</head>`));
  }
}

// Single-surface site: unknown paths fall back to the homepage.
await cp(join(OUT, "index.html"), join(OUT, "404.html"));
await writeFile(join(OUT, "CNAME"), `${DOMAIN}\n`);
await writeFile(join(OUT, ".nojekyll"), "");

console.log(`built ${OUT} for ${DOMAIN}${boot ? " (with app launcher)" : ""}`);
