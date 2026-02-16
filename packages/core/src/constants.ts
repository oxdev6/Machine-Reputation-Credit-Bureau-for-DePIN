/**
 * Shared constants (algorithm versions, default windows, etc.)
 */

export const DEFAULT_SCORING_VERSION = "1.0.0";

export const WINDOWS = ["24h", "7d", "30d", "90d"] as const;
export type Window = (typeof WINDOWS)[number];

export const RISK_CATEGORIES = ["Low", "Medium", "High", "VeryHigh"] as const;
export const PERFORMANCE_GRADES = ["A", "B", "C", "D"] as const;
