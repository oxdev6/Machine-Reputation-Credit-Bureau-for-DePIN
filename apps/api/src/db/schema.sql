-- Machine identity (passport)
CREATE TABLE IF NOT EXISTS machines (
  machine_id TEXT PRIMARY KEY,
  manufacturer TEXT NOT NULL,
  model TEXT NOT NULL,
  capabilities TEXT NOT NULL, -- JSON array
  install_date TEXT NOT NULL,
  operator_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Latest score per machine (upsert by machine_id)
CREATE TABLE IF NOT EXISTS scores (
  machine_id TEXT PRIMARY KEY,
  reliability_score INTEGER NOT NULL,
  performance_grade TEXT NOT NULL,
  risk_category TEXT NOT NULL,
  max_safe_loan REAL NOT NULL,
  insurance_multiplier REAL NOT NULL,
  algorithm_version TEXT NOT NULL,
  score_hash TEXT,
  last_updated TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Ingested events (for aggregation and fraud pipeline)
CREATE TABLE IF NOT EXISTS events (
  event_id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  source TEXT NOT NULL,
  payload TEXT NOT NULL, -- JSON
  signature TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_machine_id ON events(machine_id);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
