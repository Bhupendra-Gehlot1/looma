# web-looma

Admin UI for **Looma**: sign-in, the page editor and public guest pages. Pages are Markdown in
git, edited in [Decap CMS](https://decapcms.org) and published through GitHub
checks. The backend is [`looma-service`](../looma-service).

This is the `feat/decap-only-password` branch: Looma signs people in itself (email and
password checked by looma-service with `AUTH_MODE=jwt`; no Okta, no auth-authz, no Access page).
`feat/decap-only` keeps Okta sign-in. Signed-in screen: `/pages`; open to anyone: `/login`, `/guest`, `/p/<name>`. The
documents and content-types screens live on `feat/pages-on-main`.

## Routes

| Route       | Who       | What                                                                                                        |
| ----------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| `/login`    | anyone    | Sign in or create an account (username + password, no email), or continue as guest                          |
| `/guest`    | anyone    | Index of everything published                                                                               |
| `/p/<name>` | anyone    | One published page. A page you publish in the editor appears here under its own name, no change to this app |
| `/<username>/pages`        | signed in | The person's own published pages (`content/users/<username>/`), `/<username>/<name>` for one                         |
| `/pages`    | signed in | The page editor (Decap): their own folder, plus the guest pages for admins                                  |

## How it fits

- Sign-in is looma-service's own: HttpOnly cookies (short-lived access, long-lived refresh), so
  this app stores no token. It calls looma-service directly (`VITE_API_GATEWAY_HOST`) with
  credentials; looma-service lists this app's origin in `CORS_ALLOWED_ORIGINS` and the two hosts
  share a parent domain (`COOKIE_DOMAIN`). A 401 triggers one refresh before sending you to `/login`.
- `/pages` renders `src/pages/Pages/DecapFrame.tsx`: an iframe of `/decap/`.
- `decap/index.html` loads Decap from a pinned CDN script (bundling it ran the
  512 MB container out of memory) and `src/decap/main.ts` starts it with the
  `proxy` backend pointing at looma-service `POST /admin/decap` (with credentials), after reading
  `/admin/me` to build the collections: `my-*` for everyone, the guest ones for admins.
- Save opens a pull request into `develop` of looma-templates; Decap shows
  _In review_ until the GitHub checks pass, then _Ready_; Publish merges it.
- `/guest` and `/p/<name>` read looma-service's public `GET /content/pages[/<name>]`; `/<username>/pages` reads
  `GET /content/me/pages[/<name>]` (session required, own folder only).

## Run

```sh
cp .env.example .env
npm ci
npm run dev        # looma-service on :4000 (AUTH_MODE=jwt, LOOMA_USERS set)
npm run build
```
