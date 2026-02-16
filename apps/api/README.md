# @mrcb/api

REST API for Machine Reputation & Credit Bureau. Uses SQLite for persistence.

## Env

- `PORT` — Server port (default 3000).
- `MRCB_DB_PATH` — SQLite file path (default `./data/mrcb.db`).
- `MRCB_RATE_LIMIT_PER_MIN` — Max requests per IP per minute (default 100).
- `MRCB_API_KEYS` — Comma-separated API keys for authenticated access.
- `CHAIN_RPC_URL`, `REGISTRY_ADDRESS` — Optional; used by the indexer script to sync chain events.

## Run

```bash
pnpm dev          # development with watch
pnpm start        # production (build first)
```

## Indexer

To sync machine identity from chain:

```bash
CHAIN_RPC_URL=https://... REGISTRY_ADDRESS=0x... pnpm exec tsx scripts/indexer.ts
```

Production indexer should use `ethers` or `viem` to subscribe to `MachineRegistered`, `OwnershipTransferred`, `MachineRevoked` and call `setMachine` / `insertEvent` from `../db/repo.js`.
