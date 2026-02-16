# Technical Architecture

Machine Reputation & Credit Bureau — system design for reviewers and implementers.

## Design Principles

- **Modular:** clear separation of data → processing → scoring → storage → access  
- **Verifiable:** heavy computation off-chain, critical state and attestations on-chain  
- **Minimal gas:** on-chain registry stores identity, score hashes, and anchors only  
- **Upgradeable:** scoring algorithms and APIs can evolve without breaking integrations  

---

## Layer Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ACCESS LAYER                                     │
│  API · SDK · Dashboards · Enterprise Endpoints                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                    ON-CHAIN REGISTRY (peaq)                              │
│  Machine Identity · Score Anchors · Attestation Hashes · Permissions    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                    SCORING ENGINE (off-chain)                            │
│  Reliability · Risk · Credit Limits · Fraud Signals                      │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                    PROCESSING LAYER (off-chain)                          │
│  Normalization · Aggregation · Anomaly Detection · Score Calculation     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                    DATA SOURCES                                          │
│  DePIN Contracts · Telemetry · Oracles · Disputes · Staking/Slashing     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## A. Data Sources

| Source | Description | Use in scoring |
|--------|-------------|----------------|
| **DePIN smart contracts** | Task completion, rewards, staking | Uptime, productivity, slashing |
| **Machine telemetry** | Availability, health, location (if relevant) | Reliability, utilization |
| **Oracle feeds** | External verification of real-world events | Attestation, dispute resolution |
| **Dispute systems** | Challenges, resolutions | Risk, honesty |
| **Staking / slashing events** | Penalties, unlocks | Risk, compliance |

All inputs are normalized to a common schema (see [DATA_MODEL.md](./DATA_MODEL.md)) before scoring.

---

## B. Processing Layer (Off-Chain)

- **Normalization:** map heterogeneous events to canonical event types and units  
- **Aggregation:** time windows (e.g. daily/weekly), per-machine and per-operator  
- **Anomaly detection:** flag outliers (e.g. impossible uptime, reward spikes) for fraud pipeline  
- **Score calculation:** run scoring engine on aggregated inputs; output reliability, risk, credit tier  

Processing runs in a dedicated service (or batch jobs) with idempotent ingestion and versioned algorithm config.

---

## C. Scoring Engine

Input: normalized + aggregated **performance**, **financial**, and **risk** data per machine (or operator).

Outputs:

- **Reliability score** (e.g. 0–100)  
- **Performance grade** (e.g. A–D)  
- **Risk category** (e.g. Low / Medium / High / Very High)  
- **Credit limit suggestion** (e.g. max safe loan amount)  
- **Insurance multiplier** (e.g. 0.8x–1.2x base premium)  

Scoring is deterministic for a given input set; formula and weights are versioned and auditable.

---

## D. On-Chain Registry

Stored on peaq (or connected L2):

- **Machine identity:** device id, operator, manufacturer, capabilities, install date (or hash)  
- **Latest score + metadata:** score value, risk tier, last update timestamp, algorithm version  
- **Attestation hashes:** hash of signed reports so anyone can verify integrity  
- **Permissions:** who can write (oracles, backend), who can read (public vs premium)  

Philosophy: store only what must be trustless and globally consistent; keep bulk data and history off-chain with verifiable references.

---

## E. Access Layer

- **Public API:** score lookup, machine passport summary, risk tier (rate-limited)  
- **SDK:** same capabilities for dApps (TypeScript/JS first, others as needed)  
- **Dashboards:** operator and investor views (read-only from same API)  
- **Enterprise endpoints:** higher limits, webhooks, bulk export, SLA  

Authentication: API keys for registered apps; optional on-chain signatures for permissioned writes.

---

## Data Flow (Summary)

1. **Ingest:** events from chains, oracles, and telemetry → normalized events  
2. **Process:** aggregate by machine/operator, detect anomalies  
3. **Score:** run engine → reliability, risk, credit suggestion  
4. **Publish:** write score + hash to on-chain registry; store full history off-chain  
5. **Serve:** API/SDK/dashboards read from registry + off-chain DB/cache  

---

## Security & Trust

- **Integrity:** oracles (or backend) sign reports; registry stores hashes; clients can verify  
- **Privacy:** sensitive raw data stays off-chain; only scores and minimal identity on-chain  
- **Upgrade path:** scoring logic and API versions are explicit; old versions can be deprecated with notice  

---

## Deployment View (MVP)

- **API + Processing + Scoring:** single deployable service or small set of services (e.g. Node/TS), DB + cache  
- **Indexer / ingestion:** subscribes to chain events and oracle feeds, writes to same DB  
- **On-chain:** deploy registry and identity contracts on peaq (or target chain); API has signer for updates  

Scaling: separate read/write paths, cache for hot scores, async job queue for heavy aggregation and scoring.
