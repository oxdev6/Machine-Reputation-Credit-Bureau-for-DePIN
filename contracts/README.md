# Smart Contracts (peaq / EVM)

Interfaces and implementations for on-chain registry. See [docs/SMART_CONTRACTS.md](../docs/SMART_CONTRACTS.md) for design.

## Layout

- **contracts/** — Interfaces (`IMachineIdentityRegistry`, `IReputationState`, `IDataAttestation`, `IAccessManager`)
- **contracts/implementations/** — Concrete contracts:
  - `AccessManager.sol` — Owner sets writers/attesters
  - `MachineIdentityRegistry.sol` — Register machines, transfer ownership, revoke
  - `ReputationState.sol` — Update score (writers only), read score
  - `DataAttestation.sol` — Attest report hashes (attesters only)

## Deployment order

1. Deploy **AccessManager**. Set owner (e.g. multisig).
2. Deploy **MachineIdentityRegistry**. Set owner.
3. Deploy **ReputationState** with `AccessManager` address. Call `AccessManager.setWriter(backendAddress, true)`.
4. Deploy **DataAttestation** with `AccessManager` address. Call `AccessManager.setAttester(oracleAddress, true)`.

## Build (Foundry)

```bash
cd contracts
forge build
```

Tests and deploy scripts can be added under `script/` and `test/`.
