# Smart Contract Design

On-chain components for peaq (EVM or native). Keep contracts **simple and auditable**.

---

## Philosophy

- **Computation off-chain:** scoring and aggregation in backend/oracles  
- **Verification on-chain:** identity, score anchors, attestation hashes  
- **Minimal gas:** only essential state and hashes stored  
- **Upgrade path:** proxy or versioned contracts for future changes  

---

## Core Contracts

### 1. Machine Identity Registry

**Purpose:** Register device, bind operator, handle ownership transfers.

- `register(machineId, operator, manufacturer, model, capabilities, installDate)`  
- `transferOwnership(machineId, newOperator)`  
- `getMachine(machineId) → (operator, manufacturer, model, capabilities, installDate, status)`  
- Optional: `revoke(machineId)` for decommissioning  

Storage: mapping `machineId → struct`. Emit events for registration and transfers so indexers can build history.

---

### 2. Reputation State Contract

**Purpose:** Store latest score and metadata for public verification.

- `updateScore(machineId, reliabilityScore, riskCategory, scoreHash, algorithmVersion)` — callable by authorized updater (oracle/backend)  
- `getScore(machineId) → (reliabilityScore, riskCategory, lastUpdate, scoreHash, algorithmVersion)`  

Storage: mapping `machineId → struct`. Consider storing risk as enum (e.g. 0=Low, 1=Medium, 2=High, 3=VeryHigh) to save gas.

---

### 3. Data Attestation Contract

**Purpose:** Oracles (or backend) sign reports; store hashes to prevent tampering.

- `attest(reportHash, nonce)` — authorized attester signs hash  
- `isAttested(reportHash) → bool`  
- Optional: timestamp or block number for ordering  

Storage: mapping `reportHash → attested`. Emit `Attested(reportHash, attester, timestamp)`.

---

### 4. Permission / Access Manager

**Purpose:** Define who can write (update scores, attest, register on behalf of).

- `setWriter(address, allowed)`  
- `setAttester(address, allowed)`  
- `isWriter(address) → bool`, `isAttester(address) → bool`  

Can be combined with a single "Registry" contract that has an `onlyWriter` modifier for score updates and an `onlyAttester` for attestations.

---

## Contract Interaction Flow

1. **Registration:** Front-end or backend calls `MachineIdentityRegistry.register(...)` (or via permissioned writer).  
2. **Score update:** Backend computes score off-chain, then calls `ReputationState.updateScore(...)` with score and hash of full report.  
3. **Attestation:** Backend or oracle hashes report, calls `DataAttestation.attest(reportHash)`.  
4. **Read:** dApps and API read `getMachine`, `getScore`, and optionally `isAttested(reportHash)` for verification.

---

## Gas Optimization

- Use `uint8` or enums for risk tier and grade where possible.  
- Store score hash (bytes32) instead of full report on-chain.  
- Batch updates in a single transaction if many machines update in one round (e.g. `updateScores(machineIds[], scores[], hashes[])`).  

---

## Upgradeability

- Use proxy pattern (e.g. UUPS or TransparentProxy) for Identity and Reputation so logic can be fixed or extended.  
- Keep `algorithmVersion` in storage and in events so clients know which scoring version produced a given score.  

---

## peaq-Specific Notes

- If peaq uses EVM: implement in Solidity as above; deploy with same patterns as on Ethereum.  
- If peaq uses Substrate/native: implement equivalent pallets or runtime modules (identity map, score map, attestation set, role-based access); same logical separation and minimal on-chain state.  

This document can be turned into actual Solidity or ink! interfaces and implementations in the `contracts/` directory.
