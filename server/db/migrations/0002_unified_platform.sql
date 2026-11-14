-- Migration 0002_unified_platform.sql
-- Nexus AI Capability Hub - Unified Tool Library, Advisor, Testing Lab & Project Matching

CREATE TABLE IF NOT EXISTS tool_profiles (
  id TEXT PRIMARY KEY,
  repository_id TEXT,
  name TEXT NOT NULL,
  source_platform TEXT NOT NULL DEFAULT 'github', -- github, website, x_twitter, threads, manual
  source_url TEXT NOT NULL,
  thumbnail_url TEXT,
  custom_thumbnail TEXT,
  short_description TEXT,
  full_description TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  tags TEXT, -- JSON array
  adoption_status TEXT NOT NULL DEFAULT 'discovered', -- discovered, analyzing, shortlisted, testing, approved, registered, active, archived
  overall_fit_score REAL DEFAULT 75.0,
  relevance_scores TEXT, -- JSON object: { "lam_house_spa": 85, "faceless_video": 90, ... }
  cost_classification TEXT NOT NULL DEFAULT 'free_oss', -- free_oss, freemium, paid_api_required, gpu_intensive, enterprise
  license TEXT DEFAULT 'MIT',
  windows_compatible INTEGER DEFAULT 1,
  docker_supported INTEGER DEFAULT 1,
  gpu_required INTEGER DEFAULT 0,
  verified_facts TEXT, -- JSON array
  ai_inferences TEXT, -- JSON array
  unknown_fields TEXT, -- JSON array
  risks TEXT, -- JSON array
  installation_guide TEXT, -- JSON object
  demo_url TEXT,
  notes TEXT,
  last_analyzed_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(repository_id) REFERENCES repositories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS project_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  icon TEXT,
  required_tags TEXT, -- JSON array
  budget_limit_usd REAL DEFAULT 50.0,
  current_spend_usd REAL DEFAULT 0.0,
  priority INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS test_runs (
  id TEXT PRIMARY KEY,
  tool_id TEXT NOT NULL,
  test_method TEXT NOT NULL, -- official_demo, hosted_api, local_sandbox, manual_guide
  status TEXT NOT NULL DEFAULT 'not_tested', -- not_tested, test_planned, approved, running, passed, failed, blocked
  test_plan TEXT,
  logs TEXT, -- JSON array
  results TEXT, -- JSON object
  started_at TEXT,
  completed_at TEXT,
  tester TEXT,
  FOREIGN KEY(tool_id) REFERENCES tool_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS advisor_conversations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  messages TEXT NOT NULL, -- JSON array
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tools_status ON tool_profiles(adoption_status);
CREATE INDEX IF NOT EXISTS idx_tools_category ON tool_profiles(category);
CREATE INDEX IF NOT EXISTS idx_test_runs_tool ON test_runs(tool_id);
