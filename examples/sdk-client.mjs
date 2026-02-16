#!/usr/bin/env node
/**
 * MRC Bureau SDK example. Run from repo root after: pnpm --filter sdk build
 *   pnpm exec node examples/sdk-client.mjs
 * Requires API: pnpm --filter api dev
 */
import { createClient } from "@mrcb/sdk";

const baseUrl = process.env.API_BASE || "http://localhost:3000";
const client = createClient({ baseUrl });

async function main() {
  console.log("MRC Bureau SDK — baseUrl:", baseUrl);

  const health = await client.health();
  console.log("Health:", health);

  const machineId = "device-001";
  const machine = await client.getMachine(machineId);
  if (machine) {
    console.log("Machine:", machine);
  } else {
    console.log("Machine", machineId, "not found (register via API or dashboard first).");
  }

  const score = await client.getScore(machineId);
  if (score) {
    console.log("Score:", score);
  } else {
    console.log("No score for", machineId, "yet. Compute via POST /v1/scores/compute.");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
