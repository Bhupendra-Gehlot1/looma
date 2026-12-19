# web-looma

Admin UI for **Looma**: sign-in, the page editor and public guest pages. Pages are
Markdown in git, edited in [Decap CMS](https://decapcms.org) and published through
GitHub checks. The backend is [`looma-service`](../looma-service).

This app signs people in itself through looma-service (username and password checked
by the service with `AUTH_MODE=jwt`). There is no external IdP and no API
gateway in front of either app. The browser calls looma-service directly.

## Routes

| Route               | Who       | What                                                                                         |
| ------------------- | --------- | -------------------------------------------------------------------------------------------- |
| `/login`            | anyone    | Sign in or create an account (username + password, no email), or continue as guest           |
| `/guest`            | anyone    | Index of everything published                                                                |
| `/p/<name>`         | anyone    | One published page                                                                           |
| `/<username>/pages` | signed in | The person's own published pages (`content/users/<username>/`), `/<username>/<name>` for one |
| `/pages`            | signed in | The page editor (Decap): their own folder, plus the guest pages for admins                   |

## How it fits

- Sign-in is looma-service's own: HttpOnly cookies (short-lived access, long-lived
  refresh), so this app stores no token. It calls looma-service directly
  (`VITE_API_BASE_URL`) with credentials; looma-service lists this app's origin in
  `CORS_ALLOWED_ORIGINS`. A 401 triggers one refresh before sending you to `/login`.
- `/pages` renders `src/pages/Pages/DecapFrame.tsx`: an iframe of `/decap/`.
- `decap/index.html` loads Decap from a pinned CDN script and `src/decap/main.ts`
  starts it with the `proxy` backend pointing at looma-service
  `POST /admin/decap` (with credentials), after reading `/admin/me` to build the
  collections: `my-*` for everyone, the guest ones for admins.
- Save opens a pull request into `develop` of looma-templates; Decap shows _In
  review_ until the GitHub checks pass, then _Ready_; Publish merges it.
- `/guest` and `/p/<name>` read looma-service's public `GET /content/pages[/<name>]`;
  `/<username>/pages` reads `GET /content/me/pages[/<name>]` (session required, own
  folder only).

## Run locally

From this directory:

```sh
cp .env.example .env
npm ci
npm run dev        # UI on http://localhost:5173
```

The backend must be running separately:

```sh
cd ../looma-service
cp .env.example .env
npm ci
npm run dev        # http://localhost:4000/looma-service
```

For a realistic login, set `AUTH_MODE=jwt`, generate `JWT_SECRET` and
`PASSWORD_PEPPER`, and add an admin to `LOOMA_USERS` with `npm run user:hash` in
looma-service. The local `.env` files point at `http://localhost:4000/looma-service`;
there is no gateway in between.

Set `VITE_APP_ENVIRONMENT=local` (or `staging` / `production`) for the header label.
It is display-only.

## Environments

| Environment          | How to get the values                                                                                                                                                                        | Notes                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| local                | `cp .env.example .env` in both repos. Use the service's `AUTH_MODE=local` for a quick smoke test, or `jwt` with generated secrets and an admin hash for a real login.                        | The UI must be served from an origin listed in `CORS_ALLOWED_ORIGINS` (localhost:5173 by default).                                           |
| staging / production | Inject `VITE_API_BASE_URL`, `VITE_APP_ENVIRONMENT` and the build-time variables from the deployment's environment/secret manager. The service gets its secrets from the same secret manager. | Set `VITE_API_BASE_URL` to the public service base URL (including `/looma-service`). Keep `COOKIE_SECURE=true` and list the exact UI origin. |

Build-time variables are baked into the bundle by Vite, so set them before
`npm run build` (the Docker image builds at container start and reads them from
the environment). Never put real secrets in this repo: the browser bundle is
public.
