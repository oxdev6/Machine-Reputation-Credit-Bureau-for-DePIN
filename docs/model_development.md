# Model development

This document describes how the MRC Bureau scoring model is developed, versioned, and deployed—analogous to the [model development documentation](https://github.com/zestai/zrp) in Zest’s ZRP repo.

## Pipeline overview

1. **Data ingestion** — Events and machine identity arrive via the API (POST /v1/events, POST /v1/machines/register) or the chain indexer. Data is normalized to canonical types (`IngestEvent`, `PerformanceSnapshot`, `MachineIdentity`). See [DATA_MODEL.md](DATA_MODEL.md).
2. **Feature engineering** — Aggregation of events into performance snapshots; fraud signals computed from events when provided. Weights and thresholds are in `@mrcb/scoring` (see [feature_definitions.md](feature_definitions.md)).
3. **Scoring** — Deterministic engine: reliability from performance (+ risk penalty), risk category from risk snapshot (or fraud-derived risk), performance grade from reliability, credit/insurance from risk and financial. All formulas and weights are in code and versioned.
4. **Deployment** — Scores are stored via the API; optional on-chain score anchors. Algorithm version is stored with every score.
5. **Monitoring** — (Planned) Score distribution, input ranges, and drift detection.

## Algorithm versioning

- Every score carries **`algorithmVersion`** (e.g. `1.0.0`), defined in `@mrcb/core` as `DEFAULT_SCORING_VERSION`.
- Weights and thresholds live in `packages/scoring/src/weights.ts` and are fixed per release; changing them should bump the algorithm version and be documented in a model card or changelog.
- Reproducibility: for the same inputs and algorithm version, the same score is produced.

## Weights and thresholds (current)

- **Reliability weights:** uptime 0.35, acceptance 0.25, utilization 0.2, tasks 0.2 (sum of contributions before penalty is on a 0–100 scale).
- **Risk weights:** disputesLost 15, penalties 20, penaltyAmountPerUnit 0.2, sybilRisk 0.3, anomalyPerPattern 25.
- **Grade thresholds:** A ≥ 90, B ≥ 75, C ≥ 60, D &lt; 60.
- **Risk category thresholds:** VeryHigh ≥ 60, High ≥ 35, Medium ≥ 15, Low &lt; 15.

See [feature_definitions.md](feature_definitions.md) for human-readable feature definitions and how each input affects the score.

## Explainability

The engine supports optional **contribution breakdown** (explainable AI):

- **Reliability:** per-factor contribution (uptime, acceptance, utilization, tasks), penalty from risk, and final score.
- **Risk:** per-factor contribution (disputes, penalties, penalty amount, sybil, anomaly patterns), total risk score, and category.

Use **POST /v1/scores/compute?explain=true** or `includeExplanation: true` in the request body to receive `explanation` in the response. See [API.md](API.md).

## Future work

- **Model cards:** A short document per algorithm version (inputs, outputs, weights, limitations).
- **Validation datasets:** Benchmarks and hold-out sets for regression testing and future ML models.
- **Drift detection:** Monitor input and score distributions over time; alert on significant drift.
- **ML-based path:** Optional trained models with separate training and validation pipelines while keeping the current deterministic engine as a baseline.
