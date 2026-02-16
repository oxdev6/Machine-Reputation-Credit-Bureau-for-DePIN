/**
 * Fraud and Sybil detection: heuristics on performance, financial, and events.
 * Outputs abnormalPatterns and sybilRisk for use in RiskSnapshot / scoring.
 */

import type { AbnormalPattern, RiskSnapshot } from "@mrcb/core";
import type { PerformanceSnapshot, FinancialSnapshot, IngestEvent } from "@mrcb/core";

export interface FraudSignals {
  abnormalPatterns: AbnormalPattern[];
  sybilRisk: number; // 0–1
}

/**
 * Detect impossible or suspicious uptime (e.g. > 99.99% over long window with no gaps).
 */
function detectImpossibleUptime(perf: PerformanceSnapshot): boolean {
  if (perf.window === "24h") return false; // short window can be legit
  return perf.uptimePct >= 99.99 && perf.tasksCompleted > 100;
}

/**
 * Detect revenue spike vs typical (e.g. > 3x median or zero volatility with high revenue).
 */
function detectRewardSpike(perf: PerformanceSnapshot, financial?: FinancialSnapshot): boolean {
  if (!financial || financial.revenue <= 0) return false;
  const volatility = financial.revenueVolatility ?? 0;
  // Zero volatility with very high revenue can indicate gaming
  if (volatility === 0 && financial.revenue > 10_000) return true;
  return false;
}

/**
 * Sybil heuristic: many tasks/revenue in very short time (burst from same “entity”).
 * Caller can pass events grouped by operator for stronger detection.
 */
function detectSybilFromBurst(events: IngestEvent[], windowMs: number): number {
  if (events.length < 10) return 0;
  const timestamps = events
    .map((e) => new Date(e.timestamp).getTime())
    .sort((a, b) => a - b);
  let maxInWindow = 0;
  for (let i = 0; i < timestamps.length; i++) {
    const end = timestamps[i] + windowMs;
    let count = 1;
    for (let j = i + 1; j < timestamps.length && timestamps[j] <= end; j++) count++;
    maxInWindow = Math.max(maxInWindow, count);
  }
  // If > 50 events in 1 minute, suspicious
  if (windowMs <= 60_000 && maxInWindow >= 50) return 0.8;
  if (windowMs <= 300_000 && maxInWindow >= 100) return 0.6;
  return 0;
}

/**
 * Compute fraud signals from performance, optional financial, and optional event list.
 * Use when RiskSnapshot is not already provided (e.g. from a dedicated risk pipeline).
 */
export function computeFraudSignals(
  perf: PerformanceSnapshot,
  financial?: FinancialSnapshot,
  events?: IngestEvent[]
): FraudSignals {
  const abnormalPatterns: AbnormalPattern[] = [];
  let sybilRisk = 0;

  if (detectImpossibleUptime(perf)) abnormalPatterns.push("impossible_uptime");
  if (detectRewardSpike(perf, financial)) abnormalPatterns.push("reward_spike");

  if (events && events.length > 0) {
    const burst1m = detectSybilFromBurst(events, 60_000);
    const burst5m = detectSybilFromBurst(events, 300_000);
    sybilRisk = Math.max(sybilRisk, burst1m, burst5m);
    if (sybilRisk >= 0.5) abnormalPatterns.push("sybil_suspected");
  }

  return { abnormalPatterns, sybilRisk };
}

/**
 * Build a RiskSnapshot from fraud signals and optional dispute/penalty counts.
 * Use when you have events + performance but no existing risk pipeline.
 */
export function buildRiskFromFraud(
  machineId: string,
  perf: PerformanceSnapshot,
  fraud: FraudSignals,
  opts?: { disputesLost?: number; penalties?: number; penaltyAmount?: number }
): RiskSnapshot {
  const window: RiskSnapshot["window"] =
    perf.window === "24h" ? "7d" : (perf.window as RiskSnapshot["window"]);
  return {
    machineId,
    disputeCount: opts?.disputesLost ?? 0,
    disputesLost: opts?.disputesLost ?? 0,
    penalties: opts?.penalties ?? 0,
    penaltyAmount: opts?.penaltyAmount ?? 0,
    abnormalPatterns: fraud.abnormalPatterns,
    sybilRisk: fraud.sybilRisk,
    window,
    timestamp: perf.timestamp,
  };
}
