# Examples

Runnable examples for the Machine Reputation & Credit Bureau API and SDK. Clone the repo and run from the **repository root** after `pnpm install`.

## Prerequisites

- API running: `pnpm --filter api dev` (http://localhost:3000)
- Optional: dashboard at http://localhost:3001 (`pnpm --filter @mrcb/dashboard serve`)

## Quick start (API only)

Uses `fetch` only; no SDK build required. Registers a machine, computes a score with explanation, and fetches the score.

```bash
# From repo root
pnpm run example:quickstart
# or: node examples/quickstart.mjs
```

Set `API_BASE=http://your-api:3000` to point to another host.

## SDK example

Uses the `@mrcb/sdk` client. Build the SDK first, then run from repo root:

```bash
pnpm --filter sdk build
pnpm run example:sdk
# or: node examples/sdk-client.mjs
```

Requires the API to be running on http://localhost:3000.

## Example: compute score with explanation (curl)

```bash
curl -s -X POST "http://localhost:3000/v1/scores/compute?explain=true" \
  -H "Content-Type: application/json" \
  -d '{
    "machineId": "example-device-1",
    "performance": {
      "machineId": "example-device-1",
      "uptimePct": 94,
      "tasksCompleted": 50,
      "tasksAccepted": 52,
      "acceptanceRate": 0.96,
      "utilization": 0.85,
      "window": "30d",
      "timestamp": "2025-02-15T12:00:00.000Z"
    }
  }' | jq .
```

See [API.md](../docs/API.md) for full endpoint reference.
