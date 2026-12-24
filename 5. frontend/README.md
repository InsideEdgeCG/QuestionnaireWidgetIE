# Inside Edge — Embeddable Questionnaire Platform

This is the existing React, TypeScript, Vite and Tailwind frontend. It ships without a backend or credentials. **Use fictional data only**, including when testing against the development API. This is not a clinical trial recruitment service.

## Open locally in VS Code

Download the source project from the Figma Make file’s code download/export option if available, or open a checkout of the source repository. Keep the full project, including `.figma/make/site.json`, `src/assets`, `public`, configuration files and the lockfile. Open the extracted project folder in VS Code. Use the Node and pnpm versions in `.mise.toml`, then run:

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open the URL Vite prints (the default port is `8443`). Restart Vite after changing environment variables. On Windows, copy `.env.example` to `.env.local` in your editor or file manager.

## Demo mode (default)

Set `VITE_APP_MODE=demo`, or leave it unset. The participant routes use the four-question mock form. Use a reserved address such as `tester@example.com`. Demo submissions and receipts live in memory and reset on refresh. The admin workspace shows and exports only fictional records. The overview’s optional clinical research example also shows the current session’s simulated submissions.

## API mode

Run the existing FastAPI project and its PostgreSQL database separately, then set:

```dotenv
VITE_APP_MODE=api
VITE_QUESTIONNAIRE_ID=2
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Alternatively, leave `VITE_API_BASE_URL` empty and set `API_PROXY_TARGET=http://127.0.0.1:8000` for Vite’s development-only `/api/v1` and `/health` proxy. The proxy does not rewrite the browser origin or inject domain-authorization headers. It does not proxy `/`, which serves the frontend. For diagnostics, query FastAPI’s `/`, `/health`, and `/health/database` directly, or use the typed client’s diagnostic helpers with a direct API base URL. For direct browser requests, FastAPI must allow the development frontend’s origin through CORS. In both configurations, use the backend’s registered fictional test-domain setup as configured by the backend owners; do not override, spoof or bypass its checks.

API mode uses the ID in the standalone or embed route; `VITE_QUESTIONNAIRE_ID` controls the default standalone link. API mode retrieves the published definition from `GET /api/v1/questionnaires/{id}` and sends only its questionnaire ID, version ID and answered question IDs/values to `POST /api/v1/responses`. Only a valid HTTP 201 receipt shows confirmation. POST is never retried automatically and errors do not fall back to demo mode. If there’s a version conflict, reopening the questionnaire retrieves the current version. If the connection drops during submission, check with the backend operator before retrying: the server may already have recorded the response. The management client website at `#/demo/embedded` always runs in demo mode, independently of the API setting.

The API form recognizes only the optional `design_settings.spacing = "compact"` presentation hint. It never interprets backend HTML, CSS or JavaScript. Media metadata can be described, but no media content is requested. API submissions never appear in the admin workspace; authenticated admin APIs, questionnaire management, media delivery, iframe deployment policies, widget distribution and production cross-domain authorization are not implemented.

## Frontend routes

Routing uses URL fragments, so direct links and refresh work on GitHub Pages without rewrite rules. Append the fragment to the deployment URL (including any repository base path):

| Fragment | Experience |
| --- | --- |
| `#/` | Platform landing |
| `#/questionnaire/2` | Standalone participant questionnaire |
| `#/embed/2` | Minimal iframe-ready questionnaire with inline confirmation |
| `#/confirmation` | Standalone receipt, when reached from a successful submission in the current session; otherwise empty |
| `#/admin/login` | Sign-in interface placeholder and fictional workspace entry |
| `#/admin/dashboard`, `#/admin/clients`, `#/admin/questionnaires`, `#/admin/questionnaires/2`, `#/admin/responses` | Read-only fictional workspace |
| `#/admin/domains`, `#/admin/users`, `#/admin/comments`, `#/admin/deletion-requests`, `#/admin/audit-logs`, `#/admin/settings` | Proposed capabilities, awaiting APIs |
| `#/demo`, `#/demo/embedded`, `#/architecture` | Management demonstration and technical documentation |

These are frontend routes, not FastAPI endpoints. The demo entry button grants no credentials or privileges. Configure actual deployment policies and backend domain authorization before embedding the API-enabled view on an external website.

## Source and deployment

- `src/api/` and `src/types/`: Fetch client, public API services and typed contracts.
- `src/components/questionnaire/`: Shared live questionnaire, question controls and loading, validation and submission states; independent of site navigation.
- `src/mocks/`: Fictional administrator records and demo types.
- `src/routing.ts`, `src/App.tsx`: Hash navigation, participant flows, and presentation layouts.
- `src/pages/AdminPortal.tsx`: Responsive fictional administration workspace.

```sh
pnpm exec tsc --noEmit
pnpm lint
npm run build
```

The build outputs `dist/`. Static hosting such as GitHub Pages can serve the frontend, not FastAPI or PostgreSQL. Set `VITE_PUBLIC_BASE` to the repository path for a project site (for example `/questionnaire-frontend/`). Publish demo mode for the GitHub prototype review. API mode on a static host needs an explicitly configured, reachable API with appropriate CORS and backend authorization. All `VITE_*` values are public build-time settings; never put credentials or API secrets there.

The intended sequence is local development, GitHub prototype demonstration, management approval, then separately planned Azure deployment. The iframe and JavaScript examples show the proposed integration only; the placeholder URLs are intentionally nonfunctional.
