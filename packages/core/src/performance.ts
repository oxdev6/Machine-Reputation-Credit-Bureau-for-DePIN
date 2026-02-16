/**
 * Performance data — time-series and aggregates for reliability and productivity
 */

export interface PerformanceSnapshot {
  machineId: string;
  uptimePct: number; // 0–100
  tasksCompleted: number;
  tasksAccepted: number;
  tasksOffered?: number;
  acceptanceRate: number; // 0–1
  latencyP50Ms?: number;
  latencyP95Ms?: number;
  utilization: number; // 0–1
  window: "24h" | "7d" | "30d" | "90d";
  timestamp: string; // ISO8601
}
