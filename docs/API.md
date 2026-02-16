# API Overview

Public REST API for Machine Reputation & Credit Bureau. Data is persisted to SQLite (path via `MRCB_DB_PATH`; default `./data/mrcb.db`). Base URL: `https://api.<your-domain>/` (or `http://localhost:3000` for local).

## Authentication & limits

- **Rate limit:** 100 req/min per IP (override with `MRCB_RATE_LIMIT_PER_MIN`). Requests with a valid API key use the same limit but can be exempted in future.  
- **API key (optional):** Set `MRCB_API_KEYS` (comma-separated). Send `X-API-Key: <key>` or `Authorization: Bearer <key>` for authenticated requests.  
- **Public:** No key required (rate-limited).

## Endpoints

### Health

- **GET /health** — Service status and version.

### Scores

- **GET /v1/scores/:machineId** — Return current score for a machine (reliability, grade, risk, max safe loan, insurance multiplier).  
- **GET /v1/scores/:machineId/history?limit=100** — Return score history for a machine.  
- **POST /v1/scores/compute** — Body: `{ machineId, performance, financial?, risk?, events?, includeExplanation? }`. Computes score (runs fraud detection if `events` provided) and stores; returns full `MachineScore`. Use query **?explain=true** or body `includeExplanation: true` to get an `explanation` object with reliability and risk factor contributions (explainable AI).

### Machines (Passport)

- **GET /v1/machines/:machineId** — Return machine identity (passport) if registered.  
- **POST /v1/machines/register** — Body: `MachineIdentity`. Register a machine (persisted to DB; production can sync from chain).

### Events (ingestion)

- **POST /v1/events** — Body: `IngestEvent`. Ingest one event (from indexer or partner).  
- **GET /v1/events/:machineId?limit=500** — List events for a machine (for aggregation or debugging).

## SDK

Use `@mrcb/sdk` in dApps:

```ts
import { createClient } from "@mrcb/sdk";

const client = createClient({ baseUrl: "https://api.example.com" });
const score = await client.getScore("machine-id");
const machine = await client.getMachine("machine-id");
```

## Rate limits (example)

- Free: 100 req/min per IP.  
- Pro: 1000 req/min per API key.  
- Enterprise: custom.

(Exact limits to be set in production.)
