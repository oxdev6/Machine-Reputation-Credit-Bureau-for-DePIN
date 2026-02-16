/**
 * Risk data — disputes, penalties, behavioral flags
 */

export type AbnormalPattern =
  | "impossible_uptime"
  | "reward_spike"
  | "sybil_suspected"
  | "clone_suspected"
  | "collusion_suspected";

export interface RiskSnapshot {
  machineId: string;
  disputeCount: number;
  disputesLost: number;
  penalties: number;
  penaltyAmount: number;
  abnormalPatterns: AbnormalPattern[];
  sybilRisk: number; // 0–1
  window: "7d" | "30d" | "90d" | "all";
  timestamp: string; // ISO8601
}
