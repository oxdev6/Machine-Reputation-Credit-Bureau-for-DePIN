# Machine Reputation & Credit Bureau (MRC Bureau)

**The trust layer that allows trillions in real-world machines to access capital on peaq.**

MRC Bureau transforms machines into creditworthy entities—turning raw machine activity into reliability scores, financial trust metrics, risk ratings, and productivity history so capital can flow to machines safely. We provide an open, explainable scoring engine and API so DePIN networks, lenders, and insurers can trust machine identity and performance.

*Think: FICO for humans, Moody's for bonds—but for robots, sensors, vehicles, GPUs, and energy assets.*

**Compared to ad-hoc or opaque scoring:**

- **Explainable:** Optional contribution breakdown (uptime, acceptance, utilization, tasks, risk factors) for every score—critical for compliance and fair lending.
- **Modular:** Clear pipeline from data ingestion → feature engineering → scoring → storage → API/SDK; versioned algorithm and weights.
- **Flexible data:** Structured identity and performance plus alternative data (chain events, telemetry, disputes) in one schema.
- **Production-ready:** API, SDK, dashboard, and optional on-chain score anchors; built for DePIN and machine DeFi.

---

## Notes

This is the reference implementation of the MRC Bureau protocol. We are dedicated to improving the algorithm, documentation, and tooling and welcome contributions from networks, lenders, and developers. Details of the scoring model and architecture can be found in the [model development documentation](docs/model_development.md) and [feature definitions](docs/feature_definitions.md).

---

## Install

Requires **Node.js 18+** and **pnpm**. The monorepo has been tested with pnpm 9.

### Recommended: use the workspace from repo root

```bash
git clone https://github.com/<org>/machine-reputation-credit-bureau.git
cd machine-reputation-credit-bureau
pnpm install
```

All packages (`core`, `scoring`, `sdk`, `api`, `dashboard`) are linked via the pnpm workspace.

### Optional: run API or dashboard only

From repo root:

```bash
pnpm --filter api dev          # API on http://localhost:3000
pnpm --filter @mrcb/dashboard serve   # Dashboard on http://localhost:3001
```

If you run into install or runtime issues, see [troubleshooting](docs/troubleshooting.md).

---

## Data

### Input data (for scoring)

Scores are computed from:

- **Machine identity:** `machineId`, manufacturer, model, capabilities, install date, operator (see [DATA_MODEL.md](docs/DATA_MODEL.md)).
- **Performance snapshots:** uptime %, tasks completed, acceptance rate, utilization, time window (see [feature definitions](docs/feature_definitions.md)).
- **Optional:** financial snapshot (revenue), risk snapshot (disputes, penalties, sybil flags), or raw **events** (task completed, uptime, revenue, etc.) for fraud detection.

Data can be ingested via the **API** (POST /v1/machines/register, POST /v1/events) or by the **chain indexer** (subscription to machine registry events). Summary of the canonical data model and event types is in [docs/DATA_MODEL.md](docs/DATA_MODEL.md).

### Training / validation

The current scoring engine uses deterministic, rule-based weights (no ML training). Validation is done by comparing score outputs to expected bands for known inputs and by monitoring explainability outputs. Future versions may add trained models with separate training data and validation sets; see [docs/model_development.md](docs/model_development.md).

---

## Model development and feature documentation

- **Model development:** [docs/model_development.md](docs/model_development.md) — pipeline, algorithm versioning, weights, and thresholds.
- **Feature definitions and importance:** [docs/feature_definitions.md](docs/feature_definitions.md) — inputs to reliability and risk, and how they affect the score.
- **Architecture:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — layers, data flow, deployment.

---

## Usage and examples

Ensure the API is running (`pnpm --filter api dev` from repo root). Then use the SDK or REST API.

### Quick start (SDK)

```bash
# From repo root after pnpm install
pnpm --filter sdk build
node examples/quickstart.mjs
```

See [examples/README.md](examples/README.md) for the full list of examples and how to run them.

### MRC Bureau client (summary)

```js
import { createClient } from "@mrcb/sdk";

const client = createClient({ baseUrl: "http://localhost:3000" });

// Health check
const health = await client.health();
console.log(health); // { status: "ok", ... }

// Get machine passport
const machine = await client.getMachine("device-001");
console.log(machine);

// Get current score
const score = await client.getScore("device-001");
console.log(score); // reliabilityScore, performanceGrade, riskCategory, maxSafeLoan, ...
```

### Compute score with explanation

Use the REST API to compute a score and optionally get a contribution breakdown (explainable AI):

```bash
curl -X POST "http://localhost:3000/v1/scores/compute?explain=true" \
  -H "Content-Type: application/json" \
  -d '{
    "machineId": "device-001",
    "performance": {
      "machineId": "device-001",
      "uptimePct": 94,
      "tasksCompleted": 50,
      "tasksAccepted": 52,
      "acceptanceRate": 0.96,
      "utilization": 0.85,
      "window": "30d",
      "timestamp": "2025-02-15T12:00:00.000Z"
    }
  }'
```

The response includes `explanation.reliability` (uptime, acceptance, utilization, tasks, penalty) and `explanation.risk` (if risk inputs or events were provided). See [API.md](docs/API.md).

---

## Validation

The scoring engine is deterministic for a given input set. Validation approach:

- **Unit tests:** Score outputs for fixed inputs match expected values (reliability band, grade, risk category).
- **Explainability:** Every score can be reproduced from the returned contribution breakdown; weights and thresholds are in code and documented.
- **Algorithm version:** Each score carries `algorithmVersion` (e.g. `1.0.0`) for reproducibility and audits.

Benchmark and validation datasets for future ML-based models will be documented in [docs/model_development.md](docs/model_development.md) and linked from here.

---

## Repository structure

```
├── docs/                    # Architecture, data model, API, model development, troubleshooting
├── examples/                 # Runnable examples (SDK, API)
├── packages/
│   ├── core/                 # Data models, types, constants
│   ├── scoring/              # Reputation & credit scoring engine (explainable)
│   └── sdk/                  # Client SDK for dApps
├── apps/
│   ├── api/                  # REST API service
│   └── dashboard/            # Static dashboard (machines, scores, events)
├── contracts/               # Smart contract interfaces (peaq / EVM)
├── .github/ISSUE_TEMPLATE/   # Issue templates
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Contributing

Contributions are encouraged. For small bug fixes and minor improvements, open a PR. For larger changes, open an issue first so we can align with the project’s goals. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Replace `<org>` in CONTRIBUTING and docs with your GitHub org/repo when publishing.

Maintainers: see [docs/releasing.md](docs/releasing.md) for versioning and release steps.

---

## Wishlist

Planned capabilities:

- [ ] Model cards per algorithm version (inputs, outputs, weights, limitations).
- [ ] Monitoring and drift detection for scoring inputs and outputs.
- [ ] Optional ML-based scoring path with training and validation pipeline.
- [ ] Additional data connectors (oracles, telemetry feeds).
- [ ] Multi-chain registry support and more event types.

---

## License

The project is released under the [Apache-2.0 License](LICENSE).

---

## Results and feedback

Using MRC Bureau in production or research and want to share results or feedback? Open an issue or get in touch via the repository maintainers.

---

*We are building the trust layer that allows trillions in real-world machines to access capital on peaq.*
