# Troubleshooting

Common issues and fixes when installing or running the Machine Reputation & Credit Bureau. If your problem isn’t covered here, open an [issue](https://github.com/<org>/machine-reputation-credit-bureau/issues).

## Install

### pnpm not found

Install pnpm: `npm install -g pnpm` or use corepack: `corepack enable && corepack prepare pnpm@9.0.0 --activate`.

### Node version

The project expects **Node.js 18+**. Check with `node -v`. Use nvm or similar to switch version if needed.

### Workspace install fails (frozen lockfile)

If CI or a strict install fails with lockfile out of date, run `pnpm install --no-frozen-lockfile` once to update the lockfile, then commit the updated `pnpm-lock.yaml`.

## API

### "Connection refused" or "This site can’t be reached" on localhost

The API or dashboard isn’t running. Start them from repo root:

- API: `pnpm --filter api dev` → http://localhost:3000  
- Dashboard: `pnpm --filter @mrcb/dashboard serve` → http://localhost:3001  

Use **http://localhost:3000** for the API and **http://localhost:3001** for the dashboard (not just http://localhost).

### "The requested path could not be found" on the dashboard

You may have opened a path like `/dashboard` that didn’t exist. The app now uses SPA fallback: any path serves the dashboard. Restart the dashboard server so it picks up `serve.json`, then open http://localhost:3001 (or http://localhost:3001/dashboard).

### API returns 404 for score or machine

The machine or score doesn’t exist yet. Register a machine with POST /v1/machines/register and/or compute a score with POST /v1/scores/compute. Use the [quickstart example](../examples/quickstart.mjs) or the dashboard to create data first.

### Database (SQLite) errors

- **Path:** Default DB is `./data/mrcb.db` relative to the process (run from `apps/api` so `./data` is `apps/api/data`). Override with `MRCB_DB_PATH`.
- **Permissions:** Ensure the process can create and write to the directory that contains the DB file.
- **Locked/corrupt:** If the DB is locked or corrupt, stop all API/indexer processes, then remove or move the file and restart.

## Dashboard

### Dashboard shows "Error" or can’t load machines

The dashboard talks to the API. If the dashboard is on port 3001 and the API on 3000, the default config points to http://localhost:3000. If your API is elsewhere, set the API base URL (e.g. in the dashboard, or via `window.MRCB_API_BASE` before load). See [apps/dashboard/README.md](../apps/dashboard/README.md).

### CORS errors in the browser

The API enables CORS by default. If you host the dashboard on another origin, ensure the API allows that origin or uses a permissive CORS policy.

## Examples

### `node examples/sdk-client.mjs` cannot find module `@mrcb/sdk`

Run from the **repository root** after `pnpm install`. The root has a dev dependency on `@mrcb/sdk` so the workspace package is available. Build the SDK first: `pnpm --filter sdk build`, then `pnpm run example:sdk`.

### Quickstart example: "API health check failed"

Start the API: `pnpm --filter api dev`. Then run `pnpm run example:quickstart` again. To use another host, set `API_BASE=http://your-host:3000`.

## Scoring

### Score seems wrong or different from expected

- Check **algorithm version** in the response; weights may have changed between versions.
- Use **?explain=true** on POST /v1/scores/compute to see the contribution breakdown (reliability and risk factors). Verify inputs (performance, risk, events) match what you expect. See [feature_definitions.md](feature_definitions.md) and [model_development.md](model_development.md).

## Chain indexer

### Indexer exits immediately or "Set CHAIN_RPC_URL and REGISTRY_ADDRESS"

The indexer requires env vars: `CHAIN_RPC_URL`, `REGISTRY_ADDRESS`. Set them (and optionally `CHAIN_ID`) before running `pnpm --filter api exec tsx scripts/indexer.ts` from repo root.
