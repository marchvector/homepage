// SPDX-License-Identifier: MPL-2.0
// Static export of the homepage for GitHub Pages (or any static host).
// Copies ./public → ./dist and writes CNAME + .nojekyll + 404.html.
//
// GitHub Pages resolves /privacy → privacy.html and /tos → tos.html on its own,
// so the pretty paths keep working with no rewrites.

import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const SRC = join(ROOT, "public");
const OUT = join(ROOT, process.env.OUT_DIR ?? "dist");
const DOMAIN = process.env.PAGES_DOMAIN ?? "marchvector.com";

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(SRC, OUT, { recursive: true });

// Single-surface site: unknown paths fall back to the homepage.
await cp(join(OUT, "index.html"), join(OUT, "404.html"));
await writeFile(join(OUT, "CNAME"), `${DOMAIN}\n`);
await writeFile(join(OUT, ".nojekyll"), "");

console.log(`built ${OUT} for ${DOMAIN}`);
