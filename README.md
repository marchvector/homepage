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
Run-from-source container (`Dockerfile`, `oven/bun` slim). Mirror the auth
chart/helmfile pattern; route `marchvector.com` (apex + `www`) at the service.
