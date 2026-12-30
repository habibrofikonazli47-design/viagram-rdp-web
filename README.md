# Velix Cloud RDP

Responsive frontend starter for the Velix Cloud RDP control panel.

## Current status

This repository currently contains the dashboard frontend only. The UI does **not** provision a virtual machine, create an RDP account, or provide a live remote desktop connection.

## Run locally

```bash
npm install
npm run dev
```

## Deployment

The static frontend can be deployed to Vercel. Build command: `npm run build`; output directory: `dist`.

## Required production integrations

1. **GitHub OAuth** — configure an OAuth App and implement the authorization-code exchange on a server-side API. Keep the client secret in server environment variables; never expose it in browser code.
2. **Identity and session API** — enforce authenticated ownership and authorization for every session operation.
3. **VM provider** — integrate a persistent VM provider or a user-owned host. GitHub Actions runners are temporary CI workers and are not a persistent RDP hosting service.
4. **Private connectivity** — use Tailscale or WireGuard and issue short-lived, scoped connection credentials. Do not expose RDP port 3389 directly to the public internet.
5. **Lifecycle management** — implement create/start/stop/status/delete endpoints, provider-side limits, audit logs, and cleanup.

## Suggested API contract

- `GET /api/me` — authenticated profile
- `GET /api/sessions` — list sessions belonging to the current user
- `POST /api/sessions` — request a VM from the configured provider
- `POST /api/sessions/:id/start` — start an owned VM
- `POST /api/sessions/:id/stop` — stop an owned VM
- `DELETE /api/sessions/:id` — delete an owned VM
- `GET /api/sessions/:id/connection` — retrieve a short-lived private connection configuration

All endpoints must verify the signed-in user and ownership of the requested resource. Never accept arbitrary shell commands or arbitrary provider resource IDs from the browser.

## Environment variables (server only)

Use deployment environment variables for OAuth client secret, session signing key, and provider credentials. Do not commit real secrets to this repository.