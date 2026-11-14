-- Migration 0003_video_research_expansion.sql
-- Nexus AI Capability Hub: Video & Research Expansion (Research Intelligence, Inspiration Library, Production Orchestrator, Engine Registry, Benchmark Lab)

CREATE TABLE IF NOT EXISTS video_engines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  engine_type TEXT NOT NULL, -- renderer_cli | code_to_video | multi_agent_workflow | gpu_api_adapter
  repo_url TEXT,
  license TEXT NOT NULL DEFAULT 'MIT',
  maturity_status TEXT NOT NULL DEFAULT 'configured', -- mock | configured | tested | production_ready
  description TEXT NOT NULL,
  dependencies TEXT NOT NULL, -- JSON array
  capabilities TEXT NOT NULL, -- JSON array
  cost_model TEXT NOT NULL, -- JSON object
  requires_budget_approval INTEGER NOT NULL DEFAULT 0,
  security_notes TEXT,
  overlapping_with TEXT,
  runtime_probe TEXT, -- JSON object with real host binary/package probe
  storage_policy TEXT, -- JSON object enforcing D:\ on Windows
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS research_references (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'youtube', -- youtube | tiktok | github_showcase | local_upload
  author_handle TEXT,
  license_or_rights TEXT NOT NULL DEFAULT 'reference_only_no_copy',
  usage_rights_status TEXT NOT NULL DEFAULT 'verified_safe_reference', -- verified_safe_reference | restricted_copyright
  evidence_hash TEXT,
  transcript TEXT,
  audience_insights TEXT, -- JSON object (YouTube comments/audience feedback summary)
  analysis_json TEXT NOT NULL, -- JSON object: scenes, timestamps, camera_movements, editing_rhythm_bpm, hook_structure
  analysis_mode TEXT NOT NULL DEFAULT 'STRUCTURED_HEURISTIC', -- VERIFIED_LIVE | STRUCTURED_HEURISTIC | UNANALYZED
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS video_inspirations (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  reference_id TEXT,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  style TEXT NOT NULL,
  tags TEXT NOT NULL, -- JSON array
  technique_category TEXT NOT NULL,
  engine_id TEXT NOT NULL,
  thumbnail_url TEXT,
  preview_type TEXT NOT NULL DEFAULT 'html_canvas_frame', -- mp4_file | html_canvas_frame | storyboard_frames
  preview_url TEXT,
  code_payload TEXT, -- Deterministic frame(t) or FFmpeg filter spec
  tested_flag INTEGER NOT NULL DEFAULT 0,
  benchmark_summary TEXT, -- JSON object
  maturity_status TEXT NOT NULL DEFAULT 'configured', -- mock | configured | tested | production_ready
  created_at TEXT NOT NULL,
  FOREIGN KEY(reference_id) REFERENCES research_references(id) ON DELETE SET NULL,
  FOREIGN KEY(engine_id) REFERENCES video_engines(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS production_briefs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  source_app_id TEXT NOT NULL DEFAULT 'app_content_studio',
  reference_id TEXT,
  title TEXT NOT NULL,
  goal TEXT NOT NULL,
  video_category TEXT NOT NULL DEFAULT 'short_promo', -- short_promo | explainer_motion | documentary_pan | experimental_animation
  target_aspect TEXT NOT NULL DEFAULT '9:16', -- 9:16 | 16:9 | 1:1
  budget_cap_usd REAL NOT NULL DEFAULT 0.0,
  budget_approved INTEGER NOT NULL DEFAULT 0,
  budget_approved_by TEXT,
  selected_engine_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft_brief', -- draft_brief | storyboard_ready | rendering | qc_review | approved_for_export | rejected
  storyboard_json TEXT, -- JSON array of scenes
  draft_output_url TEXT,
  draft_metadata TEXT, -- JSON object (real file size, codec, duration, storage path)
  revision_notes TEXT,
  qc_report TEXT, -- JSON object
  publish_approved INTEGER NOT NULL DEFAULT 0,
  publish_approved_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(reference_id) REFERENCES research_references(id) ON DELETE SET NULL,
  FOREIGN KEY(selected_engine_id) REFERENCES video_engines(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS engine_benchmarks (
  id TEXT PRIMARY KEY,
  brief_id TEXT NOT NULL,
  engine_id TEXT NOT NULL,
  status TEXT NOT NULL, -- passed | failed | blocked
  execution_mode TEXT NOT NULL, -- REAL_FFMPEG_CLI | REAL_CANVAS_SYNTH | PROBE_ONLY | BLOCKED_MISSING_DEP | BLOCKED_BUDGET
  fps REAL DEFAULT 0,
  render_time_ms INTEGER DEFAULT 0,
  ram_delta_mb REAL DEFAULT 0,
  output_size_bytes INTEGER DEFAULT 0,
  cost_usd REAL DEFAULT 0,
  quality_score REAL DEFAULT 0,
  error_message TEXT,
  artifact_url TEXT,
  logs TEXT NOT NULL, -- JSON array
  created_at TEXT NOT NULL,
  FOREIGN KEY(brief_id) REFERENCES production_briefs(id) ON DELETE CASCADE,
  FOREIGN KEY(engine_id) REFERENCES video_engines(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ref_project ON research_references(project_id);
CREATE INDEX IF NOT EXISTS idx_insp_engine ON video_inspirations(engine_id);
CREATE INDEX IF NOT EXISTS idx_brief_status ON production_briefs(status);
CREATE INDEX IF NOT EXISTS idx_bench_brief ON engine_benchmarks(brief_id);
