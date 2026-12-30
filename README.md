# Velix Cloud RDP

Responsive dashboard and serverless API starter for Velix Cloud RDP.

## Current implementation

- Responsive desktop/mobile dashboard.
- GitHub OAuth authorization-code flow with state verification.
- Signed HttpOnly session cookie (7-day expiry).
- Authenticated profile and logout endpoints.
- Protected sessions API scaffold and health endpoint.

**Important:** GitHub login can work after OAuth environment variables are configured. The RDP provider adapter is not implemented yet, so this app does not provision or host a remote desktop machine.

## Local development

```bash
npm install
npm run dev
```

Vite serves the frontend locally. The `api/` endpoints use the Vercel Functions runtime and should be tested after deployment to Vercel (or with Vercel CLI).

## GitHub OAuth setup

1. Open GitHub Settings → Developer settings → OAuth Apps → New OAuth App.
2. Set the homepage URL to your deployed website.
3. Set the Authorization callback URL to `https://YOUR-DOMAIN/api/auth/github/callback`.
4. Add these environment variables to Vercel:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `GITHUB_CALLBACK_URL` — exact callback URL registered in the OAuth App.
   - `SESSION_SECRET` — generate with `openssl rand -base64 48`.
5. Redeploy after adding or changing environment variables.

Never put `GITHUB_CLIENT_SECRET` or `SESSION_SECRET` in frontend code, GitHub commits, or public build variables.

## API endpoints

- `GET /api/health` — reports OAuth and VM provider configuration.
- `GET /api/me` — current signed-in profile or guest state.
- `GET /api/auth/github/start` — begins GitHub OAuth.
- `GET /api/auth/github/callback` — validates state and completes OAuth.
- `POST /api/auth/logout` — clears the session cookie.
- `GET /api/sessions` — lists sessions (currently empty until a provider adapter exists).
- `POST /api/sessions` — safely refuses provisioning until a real provider adapter is implemented.

## RDP provider still required

A persistent VM provider or user-owned host must be selected and integrated. GitHub Actions runners are temporary CI workers, not persistent RDP servers. The future adapter must implement per-user create/start/stop/status/delete operations, resource limits, cleanup, and audit logging.

Use private connectivity such as Tailscale or WireGuard. Do not expose RDP port 3389 directly to the public internet. Do not pass arbitrary shell commands or untrusted provider IDs from the browser.

`RDP_PROVIDER_URL` and `RDP_PROVIDER_TOKEN` are reserved for a future adapter; setting them alone does not enable VM creation.

## Deployment

Deploy to Vercel with the Vite build preset (build command `npm run build`, output directory `dist`). API handlers in `api/` run as Vercel Functions.
