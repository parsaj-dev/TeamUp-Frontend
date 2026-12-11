# TeamUp

TeamUp is a web app where students post project ideas and find teammates for them. You can browse open projects, filter them, apply to join one, and manage your own projects with members, milestones and tasks. It started as a capstone project at SAIT, built by a five-person team; this repository is the frontend.

- Live site: https://teamup.parsaj.dev (use the "Try Demo" button to sign in as the shared demo user)
- Backend repository: https://github.com/parsaj-dev/TeamUp-Backend

![Discover page on desktop](docs/screenshots/discover-desktop.png)

| My projects | Project details | Discover on a phone |
| --- | --- | --- |
| ![My projects](docs/screenshots/my-projects-desktop.png) | ![Project details](docs/screenshots/project-details-desktop.png) | ![Discover, phone width](docs/screenshots/discover-phone.png) |

## Stack

React 19, TypeScript, Vite 7, Mantine 7, React Router 7, AWS Amplify (Cognito sign-in), Tabler icons. Tests: Vitest, React Testing Library and MSW for unit tests; Playwright and axe-core for end-to-end and accessibility checks.

## Architecture

The app is a single-page client. Routes are code-split with `React.lazy`, and protected routes (create project, my projects, my applications, profile) redirect to sign-in when there is no session. Authentication runs in the browser against Amazon Cognito through Amplify; the resulting ID token is sent as a bearer token on every API call. All API traffic goes through `src/utils/apiClient.ts`, which adds the token, applies a 15 second timeout, retries a GET once on network errors and 502/503/504, and turns failures into a typed `ApiError`. Pages show a single "can't reach the server" state with a retry button when the API is down.

The API is a separate NestJS service backed by Postgres (see the backend repository). The frontend talks to it over HTTP at `VITE_API_BASE_URL` and does not share code with it. Styling uses one set of design tokens: the Mantine theme in `src/theme.ts` and matching CSS variables at the top of `src/global.css` (spacing, radius, border, shadow, type scale and brand colours).

## Local setup

Requires Node 24 and Yarn 4 (`corepack enable`).

```sh
yarn install
cp .env.example .env.local   # then fill in the values
yarn dev                     # http://localhost:5173
```

Run the dev server on `localhost` (not `127.0.0.1`): the backend allows `http://localhost:5173` as its CORS origin. Quote values in `.env.local` that contain `#` or `&`, otherwise Vite truncates them.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the TeamUp API, for example `http://localhost:3000` |
| `VITE_USER_POOL_ID` | Cognito user pool ID |
| `VITE_USER_POOL_CLIENT_ID` | Cognito app client ID |
| `VITE_DEMO_EMAIL`, `VITE_DEMO_PASSWORD` | Shared demo account. They are bundled into the site on purpose; the "Try Demo" button only appears when both are set |

## Testing

```sh
yarn lint
yarn typecheck
yarn test            # unit tests (Vitest, MSW): API client, auth context, protected routes, project card, discover, project page
yarn e2e:install     # once, downloads Chromium
yarn e2e             # Playwright against a running dev server
```

The end-to-end suite runs at desktop (1440x900) and phone (390x844) sizes and covers the landing page, demo sign-in, discover to project, creating a project, editing the profile, redirects when signed out, the API-down state, and axe-core checks (no serious or critical violations) on the main pages. Its signed-in tests need the API and Cognito demo user. Settings:

- `E2E_BASE_URL`: site to test (default `http://localhost:5173`)
- `E2E_API_URL`: API the site uses, needed to simulate outages (default `http://localhost:3000`)
- `E2E_CHROME_PATH`: use an installed Chrome instead of the Playwright download

Performance numbers before and after the overhaul are in `docs/perf.md`.

## Deployment

GitHub Pages, from `.github/workflows/deploy.yml`. A push to `main` first runs the CI checks (`ci.yml`: lint, typecheck, unit tests, build) and deploys only if they pass. The API URL comes from the repository variable `VITE_API_BASE_URL` (or a secret of the same name); the Cognito and demo values are repository secrets. A manual workflow, `e2e-production.yml`, runs the `@smoke` end-to-end tests against the live site.

## Known limitations

- There is no way to delete a project from the UI (the API supports it), and the nav "Messages" item and the "Drafts" button on My Projects are not implemented.
- Discover's project status filter only works in the browser: the API ignores a `status` parameter, so "Closed" always shows nothing. Filtering by skill hits a backend error (`GET /projects?skill=...` returns 500), so the frontend falls back to filtering the full list client-side.
- The public `GET /projects/:id` response includes owners' and members' email addresses, which it should not.
- Destructive actions use the browser's `confirm` dialog.
- The demo account is shared, so other visitors can change its data.
- Sign-up and email confirmation depend on a live Cognito user pool and were not exercised in the automated tests.

## Credits

Built by the TeamUp capstone team at SAIT: Shubo Zhang (graphic design), Yunna Jeon (UX/UI design), Danika Lieu (interactive design), Yeonseo Hong (UX/UI design) and Parsa Jafari (software development).
