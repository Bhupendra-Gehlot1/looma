# Looma - admin UI

The web app for **Looma**, a small Markdown CMS. People sign in (or continue as a guest), write
pages in [Decap CMS](https://decapcms.org), and publish them through GitHub pull requests. Published
pages are read back through the public site.

| Part                | Where                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Looma UI** (this) | https://looma-cms.netlify.app/                                                             |
| API (via proxy)     | https://looma-cms.netlify.app/looma-service/… (forwards to the service below)              |
| `looma-service`     | https://looma-service.onrender.com/looma-service/health — [repo](https://github.com/Bhupendra-Gehlot1/looma-service) |
| `looma-templates`   | [content repo](https://github.com/Bhupendra-Gehlot1/looma-templates) (pages, accounts, CI) |

## How the three repos fit together

```mermaid
flowchart LR
  B[Browser] -->|same origin| N[Netlify: looma UI]
  N -->|/looma-service/* proxy| R[Render: looma-service]
  R -->|GitHub App: branch + PR + merge| G[(GitHub: looma-templates)]
  G -->|validate-pages check| G
  G -->|page-live callback| R
```

- The UI holds **no secrets and no tokens**. Sessions are HttpOnly cookies set by `looma-service`.
- The browser only ever talks to its own origin. Netlify forwards `/looma-service/*` to Render, so
  cookies are first-party and no CORS is needed for normal use.
- **Save** in the editor opens a pull request in `looma-templates`; **Publish** merges it once the
  `validate-pages` check is green, then waits for the `page-live` callback.

## Routes

| Route                       | Who       | What                                                                 |
| --------------------------- | --------- | -------------------------------------------------------------------- |
| `/login`                    | anyone    | Sign in, register (username + password, no email) or browse as guest |
| `/write`                    | anyone    | "Try Looma": starts a guest session if needed, then opens the editor |
| `/guest`                    | guests    | Index of the public guest pages                                      |
| `/p/<slug>`                 | anyone    | One published guest page                                             |
| `/<username>/pages`         | signed in | The person's own published pages                                     |
| `/<username>/<slug>`        | anyone    | One person's published page, for anyone with the link                |
| `/pages`                    | signed in | The page editor (Decap, embedded from `/decap/`)                     |

## Run locally

Requires Node 22+.

```sh
cp .env.example .env
npm ci
npm run dev          # http://localhost:5173
```

The backend must be running too (`looma-service` on `http://localhost:4000/looma-service`). See its
README for `AUTH_MODE=local` (no login, quickest smoke test) or `AUTH_MODE=jwt` (real sign-in).

| Script                       | Does                              |
| ---------------------------- | --------------------------------- |
| `npm run dev`                | Vite dev server                   |
| `npm run build`              | Typecheck, then production build  |
| `npm run typecheck`          | `tsc --noEmit`                    |
| `npm run lint`               | ESLint                            |
| `npm run format` / `format:check` | Prettier                     |

## Environment variables

Vite inlines these **at build time**, so change them in Netlify and redeploy.
Never put a secret in a `VITE_` variable: the bundle is public.

| Variable                 | Production value                                  | Notes                                              |
| ------------------------ | ------------------------------------------------- | -------------------------------------------------- |
| `VITE_API_BASE_URL`      | `https://looma-cms.netlify.app/looma-service`     | Local: `http://localhost:4000/looma-service`       |
| `VITE_APP_ENVIRONMENT`   | `production`                                      | Label shown in the header only                     |
| `VITE_PAGES_BASE_BRANCH` | `main`                                            | Must equal the service's `PAGES_BASE_BRANCH`       |

## Deploy (Netlify)

`netlify.toml` already holds the build (`npm ci && npm run build`, publish `dist`, Node 22) and the
routing rules, in this order (first match wins):

1. `/looma-service/internal/*` → **404**. The page-live callback must never be reachable through the
   public site; GitHub Actions calls Render directly.
2. `/looma-service/*` → `https://looma-service.onrender.com/looma-service/:splat` (proxy, status 200).
3. `/decap/*` → the Decap editor entry point.
4. `/*` → `/index.html` (single-page-app fallback).

Things to know:

- **Netlify proxies time out after 26 seconds.** Publish waits for the `page-live` callback, so set
  `PAGES_PUBLISH_WAIT_MS=20000` (or lower) on the service. Otherwise Publish can show a 504 even though
  the page merged.
- **Render's free plan sleeps after 15 minutes idle** and takes about a minute to wake. The first request
  after idle will time out at Netlify. Use a paid Render instance for anything real.
- If you add a custom domain, update `VITE_API_BASE_URL` and add the exact origin to the service's
  `CORS_ALLOWED_ORIGINS` (state-changing requests from unlisted origins are refused).
- Changing the Render URL means editing the proxy target in `netlify.toml`; Netlify does not substitute
  environment variables inside that file.

## Troubleshooting

| Symptom                                    | Likely cause                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| First request after a while fails (504)    | Render instance was asleep; retry, or move off the free plan                  |
| Login works, then you are sent back to `/login` | `VITE_API_BASE_URL` points at a different origin than the page, or cookies blocked |
| Saves/registration return 403              | The page's origin is not in the service's `CORS_ALLOWED_ORIGINS`              |
| Editor stays on "In review"                | `validate-pages` failed or never ran on the PR; open the PR in `looma-templates` |
| Publish says "merged, going live" and stalls | `page-live` did not reach the service: check `LOOMA_CALLBACK_URL` / secret    |
| `/pages` shows a blank frame               | `/decap/` blocked: check the iframe/CSP headers in `netlify.toml`             |

## Project layout

```
src/
  auth/          session context, route guards
  components/    shared UI (shadcn-style primitives)
  decap/         Decap config, layouts and the editor entry (loaded in an iframe)
  layouts/       app shell
  lib/           Markdown rendering (marked + DOMPurify), helpers
  pages/         Login, Write, Pages (editor frame), Public (published pages)
  services/      API clients (authenticated and public)
decap/index.html Decap entry page, served at /decap/
netlify.toml     build, proxy and headers
```

Page layouts (article, table, gallery, sections, cards, people, faq, steps, timeline, changelog,
checklist, quotes, stats, links, contact) are defined in `src/decap/layouts.ts` and
`src/decap/config.ts`. The validator in `looma-templates` mirrors them: change all three together.

## Security notes

- Published Markdown is sanitised with DOMPurify before it is rendered.
- Cookies are `HttpOnly` and `SameSite=Lax`; the service refuses writes from origins it does not list.
- Anyone can start a guest session and add a **new** guest page to the public site. Treat guest content as
  untrusted.
