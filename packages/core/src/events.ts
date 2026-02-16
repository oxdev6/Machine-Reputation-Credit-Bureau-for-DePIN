/**
 * Normalized event types for ingestion
 */

export type IngestEventType =
  | "TASK_COMPLETED"
  | "TASK_ACCEPTED"
  | "TASK_FAILED"
  | "UPTIME_SNAPSHOT"
  | "REVENUE_RECORDED"
  | "DISPUTE_OPENED"
  | "DISPUTE_RESOLVED"
  | "PENALTY_APPLIED"
  | "OWNERSHIP_TRANSFER"
  | "MAINTENANCE_LOG";

export interface IngestEvent {
  eventId: string;
  type: IngestEventType;
  machineId: string;
  timestamp: string; // ISO8601
  source: string; // e.g. "peaq:0x..."
  payload: Record<string, unknown>;
  signature?: string; // for attestation
}
