# Feature definitions and importance

Human-readable definitions of the inputs used by the MRC Bureau scoring engine and how they affect the score. This mirrors the [feature documentation](https://github.com/zestai/zrp) approach in Zest’s ZRP repo.

## Inputs (features)

### Performance snapshot (reliability)

| Feature | Type | Description | Effect on reliability |
|--------|------|-------------|------------------------|
| **uptimePct** | 0–100 | Availability over the time window. | Weight 0.35; contributes up to 35 points. Capped at 100. |
| **acceptanceRate** | 0–1 | tasksAccepted / tasksOffered (or equivalent). | Weight 0.25; scaled to 0–100, contributes up to 25 points. |
| **utilization** | 0–1 | Capacity utilized (e.g. compute hours / available). | Weight 0.20; scaled to 0–100, contributes up to 20 points. |
| **tasksCompleted** | number | Count of completed jobs/tasks in the window. | Normalized by min(tasksCompleted/100, 1)*100; weight 0.20, up to 20 points. |

**Reliability score** = sum of the above contributions, minus a **risk penalty** (if risk snapshot is provided):  
`penalty = disputesLost*5 + penalties*10 + sybilRisk*20`. Final score is clamped to 0–100.

### Risk snapshot (risk category)

| Feature | Type | Description | Effect on risk |
|--------|------|-------------|----------------|
| **disputesLost** | number | Disputes resolved against the machine/operator. | Weight 15 per unit. |
| **penalties** | number | Count of penalties (slashing, sanctions). | Weight 20 per unit. |
| **penaltyAmount** | number | Total penalty amount (e.g. currency units). | Scaled by min(penaltyAmount/10, 100); weight 0.2 per unit. |
| **sybilRisk** | 0–1 | Sybil or identity-fraud indicator. | Weight 0.3; scaled by 100. |
| **abnormalPatterns** | string[] | List of anomaly pattern identifiers. | Weight 25 per pattern. |

**Risk category** is derived from the total risk score using thresholds:  
VeryHigh ≥ 60, High ≥ 35, Medium ≥ 15, Low &lt; 15.

### Financial (credit)

| Feature | Type | Description | Effect |
|--------|------|-------------|--------|
| **revenue** | number | Revenue in the window (e.g. USD). | Used with risk category to suggest max safe loan (e.g. multiple of monthly revenue, scaled down by risk). |
| **window** | "24h" \| "7d" \| "30d" \| "90d" | Time window for revenue. | Converts to a monthly equivalent for loan suggestion. |

### Events (optional, for fraud and risk)

When **events** are provided and **risk** is not, the engine runs fraud detection and builds a risk snapshot from event patterns. Event types include TASK_COMPLETED, TASK_ACCEPTED, UPTIME_SNAPSHOT, REVENUE_RECORDED, and others (see [DATA_MODEL.md](DATA_MODEL.md)). Fraud signals influence sybil risk and abnormal patterns, which then feed into the risk category.

## Outputs

| Output | Description |
|--------|-------------|
| **reliabilityScore** | 0–100. |
| **performanceGrade** | A (≥90), B (≥75), C (≥60), D (&lt;60). |
| **riskCategory** | Low, Medium, High, VeryHigh. |
| **maxSafeLoan** | Suggested max loan (e.g. USD) from revenue and risk. |
| **insuranceMultiplier** | Suggested premium multiplier (e.g. 0.8–1.3). |
| **algorithmVersion** | Version string for reproducibility. |

## Feature importance (current weights)

For **reliability**, the relative importance of each component is given by the weights: uptime (35%) &gt; acceptance (25%) &gt; utilization (20%) = tasks (20%). For **risk**, the dominant factors depend on the data: penalties and disputes have high per-unit weights; sybil and anomaly patterns can push the total into higher categories when present.

Exact contribution breakdown for a given score is available via **explain=true** on POST /v1/scores/compute; see [API.md](API.md) and [model_development.md](model_development.md).
