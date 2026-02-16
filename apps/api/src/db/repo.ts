/**
 * Repository layer: machines, scores, events. Uses SQLite via getDb().
 */

import type { MachineIdentity, MachineScore, IngestEvent } from "@mrcb/core";
import { getDb } from "./client.js";

export function listMachines(limit = 50, offset = 0): MachineIdentity[] {
  const rows = getDb().prepare(
    "SELECT * FROM machines ORDER BY updated_at DESC LIMIT ? OFFSET ?"
  ).all(limit, offset) as RowMachine[];
  return rows.map(rowToIdentity);
}

export function getMachine(machineId: string): MachineIdentity | null {
  const row = getDb().prepare("SELECT * FROM machines WHERE machine_id = ?").get(machineId) as RowMachine | undefined;
  if (!row) return null;
  return rowToIdentity(row);
}

export function setMachine(identity: MachineIdentity): void {
  const db = getDb();
  const capabilities = JSON.stringify(identity.capabilities ?? []);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO machines (machine_id, manufacturer, model, capabilities, install_date, operator_id, status, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(machine_id) DO UPDATE SET
       manufacturer = excluded.manufacturer,
       model = excluded.model,
       capabilities = excluded.capabilities,
       install_date = excluded.install_date,
       operator_id = excluded.operator_id,
       status = excluded.status,
       updated_at = excluded.updated_at`
  ).run(
    identity.machineId,
    identity.manufacturer,
    identity.model,
    capabilities,
    identity.installDate,
    identity.operatorId,
    identity.status ?? "active",
    now
  );
}

export function getScore(machineId: string): MachineScore | null {
  const row = getDb().prepare("SELECT * FROM scores WHERE machine_id = ?").get(machineId) as RowScore | undefined;
  if (!row) return null;
  return rowToScore(row);
}

export function setScore(score: MachineScore): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO scores (machine_id, reliability_score, performance_grade, risk_category, max_safe_loan, insurance_multiplier, algorithm_version, score_hash, last_updated, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(machine_id) DO UPDATE SET
       reliability_score = excluded.reliability_score,
       performance_grade = excluded.performance_grade,
       risk_category = excluded.risk_category,
       max_safe_loan = excluded.max_safe_loan,
       insurance_multiplier = excluded.insurance_multiplier,
       algorithm_version = excluded.algorithm_version,
       score_hash = excluded.score_hash,
       last_updated = excluded.last_updated,
       updated_at = excluded.updated_at`
  ).run(
    score.machineId,
    score.reliabilityScore,
    score.performanceGrade,
    score.riskCategory,
    score.maxSafeLoan,
    score.insuranceMultiplier,
    score.algorithmVersion,
    score.scoreHash ?? null,
    score.lastUpdated,
    now
  );
  db.prepare(
    `INSERT INTO score_history (machine_id, reliability_score, performance_grade, risk_category, max_safe_loan, insurance_multiplier, algorithm_version, recorded_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    score.machineId,
    score.reliabilityScore,
    score.performanceGrade,
    score.riskCategory,
    score.maxSafeLoan,
    score.insuranceMultiplier,
    score.algorithmVersion,
    score.lastUpdated
  );
}

export function getScoreHistory(machineId: string, limit = 100): MachineScore[] {
  const rows = getDb().prepare(
    `SELECT machine_id, reliability_score, performance_grade, risk_category, max_safe_loan, insurance_multiplier, algorithm_version, recorded_at
     FROM score_history WHERE machine_id = ? ORDER BY recorded_at DESC LIMIT ?`
  ).all(machineId, limit) as RowScoreHistory[];
  return rows.map((r) => ({
    machineId: r.machine_id,
    reliabilityScore: r.reliability_score,
    performanceGrade: r.performance_grade as MachineScore["performanceGrade"],
    riskCategory: r.risk_category as MachineScore["riskCategory"],
    maxSafeLoan: r.max_safe_loan,
    insuranceMultiplier: r.insurance_multiplier,
    algorithmVersion: r.algorithm_version,
    lastUpdated: r.recorded_at,
  }));
}

export function insertEvent(event: IngestEvent): void {
  getDb().prepare(
    `INSERT OR IGNORE INTO events (event_id, type, machine_id, timestamp, source, payload, signature)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    event.eventId,
    event.type,
    event.machineId,
    event.timestamp,
    event.source,
    JSON.stringify(event.payload),
    event.signature ?? null
  );
}

export function getEventsByMachine(machineId: string, limit = 1000): IngestEvent[] {
  const rows = getDb().prepare(
    "SELECT event_id, type, machine_id, timestamp, source, payload, signature FROM events WHERE machine_id = ? ORDER BY timestamp DESC LIMIT ?"
  ).all(machineId, limit) as RowEvent[];
  return rows.map((r) => ({
    eventId: r.event_id,
    type: r.type as IngestEvent["type"],
    machineId: r.machine_id,
    timestamp: r.timestamp,
    source: r.source,
    payload: JSON.parse(r.payload) as Record<string, unknown>,
    signature: r.signature ?? undefined,
  }));
}

interface RowMachine {
  machine_id: string;
  manufacturer: string;
  model: string;
  capabilities: string;
  install_date: string;
  operator_id: string;
  status: string;
}

interface RowScore {
  machine_id: string;
  reliability_score: number;
  performance_grade: string;
  risk_category: string;
  max_safe_loan: number;
  insurance_multiplier: number;
  algorithm_version: string;
  score_hash: string | null;
  last_updated: string;
}

interface RowEvent {
  event_id: string;
  type: string;
  machine_id: string;
  timestamp: string;
  source: string;
  payload: string;
  signature: string | null;
}

interface RowScoreHistory {
  machine_id: string;
  reliability_score: number;
  performance_grade: string;
  risk_category: string;
  max_safe_loan: number;
  insurance_multiplier: number;
  algorithm_version: string;
  recorded_at: string;
}

function rowToIdentity(r: RowMachine): MachineIdentity {
  return {
    machineId: r.machine_id,
    manufacturer: r.manufacturer,
    model: r.model,
    capabilities: JSON.parse(r.capabilities) as string[],
    installDate: r.install_date,
    operatorId: r.operator_id,
    status: r.status as MachineIdentity["status"],
  };
}

function rowToScore(r: RowScore): MachineScore {
  return {
    machineId: r.machine_id,
    reliabilityScore: r.reliability_score,
    performanceGrade: r.performance_grade as MachineScore["performanceGrade"],
    riskCategory: r.risk_category as MachineScore["riskCategory"],
    maxSafeLoan: r.max_safe_loan,
    insuranceMultiplier: r.insurance_multiplier,
    algorithmVersion: r.algorithm_version,
    lastUpdated: r.last_updated,
    scoreHash: r.score_hash ?? undefined,
  };
}
