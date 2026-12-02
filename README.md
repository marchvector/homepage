# marchvector/homepage

The **March Vector** studio marketing site + legal pages (`marchvector.com`).
Sibling to `marchvector/auth`. Paper aesthetic — warm neutrals, Fraunces
display, a single march-green accent — recreated from the design-system "studio"
UI kit.

## Pages
- `/` — studio homepage (hero, portfolio/Klaxon, about, footer)
- `/privacy` — Privacy Policy
- `/tos` — Terms of Service

`/privacy` and `/tos` live here (the public marketing surface), not under the
account portal. They carry the real legal specifics (March Vector LLC, Ohio).

## Layout
- `public/` — the static site: `index.html`, `privacy.html`, `tos.html`,
  `assets/site.css` (brand tokens + responsive layout + legal prose),
  `assets/nav.js` (mobile drawer), `assets/march-vector-mark.svg`.
- `src/serve.ts` — a ~60-line Bun static server. Pretty paths (`/`, `/privacy`,
  `/tos`) map to the HTML files; `assets/*` served from disk. `/healthz` for
  probes. No build step — Bun runs the TS directly.

## Conventions
- **Static-first.** The design prototype used runtime React for one hamburger
  toggle; production is plain HTML/CSS + a few lines of vanilla JS. No framework.
- **Fonts** (Fraunces / Inter / JetBrains Mono) load from Google Fonts, matching
  the design. Self-host later if desired.
- **Bun + TypeScript**, ESM. MPL-2.0.

## Run
```sh
bun run dev      # http://localhost:8080  (hot reload)
bun run start    # production
```

## Deploy
Mirrors the `auth` repo's conventions so infra's flow is uniform.

- `deploy/Dockerfile` — run-from-source (`oven/bun` slim), read-only-rootfs safe
  (Bun caches → `/tmp`).
- `deploy/helm/homepage/` — Helm chart: Deployment (2 replicas, `/healthz`
  probes), Service, Ingress (apex + `www`), PodDisruptionBudget, opt-in
  NetworkPolicy. No DB/secret/signing-key/controller — it's a stateless static
  site.
- `.github/workflows/ci.yml` — boot-and-smoke (every route 200) + `helm lint`.
- `.github/workflows/release.yml` — on a `v*` tag: smoke → build/push
  `ghcr.io/marchvector/homepage` image → publish the OCI Helm chart
  (`oci://ghcr.io/marchvector/charts`) → GitHub release. Same shape as auth.

Cut a release with `git tag v0.1.0 && git push origin v0.1.0`; infra then runs a
helmfile release pointing at the published chart and routes `marchvector.com`
(apex + `www`) at the service. This is the apex that
`account.marchvector.com/privacy|/tos` redirect to — keep both live together.

### GitHub Pages (static fallback)
`.github/workflows/pages.yml` exports `public/` as a static site
(`bun run build:static` → `dist/`, with `CNAME`=`marchvector.com`) and deploys
it to GitHub Pages on every push to `main` (or manually via *Run workflow*).
It runs on GitHub-hosted runners, so it doesn't depend on the cluster. If the
private `@marchvector/app-catalog` package can't be installed there, the site
still builds — only the nav app-launcher is omitted.
