#!/usr/bin/env node
/**
 * MRC Bureau quickstart — register a machine, compute score with explanation, fetch score.
 * Run from repo root: node examples/quickstart.mjs
 * Requires API: pnpm --filter api dev
 */
const API_BASE = process.env.API_BASE || "http://localhost:3000";

const machineId = "example-device-" + Date.now();
const performance = {
  machineId,
  uptimePct: 94,
  tasksCompleted: 50,
  tasksAccepted: 52,
  acceptanceRate: 0.96,
  utilization: 0.85,
  window: "30d",
  timestamp: new Date().toISOString(),
};

async function main() {
  console.log("MRC Bureau quickstart — API base:", API_BASE);

  const healthRes = await fetch(`${API_BASE}/health`);
  if (!healthRes.ok) {
    console.error("API health check failed. Is the API running? (pnpm --filter api dev)");
    process.exit(1);
  }
  console.log("Health:", await healthRes.json());

  // Register machine
  const registerRes = await fetch(`${API_BASE}/v1/machines/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      machineId,
      manufacturer: "Example Corp",
      model: "Demo-1",
      capabilities: ["compute"],
      installDate: new Date().toISOString().slice(0, 10),
      operatorId: "0x1234",
    }),
  });
  if (!registerRes.ok) {
    const err = await registerRes.json().catch(() => ({}));
    console.error("Register failed:", registerRes.status, err);
    process.exit(1);
  }
  console.log("Registered machine:", machineId);

  // Compute score with explanation
  const computeRes = await fetch(`${API_BASE}/v1/scores/compute?explain=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ machineId, performance }),
  });
  if (!computeRes.ok) {
    const err = await computeRes.json().catch(() => ({}));
    console.error("Compute failed:", computeRes.status, err);
    process.exit(1);
  }
  const result = await computeRes.json();
  console.log("\nScore:", {
    reliabilityScore: result.reliabilityScore,
    performanceGrade: result.performanceGrade,
    riskCategory: result.riskCategory,
    maxSafeLoan: result.maxSafeLoan,
  });
  if (result.explanation) {
    console.log("Explanation (reliability):", result.explanation.reliability);
    if (result.explanation.risk) console.log("Explanation (risk):", result.explanation.risk);
  }

  // Get score via GET
  const getRes = await fetch(`${API_BASE}/v1/scores/${encodeURIComponent(machineId)}`);
  if (getRes.ok) console.log("\nGET score:", await getRes.json());
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
