/**
 * Financial data — revenue and yield for credit and insurance
 */

export interface FinancialSnapshot {
  machineId: string;
  revenue: number;
  revenueVolatility?: number;
  historicalYield?: number;
  currency: string;
  window: "7d" | "30d" | "90d";
  timestamp: string; // ISO8601
}
