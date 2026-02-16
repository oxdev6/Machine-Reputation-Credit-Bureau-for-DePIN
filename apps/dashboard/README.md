# @mrcb/dashboard

**Lending Intelligence** dashboard for Machine Reputation & Credit Bureau—inspired by Zest AI’s layout and explainability focus. Single-page static app that talks to the API to manage machines, view scores, and inspect explainable score breakdowns.

## Features (Zest-style)

- **Overview** — Portfolio-style KPIs: registered machines, Grade A count, Low risk, High/Very high risk. API connection status in sidebar.
- **Machines** — List all machines with score, grade, and risk; drill into detail.
- **Register** — Add new machines (passport).
- **Machine detail** — Identity, current score, score history, recent events, **Compute score** (with explainability), and **Ingest events**.
- **Explainability** — After “Compute score,” a **Score explanation** card shows reliability contributions (uptime, acceptance, utilization, tasks, penalty) and risk contributions (disputes, penalties, sybil, anomalies, category)—aligned with explainable AI and fair lending.
- **Model card** — Overview includes a short note on algorithm version and feature weights.

## Run

From repo root:

```bash
# Serve dashboard (default http://localhost:3001)
pnpm --filter @mrcb/dashboard serve
```

Then open **http://localhost:3001**. All paths fall back to the app (SPA).

For local dev with API on 3000 and dashboard on 3001, the app defaults `MRCB_API_BASE` to `http://localhost:3000`. To override, set before load:

```html
<script>window.MRCB_API_BASE = 'https://your-api.example.com';</script>
```

## Deploy

Serve the contents of `apps/dashboard` with any static host. Set `window.MRCB_API_BASE` to your API URL if the dashboard is on a different origin.
