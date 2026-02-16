# Data Model

Structured categories and canonical shapes for machine reputation and credit.

---

## 1. Identity Data

Persistent device identity (Machine Passport).

| Field | Type | Description |
|-------|------|-------------|
| `machineId` | string (ID) | Global unique identifier (e.g. on-chain ID or UUID) |
| `manufacturer` | string | Manufacturer name or ID |
| `model` | string | Model / SKU |
| `capabilities` | string[] | e.g. `["compute", "storage", "sensing"]` |
| `installDate` | ISO8601 | First registration or deployment date |
| `operatorId` | string | Current operator wallet or ID |
| `ownershipTransfers` | array | History of operator changes |
| `compliance` | object | Certifications, jurisdiction flags (optional) |

---

## 2. Performance Data

Time-series and aggregates used for reliability and productivity.

| Field | Type | Description |
|-------|------|-------------|
| `uptimePct` | number 0–100 | Availability over window |
| `tasksCompleted` | number | Count of completed jobs/tasks |
| `tasksAccepted` | number | Count of accepted jobs |
| `acceptanceRate` | number 0–1 | tasksAccepted / tasksOffered |
| `latencyP50` / `P95` | number (ms) | Response or completion latency |
| `utilization` | number 0–1 | Capacity utilized (e.g. compute hours / available) |
| `window` | string | e.g. `"7d"`, `"30d"` |

---

## 3. Financial Data

Revenue and yield for credit and insurance.

| Field | Type | Description |
|-------|------|-------------|
| `revenue` | number | Total revenue in window (USD or token) |
| `revenueVolatility` | number | Std dev or similar (e.g. over rolling windows) |
| `historicalYield` | number | Yield rate over period |
| `currency` | string | e.g. `"USD"`, `"PEAQ"` |

---

## 4. Risk Data

Disputes, penalties, and behavioral flags.

| Field | Type | Description |
|-------|------|-------------|
| `disputeCount` | number | Number of disputes (open + resolved) |
| `disputesLost` | number | Resolved against the machine/operator |
| `penalties` | number | Slashing or penalty count |
| `penaltyAmount` | number | Total penalty amount |
| `abnormalPatterns` | string[] | e.g. `["impossible_uptime", "reward_spike"]` |
| `sybilRisk` | number 0–1 | Sybil/fraud likelihood from graph + behavior |

---

## 5. Output: Machine Score (Consumed by Partners)

Canonical output per machine (and optionally per operator).

| Field | Type | Description |
|-------|------|-------------|
| `machineId` | string | Same as identity |
| `reliabilityScore` | number 0–100 | Composite reliability |
| `performanceGrade` | "A" \| "B" \| "C" \| "D" | Letter grade |
| `riskCategory` | "Low" \| "Medium" \| "High" \| "VeryHigh" | Risk tier |
| `maxSafeLoan` | number | Suggested max loan (e.g. USD) |
| `insuranceMultiplier` | number | e.g. 0.8x–1.2x base premium |
| `lastUpdated` | ISO8601 | Last score run |
| `algorithmVersion` | string | Scoring version for reproducibility |

---

## 6. Events (Ingestion)

Normalized event types for ingestion.

- `TASK_COMPLETED`  
- `TASK_ACCEPTED`  
- `TASK_FAILED`  
- `UPTIME_SNAPSHOT`  
- `REVENUE_RECORDED`  
- `DISPUTE_OPENED` / `DISPUTE_RESOLVED`  
- `PENALTY_APPLIED`  
- `OWNERSHIP_TRANSFER`  
- `MAINTENANCE_LOG`  

Each event has: `machineId`, `timestamp`, `source`, `payload` (type-specific), and optional `signature` for attestation.

---

## Example: Simplified Output for a Partner

```json
{
  "machineId": "0xabc...",
  "reliabilityScore": 87,
  "performanceGrade": "A",
  "riskCategory": "Low",
  "maxSafeLoan": 3200,
  "insuranceMultiplier": 0.8,
  "lastUpdated": "2025-02-15T12:00:00Z",
  "algorithmVersion": "1.0.0"
}
```

Partners use this for underwriting, pricing, and routing decisions without needing raw data.
