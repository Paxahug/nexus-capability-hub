-- Cloudflare D1 / SQLite Initial Migration (0001_initial_schema.sql)
-- Nexus AI Capability Hub Persistent Schema

CREATE TABLE IF NOT EXISTS repositories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner TEXT NOT NULL,
  url TEXT NOT NULL,
  branch TEXT NOT NULL DEFAULT 'main',
  pinned_commit TEXT NOT NULL,
  license TEXT NOT NULL,
  license_permitted INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'needs_review', -- discovered, needs_review, reviewed, testing, approved, disabled
  description TEXT,
  category TEXT NOT NULL,
  detected_skill_packs TEXT, -- JSON array
  detected_runtimes TEXT, -- JSON array
  security_profile TEXT, -- JSON object
  readme_snippet TEXT,
  last_scanned_at TEXT NOT NULL,
  capabilities_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  repository_id TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  version TEXT NOT NULL,
  description TEXT,
  author TEXT,
  tags TEXT, -- JSON array
  system_instruction TEXT NOT NULL,
  input_schema TEXT NOT NULL, -- JSON
  output_schema TEXT NOT NULL, -- JSON
  sample_input TEXT, -- JSON
  safety_level TEXT NOT NULL DEFAULT 'low',
  effectiveness_score REAL DEFAULT 95.0,
  total_tokens_consumed INTEGER DEFAULT 0,
  total_executions INTEGER DEFAULT 0,
  estimated_cost_per_run REAL DEFAULT 0.0003,
  FOREIGN KEY(repository_id) REFERENCES repositories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS capabilities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  version TEXT NOT NULL,
  associated_repo_id TEXT,
  associated_skill_id TEXT,
  adapter_type TEXT NOT NULL,
  supported_media_formats TEXT, -- JSON array
  runtime_requirements TEXT, -- JSON object
  required_credentials TEXT, -- JSON array
  cost_structure TEXT, -- JSON object
  readiness_status TEXT NOT NULL, -- verified_ready, adapter_configured, not_configured, pending_test, disabled
  health_status TEXT NOT NULL, -- healthy, degraded, offline, testing
  input_schema TEXT NOT NULL, -- JSON object
  output_schema TEXT NOT NULL, -- JSON object
  sample_payload TEXT, -- JSON object
  benchmark TEXT -- JSON object
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  api_key_hash TEXT NOT NULL UNIQUE,
  api_key_masked TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'client_app', -- admin, client_app, developer
  allowed_capabilities TEXT NOT NULL, -- JSON array
  rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
  budget_usd REAL NOT NULL DEFAULT 50.0,
  total_spend_usd REAL NOT NULL DEFAULT 0.0,
  total_jobs INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL, -- online, busy, offline, draining
  specs TEXT NOT NULL, -- JSON object
  capabilities_supported TEXT NOT NULL, -- JSON array
  active_jobs INTEGER NOT NULL DEFAULT 0,
  max_concurrent_jobs INTEGER NOT NULL DEFAULT 4,
  uptime_seconds INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS workflow_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  version TEXT NOT NULL,
  steps TEXT NOT NULL, -- JSON array
  created_at TEXT NOT NULL,
  last_executed_at TEXT,
  total_executions INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  capability_id TEXT NOT NULL,
  client_app_id TEXT NOT NULL,
  status TEXT NOT NULL, -- queued, pending_approval, running, completed, failed, cancelled
  input TEXT NOT NULL, -- JSON object
  output TEXT, -- JSON object
  submitted_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  duration_ms INTEGER,
  input_tokens INTEGER DEFAULT 0,
  output_tokens INTEGER DEFAULT 0,
  compute_seconds REAL DEFAULT 0,
  total_cost_usd REAL DEFAULT 0,
  verification_status TEXT NOT NULL, -- VERIFIED_LIVE, DEMO_FALLBACK, unverified, failed_verification
  verification_details TEXT,
  approval TEXT, -- JSON object
  error TEXT
);

CREATE TABLE IF NOT EXISTS job_artifacts (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  checksum TEXT NOT NULL,
  metadata TEXT, -- JSON object
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS job_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  level TEXT NOT NULL,
  phase TEXT NOT NULL,
  message TEXT NOT NULL,
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL,
  step_id TEXT,
  client_app_id TEXT NOT NULL,
  status TEXT NOT NULL, -- pending, approved, rejected
  reason TEXT,
  approver TEXT,
  approved_at TEXT,
  requested_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_jobs_client ON jobs(client_app_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(timestamp);
