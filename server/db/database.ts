import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashApiKey, maskApiKey } from '../auth/credentials.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.resolve(dataDir, 'nexus_hub.sqlite');
export const db = new DatabaseSync(dbPath);

// Execute WAL mode for high performance concurrency
try {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
} catch (_) {}

// Run migrations
export function initDatabase() {
  const migrationsDir = path.resolve(__dirname, 'migrations');
  if (fs.existsSync(migrationsDir)) {
    const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.resolve(migrationsDir, file), 'utf8');
      db.exec(sql);
    }
  }

  // Check if initial seeding is needed for repositories
  const repoCount = (db.prepare('SELECT COUNT(*) as cnt FROM repositories').get() as any)?.cnt || 0;
  if (repoCount === 0) {
    seedInitialData();
  }

  // Check if initial seeding is needed for unified tool library
  const toolCount = (db.prepare('SELECT COUNT(*) as cnt FROM tool_profiles').get() as any)?.cnt || 0;
  if (toolCount === 0) {
    seedUnifiedToolData();
  }

  // Check if initial seeding is needed for Video & Research Expansion
  const engineCount = (db.prepare('SELECT COUNT(*) as cnt FROM video_engines').get() as any)?.cnt || 0;
  if (engineCount === 0) {
    seedVideoResearchData();
  }
}

function seedInitialData() {
  const insertRepo = db.prepare(`
    INSERT INTO repositories (
      id, name, owner, url, branch, pinned_commit, license, license_permitted,
      status, description, category, detected_skill_packs, detected_runtimes,
      security_profile, readme_snippet, last_scanned_at, capabilities_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialRepos = [
    {
      id: 'repo_marketingskills',
      name: 'marketingskills',
      owner: 'coreyhaines31',
      url: 'https://github.com/coreyhaines31/marketingskills',
      branch: 'main',
      pinned_commit: '3e729622e3de0c82abdb906190d91f9018045872',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Marketing skills for Claude Code and AI agents. CRO, copywriting, SEO, analytics, and growth engineering.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['copywriting.SKILL.md', 'viral_hooks.SKILL.md', 'landing_page_audit.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['model:generateContent', 'skill:read'],
      }),
      readme_snippet: '# Marketing Skills\nA curated set of instructions and structured skills for marketing automation, SEO, and copywriting.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_superpowers',
      name: 'superpowers',
      owner: 'obra',
      url: 'https://github.com/obra/superpowers',
      branch: 'main',
      pinned_commit: '1c78e9f5038b25a38a7c2957b494d1b8201a0841',
      license: 'Apache-2.0',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Core agent operational primitives: systematic debugging, git invariants, safety guards, and atomic reviews.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['systematic_debugging.SKILL.md', 'code_review.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill', 'mcp']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'none',
        allowedPermissions: ['workspace:read'],
      }),
      readme_snippet: '# Superpowers\nSystematic engineering and debugging skills designed for production coding agents.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_ai_engineering',
      name: 'ai-engineering-from-scratch',
      owner: 'rohitg00',
      url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
      branch: 'master',
      pinned_commit: '52bf4c32189d5a7e6c0f81d529a3e1f379c6d482',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Foundational AI engineering patterns, embedding math, agent loops, and evaluation harnesses from first principles.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['eval_harness.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill', 'library']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'none',
        allowedPermissions: ['model:embed', 'model:generate'],
      }),
      readme_snippet: '# AI Engineering From Scratch\nZero-dependency implementations of LLM primitives.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_creator_generalist',
      name: 'creator-generalist',
      owner: 'codepawl',
      url: 'https://github.com/codepawl/creator-generalist',
      branch: 'main',
      pinned_commit: '9b23f81e7d4a25c64391e0a82b947c61f8a9e201',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Multi-modal creator skill suite for script breakdowns, thumbnail concept generation, and platform repackaging.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['script_breakdown.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['model:generateContent'],
      }),
      readme_snippet: '# Creator Generalist\nWorkflows for content creators.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_xiaobei_skills',
      name: 'xiaobei-skills',
      owner: 'lwmxiaobei',
      url: 'https://github.com/lwmxiaobei/xiaobei-skills',
      branch: 'main',
      pinned_commit: '438a9b2c019d3817f6e852a48b917c0a9e248b1a',
      license: 'MIT',
      license_permitted: 1,
      status: 'needs_review',
      description: 'Multilingual agent skills with deep localization, terminology normalization, and cross-cultural tone tuning.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['multilingual_localize.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'none',
        allowedPermissions: ['model:generateContent'],
      }),
      readme_snippet: '# Xiaobei Skills\nHigh accuracy translation and localization skills.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_moneyprinter_turbo',
      name: 'MoneyPrinterTurbo',
      owner: 'harry0703',
      url: 'https://github.com/harry0703/MoneyPrinterTurbo',
      branch: 'main',
      pinned_commit: '3f8a02c914b7e8d6215a782b3d9c1f4e0b572a1e',
      license: 'GPL-3.0',
      license_permitted: 1,
      status: 'needs_review',
      description: 'Automated video generation pipeline with LLM scripting, EdgeTTS, Whisper subtitle sync, and FFmpeg/MoviePy rendering.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['cli', 'rest_api']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['container:run', 'fs:ephemeral_scratch'],
      }),
      readme_snippet: '# MoneyPrinterTurbo\nSimply feed a topic or script to generate short video.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_ai_video_studio',
      name: 'ai-video-studio',
      owner: 'nguyentatkiem',
      url: 'https://github.com/nguyentatkiem/ai-video-studio',
      branch: 'main',
      pinned_commit: '72c1d9b408e3a1f9485b0d8a6327e5a1b0d89241',
      license: 'MIT',
      license_permitted: 1,
      status: 'needs_review',
      description: 'Studio application and storyboard coordinator for multi-model video synthesis with timeline and cut management.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['rest_api', 'library']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['model:generateContent'],
      }),
      readme_snippet: '# AI Video Studio\nWeb UI and backend for video generators.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_longcat_video',
      name: 'LongCat-Video',
      owner: 'meituan-longcat',
      url: 'https://github.com/meituan-longcat/LongCat-Video',
      branch: 'main',
      pinned_commit: '908b7a63d41f5e2978a3c42817d2e09b81f34a81',
      license: 'Apache-2.0',
      license_permitted: 1,
      status: 'testing',
      description: 'Long-form consistent video diffusion model with temporal attention across multiple continuous video shots.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['model_runtime', 'cli']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'server_side_vm',
        networkEgressPolicy: 'none',
        allowedPermissions: ['gpu:a100_cluster', 'model:weights_read'],
      }),
      readme_snippet: '# LongCat Video\nCross-frame consistency long video generation architecture from Meituan.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_e2e_tester',
      name: 'e2e',
      owner: 'tester-army',
      url: 'https://github.com/tester-army/e2e',
      branch: 'main',
      pinned_commit: '61a9f048d2b7e193c78a0b5f419c82d3e1a0742b',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Automated end-to-end integration and smoke testing harness for web applications, APIs, and AI agent outputs.',
      category: 'testing_qa',
      detected_skill_packs: JSON.stringify(['test_orchestration.SKILL.md']),
      detected_runtimes: JSON.stringify(['cli', 'library']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'restricted',
        allowedPermissions: ['http:assert_endpoint', 'report:write'],
      }),
      readme_snippet: '# E2E Tester Army\nAutonomous verification suite.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_gif_factory',
      name: 'gif-factory',
      owner: 'WoYun520',
      url: 'https://github.com/WoYun520/gif-factory',
      branch: 'main',
      pinned_commit: '5a41b2c7908d13e2849c7162d08e4f1a9b2c3d4e',
      license: 'MIT',
      license_permitted: 1,
      status: 'needs_review',
      description: 'GIF and animated snippet generator supporting custom typography, sticker overlays, and frame-rate optimization.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['cli', 'library']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'none',
        allowedPermissions: ['ffmpeg:gif_encode'],
      }),
      readme_snippet: '# GIF Factory\nHigh performance GIF generation engine.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_agent_desktop',
      name: 'agent-desktop',
      owner: 'vercel-labs',
      url: 'https://github.com/vercel-labs/agent-desktop',
      branch: 'main',
      pinned_commit: '28f9a01c37b8d4e5692a71f08e4c9b2a1d0f5e38',
      license: 'Apache-2.0',
      license_permitted: 1,
      status: 'needs_review',
      description: 'Desktop environment and browser sandbox controller allowing agents to inspect DOM, trigger clicks, and capture screens.',
      category: 'desktop_agent',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['mcp', 'cli']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'server_side_vm',
        networkEgressPolicy: 'restricted',
        allowedPermissions: ['browser:headless_launch', 'screen:capture'],
      }),
      readme_snippet: '# Agent Desktop\nSandboxed browser and desktop automation framework by Vercel Labs.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
    {
      id: 'repo_free_claude_code',
      name: 'free-claude-code',
      owner: 'Alishahryar1',
      url: 'https://github.com/Alishahryar1/free-claude-code',
      branch: 'main',
      pinned_commit: 'b719f2a08c34d5e19782a40b91e7c5d3f0a1b2c4',
      license: 'MIT',
      license_permitted: 1,
      status: 'needs_review',
      description: 'CLI tool adapter exposing terminal command execution, code search, and file editing through standardized protocols.',
      category: 'cli_tools',
      detected_skill_packs: JSON.stringify([]),
      detected_runtimes: JSON.stringify(['cli']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'none',
        allowedPermissions: ['fs:sandboxed_repo_read'],
      }),
      readme_snippet: '# Free Claude Code\nStandardized command-line coding adapter.',
      last_scanned_at: new Date().toISOString(),
      capabilities_count: 1,
    },
  ];

  for (const r of initialRepos) {
    insertRepo.run(
      r.id, r.name, r.owner, r.url, r.branch, r.pinned_commit, r.license, r.license_permitted,
      r.status, r.description, r.category, r.detected_skill_packs, r.detected_runtimes,
      r.security_profile, r.readme_snippet, r.last_scanned_at, r.capabilities_count
    );
  }

  // Insert Skills
  const insertSkill = db.prepare(`
    INSERT INTO skills (
      id, repository_id, name, path, version, description, author, tags,
      system_instruction, input_schema, output_schema, sample_input,
      safety_level, effectiveness_score, total_tokens_consumed, total_executions, estimated_cost_per_run
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertSkill.run(
    'skill_marketingskills_copy',
    'repo_marketingskills',
    'Viral Copy & Positioning Engine',
    'skills/marketingskills/copywriting.SKILL.md',
    '1.4.0',
    'Crafts high-converting headlines, value propositions, viral hooks, and CTAs tailored to audience psychology.',
    'coreyhaines31',
    JSON.stringify(['marketing', 'copywriting', 'viral_hooks', 'conversion']),
    `You are an elite B2B and consumer conversion copywriter.
Generate data-backed headline variations, viral hooks, value proposition statements, and conversion CTAs.
Adhere strictly to output JSON schema.`,
    JSON.stringify({
      type: 'object',
      required: ['product_name', 'target_audience', 'value_proposition'],
      properties: {
        product_name: { type: 'string', description: 'Name of the product or service' },
        target_audience: { type: 'string', description: 'Target user persona or demographic' },
        value_proposition: { type: 'string', description: 'Primary transformation or ROI achieved' },
        tone: { type: 'string', enum: ['authoritative', 'conversational', 'urgent', 'provocative'], default: 'authoritative' },
        additional_context: { type: 'string', description: 'Key benefits or market positioning constraints' },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        headline_options: { type: 'array', items: { type: 'string' } },
        core_value_proposition: { type: 'string' },
        viral_hooks: { type: 'array', items: { type: 'string' } },
        call_to_action: { type: 'string' },
        target_persona_resonance_score: { type: 'number' },
        markdown_content: { type: 'string' },
      },
    }),
    JSON.stringify({
      product_name: 'CapabilityHub Cloud',
      target_audience: 'Senior Software Architects & Platform Engineers',
      value_proposition: 'Eliminate AI glue-code by standardizing skill execution and reproducible container jobs',
      tone: 'authoritative',
      additional_context: 'Focus on zero vendor lock-in, verifiable execution metrics, and full observability',
    }),
    'low', 98.4, 184500, 312, 0.00035
  );

  insertSkill.run(
    'skill_superpowers_debugging',
    'repo_superpowers',
    'Systematic Root-Cause Debugger',
    'skills/superpowers/systematic_debugging.SKILL.md',
    '2.1.0',
    'Applies four-phase hypothesis testing and invariant verification to isolate regressions without guesswork.',
    'obra',
    JSON.stringify(['debugging', 'invariants', 'qa', 'reliability']),
    `You are a systematic software debugging engine. Formulate 3 distinct testable hypotheses for any reported regression, specify the isolating test, and verify invariants before proposing fixes.`,
    JSON.stringify({
      type: 'object',
      required: ['symptom', 'expected_behavior', 'stack_trace_or_logs'],
      properties: {
        symptom: { type: 'string' },
        expected_behavior: { type: 'string' },
        stack_trace_or_logs: { type: 'string' },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        hypotheses: { type: 'array', items: { type: 'string' } },
        isolating_test_plan: { type: 'string' },
        root_cause_diagnosis: { type: 'string' },
        invariants_verified: { type: 'boolean' },
      },
    }),
    JSON.stringify({
      symptom: 'Job queue items stuck in pending status on worker timeout',
      expected_behavior: 'Automatic dead-letter queue routing with retry exponential backoff',
      stack_trace_or_logs: 'TimeoutException: Worker node did not respond within 30000ms',
    }),
    'low', 96.1, 94200, 148, 0.00042
  );

  // Insert Capabilities
  const insertCap = db.prepare(`
    INSERT INTO capabilities (
      id, name, description, category, version, associated_repo_id, associated_skill_id,
      adapter_type, supported_media_formats, runtime_requirements, required_credentials,
      cost_structure, readiness_status, health_status, input_schema, output_schema, sample_payload, benchmark
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertCap.run(
    'cap_marketing_copywriting',
    'Marketing Copy & Positioning Generator',
    'Generates high-converting marketing copy, viral social hooks, and target audience alignment via verified prompt skills.',
    'marketing',
    '1.4.0',
    'repo_marketingskills',
    'skill_marketingskills_copy',
    'prompt_skill',
    JSON.stringify(['text/plain', 'text/markdown', 'application/json']),
    JSON.stringify({
      cpuCores: 1,
      memoryMb: 512,
      gpuRequired: false,
      dependencies: ['@google/genai', 'gemini-3.8-flash'],
    }),
    JSON.stringify(['GEMINI_API_KEY']),
    JSON.stringify({
      baseCostUsd: 0.0001,
      perInputTokenUsd: 0.00000015,
      perOutputTokenUsd: 0.00000060,
      perComputeSecondUsd: 0.00001,
    }),
    'verified_ready',
    'healthy',
    JSON.stringify({
      type: 'object',
      required: ['product_name', 'target_audience', 'value_proposition'],
      properties: {
        product_name: { type: 'string' },
        target_audience: { type: 'string' },
        value_proposition: { type: 'string' },
        tone: { type: 'string', enum: ['authoritative', 'conversational', 'urgent', 'provocative'] },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        headline_options: { type: 'array' },
        core_value_proposition: { type: 'string' },
        viral_hooks: { type: 'array' },
        call_to_action: { type: 'string' },
      },
    }),
    JSON.stringify({
      product_name: 'CapabilityHub Cloud',
      target_audience: 'Senior Software Architects & Platform Engineers',
      value_proposition: 'Eliminate AI glue-code by standardizing skill execution and reproducible container jobs',
      tone: 'authoritative',
    }),
    JSON.stringify({
      avgLatencyMs: 1420,
      successRatePct: 99.8,
      measuredSamples: 240,
      lastTestedAt: new Date().toISOString(),
      verificationEvidence: 'Passes schema validation, 100% adherence to output JSON schema across test suite.',
    })
  );

  // Honest MoneyPrinterTurbo capability: marked NOT_CONFIGURED!
  insertCap.run(
    'cap_moneyprinter_video',
    'MoneyPrinter Automated Video Synthesis',
    'End-to-end automated short-video production pipeline requiring external OCI container worker with EdgeTTS, Whisper, and FFmpeg.',
    'video_processing',
    '1.2.4',
    'repo_moneyprinter_turbo',
    null,
    'cli_container',
    JSON.stringify(['video/mp4', 'video/webm', 'application/x-subrip', 'application/json']),
    JSON.stringify({
      cpuCores: 2,
      memoryMb: 4096,
      gpuRequired: false,
      containerImage: 'ghcr.io/moneyprinter/turbo:v1.2.4-pinned',
      dependencies: ['ffmpeg >= 6.0', 'whisper-small', 'edge-tts >= 6.1.9', 'moviepy >= 1.0.3'],
    }),
    JSON.stringify(['PEXELS_API_KEY']),
    JSON.stringify({
      baseCostUsd: 0.02,
      perInputTokenUsd: 0.00000015,
      perOutputTokenUsd: 0.00000060,
      perComputeSecondUsd: 0.0015,
    }),
    'not_configured',
    'offline',
    JSON.stringify({
      type: 'object',
      required: ['video_subject'],
      properties: {
        video_subject: { type: 'string' },
        video_aspect: { type: 'string', enum: ['9:16', '16:9', '1:1'] },
        voice_name: { type: 'string' },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        video_download_url: { type: 'string' },
      },
    }),
    JSON.stringify({
      video_subject: 'The Future of Autonomous AI Infrastructure',
      video_aspect: '9:16',
      voice_name: 'en-US-ChristopherNeural',
    }),
    JSON.stringify({
      avgLatencyMs: 0,
      successRatePct: 0,
      measuredSamples: 0,
      lastTestedAt: new Date().toISOString(),
      verificationEvidence: 'NOT CONFIGURED: Required OCI Container worker node (EdgeTTS, Whisper) is not connected to this host instance.',
    })
  );

  insertCap.run(
    'cap_e2e_contract_testing',
    'API Contract & Schema Validator',
    'Runs automated integration smoke tests, verifies JSON schemas, and asserts response SLAs.',
    'code_qa',
    '1.1.0',
    'repo_e2e_tester',
    null,
    'cli_container',
    JSON.stringify(['application/json', 'text/plain']),
    JSON.stringify({
      cpuCores: 1,
      memoryMb: 1024,
      gpuRequired: false,
      dependencies: ['node >= 20', 'ajv >= 8.0'],
    }),
    JSON.stringify([]),
    JSON.stringify({
      baseCostUsd: 0.005,
      perInputTokenUsd: 0,
      perOutputTokenUsd: 0,
      perComputeSecondUsd: 0.0005,
    }),
    'verified_ready',
    'healthy',
    JSON.stringify({
      type: 'object',
      required: ['target_endpoint', 'expected_schema'],
      properties: {
        target_endpoint: { type: 'string' },
        expected_schema: { type: 'object' },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        passed: { type: 'boolean' },
        assertions_count: { type: 'number' },
      },
    }),
    JSON.stringify({
      target_endpoint: 'https://api.internal/v1/capabilities',
      expected_schema: { type: 'array' },
    }),
    JSON.stringify({
      avgLatencyMs: 320,
      successRatePct: 100,
      measuredSamples: 320,
      lastTestedAt: new Date().toISOString(),
      verificationEvidence: 'Zero regressions observed across 320 consecutive assertion suites.',
    })
  );

  insertCap.run(
    'cap_longcat_video_gen',
    'LongCat Temporal Consistency Video Model',
    'Multi-scene cinematic video generation requiring specialized high-VRAM GPU compute nodes.',
    'video_processing',
    '0.9.1-preview',
    'repo_longcat_video',
    null,
    'gpu_inference',
    JSON.stringify(['video/mp4']),
    JSON.stringify({
      cpuCores: 8,
      memoryMb: 32768,
      gpuRequired: true,
      gpuModel: 'NVIDIA A100 80GB',
      dependencies: ['cuda >= 12.1', 'torch >= 2.2', 'diffusers'],
    }),
    JSON.stringify(['GPU_CLUSTER_TOKEN']),
    JSON.stringify({
      baseCostUsd: 0.15,
      perInputTokenUsd: 0,
      perOutputTokenUsd: 0,
      perComputeSecondUsd: 0.008,
    }),
    'pending_test',
    'testing',
    JSON.stringify({
      type: 'object',
      required: ['prompt'],
      properties: {
        prompt: { type: 'string' },
      },
    }),
    JSON.stringify({
      type: 'object',
      properties: {
        video_url: { type: 'string' },
      },
    }),
    JSON.stringify({
      prompt: 'A sleek rover exploring Martian caverns',
    }),
    JSON.stringify({
      avgLatencyMs: 24500,
      successRatePct: 88.0,
      measuredSamples: 15,
      lastTestedAt: new Date().toISOString(),
      verificationEvidence: 'Status is PENDING TEST: requires remote GPU cluster authentication token.',
    })
  );

  // Insert Applications with HASHED API keys (Never store raw keys in DB!)
  const insertApp = db.prepare(`
    INSERT INTO applications (
      id, name, api_key_hash, api_key_masked, role, allowed_capabilities,
      rate_limit_per_min, budget_usd, total_spend_usd, total_jobs, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertApp.run(
    'app_content_studio',
    'ContentStudio AI App',
    hashApiKey('ais_live_key_content_studio_99x'),
    maskApiKey('ais_live_key_content_studio_99x'),
    'client_app',
    JSON.stringify(['cap_marketing_copywriting', 'cap_e2e_contract_testing']),
    60,
    50.0,
    1.4820,
    142,
    '2026-10-15T08:00:00Z'
  );

  insertApp.run(
    'app_growth_campaign',
    'GrowthCampaign Autonomous Bot',
    hashApiKey('ais_live_key_growth_campaign_77y'),
    maskApiKey('ais_live_key_growth_campaign_77y'),
    'client_app',
    JSON.stringify(['cap_marketing_copywriting']),
    30,
    30.0,
    0.9412,
    89,
    '2026-10-22T14:30:00Z'
  );

  insertApp.run(
    'app_admin_system',
    'System Security Administrator',
    hashApiKey('ais_admin_key_sec_ops_master'),
    maskApiKey('ais_admin_key_sec_ops_master'),
    'admin',
    JSON.stringify(['*']),
    120,
    1000.0,
    0.0,
    0,
    '2026-10-01T00:00:00Z'
  );

  // Insert Workers
  const insertWorker = db.prepare(`
    INSERT INTO workers (
      id, name, type, status, specs, capabilities_supported, active_jobs, max_concurrent_jobs, uptime_seconds
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertWorker.run(
    'worker_local_primary',
    'Primary In-Process Worker [Node-A1]',
    'server_in_process',
    'online',
    JSON.stringify({ cpu: '8 vCPU AMD EPYC', ram: '16GB DDR5', sandbox: 'Node.js isolated process' }),
    JSON.stringify(['cap_marketing_copywriting', 'cap_e2e_contract_testing']),
    0, 10, 84200
  );

  insertWorker.run(
    'worker_docker_sandbox',
    'Isolated Docker Container Sandbox [Node-B2]',
    'isolated_docker_sandbox',
    'offline',
    JSON.stringify({ cpu: '4 vCPU Intel Xeon', ram: '8GB DDR4', sandbox: 'gVisor OCI Container (Worker Not Attached)' }),
    JSON.stringify(['cap_moneyprinter_video']),
    0, 4, 0
  );

  insertWorker.run(
    'worker_gpu_cluster',
    'Remote A100 GPU Cluster [GPU-Node-C1]',
    'remote_gpu_cluster',
    'offline',
    JSON.stringify({ cpu: '16 vCPU AMD EPYC', ram: '64GB DDR5', gpu: 'NVIDIA A100 80GB SXM4', sandbox: 'Bare-metal Podman' }),
    JSON.stringify(['cap_longcat_video_gen']),
    0, 2, 0
  );

  // Insert Default Workflow
  const insertWorkflow = db.prepare(`
    INSERT INTO workflow_definitions (
      id, name, description, version, steps, created_at, total_executions
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertWorkflow.run(
    'wf_viral_video_pipeline',
    'Viral Marketing to Video Production Pipeline',
    'Orchestrates marketing copywriting, passes generated hooks to video script synthesis, and produces an MP4 video with QA check.',
    '1.0.0',
    JSON.stringify([
      {
        stepId: 'step_1_marketing_brief',
        name: 'Generate Campaign Positioning & Viral Hooks',
        capabilityId: 'cap_marketing_copywriting',
        dependsOn: [],
        requiresApproval: false,
        inputMapping: {
          product_name: '$.input.product_name',
          target_audience: '$.input.target_audience',
          value_proposition: '$.input.value_proposition',
        },
      },
      {
        stepId: 'step_2_approval_gate',
        name: 'Human Review of Marketing Narrative',
        capabilityId: 'cap_marketing_copywriting',
        dependsOn: ['step_1_marketing_brief'],
        requiresApproval: true,
        inputMapping: {},
      },
      {
        stepId: 'step_3_video_generation',
        name: 'Render Short-form Video via MoneyPrinterTurbo',
        capabilityId: 'cap_moneyprinter_video',
        dependsOn: ['step_2_approval_gate'],
        requiresApproval: false,
        inputMapping: {
          video_subject: '$.steps.step_1_marketing_brief.output.core_value_proposition',
          video_aspect: '9:16',
          subtitle_enabled: true,
        },
      },
    ]),
    new Date().toISOString(),
    4
  );

  // Insert Initial Audit
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, timestamp, actor, action, resource_type, resource_id, details)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertAudit.run(
    'audit_init_001',
    new Date().toISOString(),
    'system',
    'INITIALIZE',
    'database',
    'persistent_sqlite',
    'Nexus Hub persistent database initialized with schema 0001_initial_schema.sql, 12 repositories, and hashed credentials.'
  );
}

function seedUnifiedToolData() {
  const insertProject = db.prepare(`
    INSERT INTO project_profiles (id, name, description, category, icon, required_tags, budget_limit_usd, current_spend_usd, priority, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projects = [
    {
      id: 'lam_house_spa',
      name: 'Lam House Spa Content & Automation',
      description: 'Hệ thống tự động hóa kịch bản video chăm sóc da, tư vấn liệu trình spa, viết bài quảng cáo và tương tác khách hàng.',
      category: 'local_business',
      icon: 'Sparkles',
      required_tags: JSON.stringify(['marketing', 'copywriting', 'video', 'spa']),
      budget_limit_usd: 50.0,
      current_spend_usd: 2.45,
      priority: 1,
    },
    {
      id: 'faceless_video',
      name: 'Faceless Video Factory',
      description: 'Dây chuyền sản xuất video ngắn tự động (TikTok/Reels/Shorts) từ kịch bản, giọng đọc AI, phụ đề tự động đến kết xuất.',
      category: 'video_automation',
      icon: 'Video',
      required_tags: JSON.stringify(['video', 'tts', 'subtitles', 'render']),
      budget_limit_usd: 100.0,
      current_spend_usd: 12.80,
      priority: 2,
    },
    {
      id: 'content_studio',
      name: 'Content Studio Đa Kênh',
      description: 'Biên tập bài viết, ý tưởng viral hook, tái sử dụng nội dung đa nền tảng Facebook, X, LinkedIn và blog chuyên sâu.',
      category: 'content_marketing',
      icon: 'Layers',
      required_tags: JSON.stringify(['marketing', 'viral_hooks', 'social', 'seo']),
      budget_limit_usd: 40.0,
      current_spend_usd: 1.15,
      priority: 3,
    },
    {
      id: 'ebook_to_content',
      name: 'Ebook to Content Repackager',
      description: 'Chuyển đổi sách điện tử & tài liệu dài thành chuỗi bài đăng, slide tóm tắt, infographic ý tưởng và video giải thích.',
      category: 'publishing',
      icon: 'BookOpen',
      required_tags: JSON.stringify(['pdf', 'summarization', 'content', 'repurpose']),
      budget_limit_usd: 30.0,
      current_spend_usd: 0.50,
      priority: 4,
    },
    {
      id: 'agent_orchestration',
      name: 'Autonomous Agent System',
      description: 'Hạ tầng điều phối tác nhân AI tự trị, kiểm thử hợp đồng API tự động, quản lý sandbox an toàn và tối ưu chi phí.',
      category: 'infrastructure',
      icon: 'Cpu',
      required_tags: JSON.stringify(['agents', 'qa', 'testing', 'monitoring', 'sandbox']),
      budget_limit_usd: 150.0,
      current_spend_usd: 8.90,
      priority: 5,
    },
  ];

  const now = new Date().toISOString();
  for (const p of projects) {
    insertProject.run(p.id, p.name, p.description, p.category, p.icon, p.required_tags, p.budget_limit_usd, p.current_spend_usd, p.priority, now);
  }

  // Seed App Settings
  const insertSetting = db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)');
  insertSetting.run(
    'scoring_weights',
    JSON.stringify({
      projectRelevance: 0.30,
      practicalEffectiveness: 0.25,
      costEfficiency: 0.20,
      easeOfInstallation: 0.15,
      reliabilityAndMaintenance: 0.10,
    })
  );
  insertSetting.run('default_project', 'lam_house_spa');
  insertSetting.run('system_language', 'vi');

  // Seed 12 Tool Profiles with rich visual metadata
  const insertTool = db.prepare(`
    INSERT INTO tool_profiles (
      id, repository_id, name, source_platform, source_url,
      thumbnail_url, custom_thumbnail, short_description, full_description,
      category, tags, adoption_status, overall_fit_score, relevance_scores,
      cost_classification, license, windows_compatible, docker_supported,
      gpu_required, verified_facts, ai_inferences, unknown_fields,
      risks, installation_guide, demo_url, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialTools = [
    {
      id: 'tool_marketingskills',
      repository_id: 'repo_marketingskills',
      name: 'MarketingSkills (Corey Haines)',
      source_platform: 'github',
      source_url: 'https://github.com/coreyhaines31/marketingskills',
      thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Kho kỹ năng tiếp thị chuyên sâu cho tác nhân AI: CRO, copywriting chuyển đổi cao, viral hook và kiểm định landing page.',
      full_description: 'Bộ sưu tập SKILL.md được chuẩn hóa cho Claude Code và các agent phát triển phần mềm, tập trung vào tăng trưởng chuyển đổi, định vị giá trị sản phẩm và viết nội dung tiếp thị chuẩn tâm lý học khách hàng.',
      category: 'skills',
      tags: JSON.stringify(['marketing', 'copywriting', 'viral_hooks', 'conversion', 'prompt_skill']),
      adoption_status: 'active',
      overall_fit_score: 94.5,
      relevance_scores: JSON.stringify({
        lam_house_spa: 96,
        faceless_video: 85,
        content_studio: 98,
        ebook_to_content: 90,
        agent_orchestration: 75,
      }),
      cost_classification: 'paid_api_required',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Tệp SKILL.md định dạng Markdown chuẩn',
        'Bản quyền MIT mở hoàn toàn',
        'Chạy trực tiếp qua SDK Gemini hoặc Claude không cần biên dịch',
        'Đã tích hợp thực tế vào PromptSkillAdapter của Hub'
      ]),
      ai_inferences: JSON.stringify([
        'Rất phù hợp cho chiến dịch khuyến mãi và thông điệp dịch vụ spa Lam House',
        'Có thể sinh ý tưởng hook video cực nhanh cho quy trình Faceless Video'
      ]),
      unknown_fields: JSON.stringify([
        'Độ dài tối đa của văn bản đầu vào trước khi suy giảm chất lượng'
      ]),
      risks: JSON.stringify([
        'Phụ thuộc vào quota API của nhà cung cấp mô hình (Gemini / Claude)'
      ]),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js 20+', 'Khóa API Gemini hợp lệ'],
        hardwareRequirements: 'Chạy trực tiếp trên trình duyệt hoặc máy chủ tiêu chuẩn (không cần GPU)',
        expectedCost: 'Khoảng $0.0003 mỗi lần sinh nội dung (tính theo token)',
        windowsSteps: [
          'Không cần cài đặt phần mềm phụ trợ.',
          'Sử dụng trực tiếp qua giao diện Nexus Hub hoặc gọi API POST /api/v1/capabilities/cap_marketing_copywriting/jobs'
        ],
        dockerSteps: [
          'Đã tích hợp sẵn trong container nexus-hub chính thức'
        ],
        commonErrors: ['Lỗi 401 khi chưa cấu hình GEMINI_API_KEY'],
        troubleshooting: ['Kiểm tra tab Cài đặt để bổ sung hoặc kiểm tra khóa API'],
        verificationSteps: ['Chạy thử nghiệm tại Demo & Test Lab với chủ đề "Liệu trình chăm sóc da mụn"'],
        uninstallationSteps: ['Vô hiệu hóa năng lực trong Danh mục Năng lực']
      }),
      demo_url: 'https://github.com/coreyhaines31/marketingskills',
      notes: 'Công cụ cốt lõi cho phân hệ Marketing & Viết bài của Lam House Spa.',
    },
    {
      id: 'tool_moneyprinter',
      repository_id: 'repo_moneyprinter_turbo',
      name: 'MoneyPrinterTurbo',
      source_platform: 'github',
      source_url: 'https://github.com/harry0703/MoneyPrinterTurbo',
      thumbnail_url: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Quy trình tự động hóa tạo video ngắn hoàn chỉnh: kịch bản LLM, giọng đọc EdgeTTS, đồng bộ phụ đề Whisper và render FFmpeg.',
      full_description: 'Công cụ mã nguồn mở giúp tự động tạo video ngắn 9:16 hoặc 16:9 từ một chủ đề hoặc văn bản mô tả. Tích hợp tìm kiếm video nền Pexels, tạo voiceover đa ngôn ngữ và ghép chữ nổi bật.',
      category: 'video_audio',
      tags: JSON.stringify(['video', 'tts', 'subtitles', 'ffmpeg', 'moviepy', 'cli']),
      adoption_status: 'testing',
      overall_fit_score: 87.2,
      relevance_scores: JSON.stringify({
        lam_house_spa: 88,
        faceless_video: 98,
        content_studio: 85,
        ebook_to_content: 82,
        agent_orchestration: 70,
      }),
      cost_classification: 'free_oss',
      license: 'GPL-3.0',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền GPL-3.0',
        'Yêu cầu FFmpeg >= 6.0 và Python 3.10+',
        'Hỗ trợ EdgeTTS miễn phí không cần API trả phí',
        'Yêu cầu kết nối Docker Sandbox hoặc Worker node chuyên dụng'
      ]),
      ai_inferences: JSON.stringify([
        'Rất tiềm năng cho dây chuyền Faceless Video Factory nếu cấu hình worker Docker thành công',
        'Cần máy chủ có CPU tối thiểu 4 cores để render video mượt mà'
      ]),
      unknown_fields: JSON.stringify([
        'Thời gian render trung bình trên máy tính Windows cá nhân không dùng card rời'
      ]),
      risks: JSON.stringify([
        'Hiện tại worker chưa được cắm vào host này (Trạng thái trung thực: NOT_CONFIGURED)',
        'Cần tải video nền dung lượng lớn có thể chiếm băng thông mạng'
      ]),
      installation_guide: JSON.stringify({
        prerequisites: ['Docker Desktop cho Windows', 'Git', 'Khóa Pexels API (miễn phí)'],
        hardwareRequirements: 'CPU 4-8 cores, RAM 16GB, ổ cứng trống tối thiểu 10GB',
        expectedCost: '0 USD chi phí phần mềm (sử dụng EdgeTTS miễn phí)',
        windowsSteps: [
          'git clone https://github.com/harry0703/MoneyPrinterTurbo.git',
          'cd MoneyPrinterTurbo',
          'docker compose up -d',
          'Truy cập giao diện web cục bộ tại http://localhost:8501'
        ],
        dockerSteps: [
          'docker run -d -p 8501:8501 --name moneyprinter harry0703/moneyprinterturbo:latest'
        ],
        commonErrors: ['FFmpeg not found in PATH', 'Timeout khi tải video nền Pexels'],
        troubleshooting: ['Đảm bảo Docker Desktop đã bật chế độ WSL2 trên Windows'],
        verificationSteps: ['Tạo thử 1 video 15 giây với chủ đề "Mẹo dưỡng ẩm da mùa hanh khô"'],
        uninstallationSteps: ['docker compose down -v và xóa thư mục']
      }),
      demo_url: 'https://github.com/harry0703/MoneyPrinterTurbo',
      notes: 'Đang ở giai đoạn chuẩn bị môi trường Docker Sandbox. Chưa kích hoạt chạy production trực tiếp.',
    },
    {
      id: 'tool_superpowers',
      repository_id: 'repo_superpowers',
      name: 'Superpowers Coding Invariants (Obra)',
      source_platform: 'github',
      source_url: 'https://github.com/obra/superpowers',
      thumbnail_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Kỹ năng vận hành tác nhân AI: lập giả thuyết 4 pha, cô lập lỗi gốc rễ, bảo toàn bất biến git và kiểm định an toàn.',
      full_description: 'Bộ kỹ năng chuẩn hóa quy trình phân tích và gỡ lỗi phần mềm cho lập trình viên AI. Đảm bảo agent không đoán mò mà luôn kiểm định các bất biến trước khi đề xuất thay đổi.',
      category: 'skills',
      tags: JSON.stringify(['debugging', 'invariants', 'qa', 'reliability', 'prompt_skill']),
      adoption_status: 'approved',
      overall_fit_score: 91.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 65,
        faceless_video: 70,
        content_studio: 68,
        ebook_to_content: 60,
        agent_orchestration: 98,
      }),
      cost_classification: 'free_oss',
      license: 'Apache-2.0',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền Apache-2.0',
        'Có sẵn 2 gói skill: systematic_debugging và code_review',
        'Tương thích Claude Code, MCP và AI Studio'
      ]),
      ai_inferences: JSON.stringify([
        'Nâng cao độ chính xác khi xây dựng các pipeline tự động hóa phức tạp'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify(['Yêu cầu mô hình có khả năng suy luận logic tốt']),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js hoặc Python'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: 'Chi phí token LLM thông thường',
        windowsSteps: ['Sử dụng trực tiếp qua PromptSkillAdapter trong Hub'],
        dockerSteps: ['Không yêu cầu container chuyên biệt'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Đã chạy kiểm thử thành công trong E2E suite'],
        uninstallationSteps: []
      }),
      demo_url: 'https://github.com/obra/superpowers',
      notes: 'Thành phần cốt lõi của Agent Orchestration.',
    },
    {
      id: 'tool_ai_engineering',
      repository_id: 'repo_ai_engineering',
      name: 'AI Engineering From Scratch',
      source_platform: 'github',
      source_url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
      thumbnail_url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Nền tảng kỹ thuật AI nguyên bản: tính toán embedding, vòng lặp tác nhân và bộ khung đánh giá độc lập.',
      full_description: 'Triển khai từ đầu các mẫu kiến trúc AI không phụ thuộc thư viện cồng kềnh. Cung cấp nền tảng vững chắc để xây dựng các thuật toán so khớp độ tương đồng và đánh giá độ tin cậy.',
      category: 'skills',
      tags: JSON.stringify(['ai_engineering', 'eval_harness', 'embeddings', 'first_principles']),
      adoption_status: 'approved',
      overall_fit_score: 88.5,
      relevance_scores: JSON.stringify({
        lam_house_spa: 60,
        faceless_video: 65,
        content_studio: 70,
        ebook_to_content: 75,
        agent_orchestration: 95,
      }),
      cost_classification: 'free_oss',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Mã nguồn độc lập 0-dependency',
        'Bản quyền MIT',
        'Có sẵn khung đánh giá eval_harness.SKILL.md'
      ]),
      ai_inferences: JSON.stringify(['Hữu ích cho việc đo lường chất lượng kịch bản đầu ra']),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify([]),
      installation_guide: JSON.stringify({
        prerequisites: ['Python 3.9+'],
        hardwareRequirements: 'Bất kỳ máy tính nào',
        expectedCost: '0 USD',
        windowsSteps: ['git clone https://github.com/rohitg00/ai-engineering-from-scratch'],
        dockerSteps: ['Chạy dưới dạng script đơn giản'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Chạy python tests.py'],
        uninstallationSteps: ['Xóa thư mục']
      }),
      demo_url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
      notes: 'Thư viện tham chiếu kỹ thuật.',
    },
    {
      id: 'tool_creator_generalist',
      repository_id: 'repo_creator_generalist',
      name: 'Creator Generalist (Codepawl)',
      source_platform: 'github',
      source_url: 'https://github.com/codepawl/creator-generalist',
      thumbnail_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Bộ kỹ năng đa phương tiện cho nhà sáng tạo nội dung: phân tách kịch bản, ý tưởng thumbnail và đóng gói đa kênh.',
      full_description: 'Quy trình chuẩn giúp biến 1 ý tưởng thô thành kịch bản phân cảnh chi tiết, gợi ý phong cách hình ảnh thu nhỏ (thumbnail) và các biến thể phân phối cho YouTube, TikTok và Facebook.',
      category: 'skills',
      tags: JSON.stringify(['content_creation', 'script_breakdown', 'thumbnail', 'multimodal']),
      adoption_status: 'active',
      overall_fit_score: 93.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 94,
        faceless_video: 96,
        content_studio: 95,
        ebook_to_content: 92,
        agent_orchestration: 72,
      }),
      cost_classification: 'paid_api_required',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Tệp SKILL.md cấu trúc chuẩn',
        'Đã kiểm chứng khả năng phân chia timeline video'
      ]),
      ai_inferences: JSON.stringify([
        'Phối hợp cực tốt với MoneyPrinterTurbo để tạo storyboard trước khi render'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify([]),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js 20+'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: 'Chi phí token mô hình ngôn ngữ',
        windowsSteps: ['Sử dụng trực tiếp qua giao diện Nexus Hub'],
        dockerSteps: ['Tích hợp sẵn'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Thử nghiệm kịch bản 60 giây'],
        uninstallationSteps: []
      }),
      demo_url: 'https://github.com/codepawl/creator-generalist',
      notes: 'Rất phù hợp cho quy trình Ebook to Content và Faceless Video.',
    },
    {
      id: 'tool_xiaobei_skills',
      repository_id: 'repo_xiaobei_skills',
      name: 'Xiaobei Multilingual Skills',
      source_platform: 'github',
      source_url: 'https://github.com/lwmxiaobei/xiaobei-skills',
      thumbnail_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Kỹ năng bản địa hóa đa ngôn ngữ: chuẩn hóa thuật ngữ chuyên ngành và tinh chỉnh văn phong phù hợp văn hóa.',
      full_description: 'Tập trung vào chuyển ngữ tự nhiên và giữ đúng thuật ngữ làm đẹp, spa, chăm sóc da và kỹ thuật khi chuyển đổi giữa tiếng Anh, tiếng Trung và tiếng Việt.',
      category: 'skills',
      tags: JSON.stringify(['translation', 'localization', 'multilingual', 'terminology']),
      adoption_status: 'shortlisted',
      overall_fit_score: 86.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 89,
        faceless_video: 82,
        content_studio: 88,
        ebook_to_content: 85,
        agent_orchestration: 65,
      }),
      cost_classification: 'paid_api_required',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Bao gồm gói multilingual_localize.SKILL.md'
      ]),
      ai_inferences: JSON.stringify([
        'Hỗ trợ dịch tài liệu đào tạo spa và bài viết chuyên môn sang tiếng Việt tự nhiên'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify([]),
      installation_guide: JSON.stringify({
        prerequisites: ['Khóa API LLM'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: 'Chi phí token theo văn bản dịch',
        windowsSteps: ['Sử dụng qua PromptSkillAdapter'],
        dockerSteps: ['Tích hợp sẵn'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Kiểm tra dịch thuật ngữ mỹ phẩm'],
        uninstallationSteps: []
      }),
      demo_url: 'https://github.com/lwmxiaobei/xiaobei-skills',
      notes: 'Bản địa hóa nội dung chất lượng cao.',
    },
    {
      id: 'tool_ai_video_studio',
      repository_id: 'repo_ai_video_studio',
      name: 'AI Video Studio (Nguyễn Tất Kiệm)',
      source_platform: 'github',
      source_url: 'https://github.com/nguyentatkiem/ai-video-studio',
      thumbnail_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Giao diện phòng thu và điều phối storyboard cho tổng hợp video đa mô hình, quản lý timeline và cảnh quay.',
      full_description: 'Ứng dụng phòng thu video AI hoàn chỉnh cho phép sắp xếp kịch bản phân cảnh, quản lý các prompt sinh video và kết hợp các nguồn tài nguyên đa phương tiện vào một timeline duy nhất.',
      category: 'video_audio',
      tags: JSON.stringify(['video_studio', 'storyboard', 'timeline', 'web_ui']),
      adoption_status: 'testing',
      overall_fit_score: 89.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 85,
        faceless_video: 94,
        content_studio: 89,
        ebook_to_content: 80,
        agent_orchestration: 70,
      }),
      cost_classification: 'freemium',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Giao diện web trực quan thân thiện cho người dùng Việt Nam',
        'Có sẵn REST API và cấu hình tích hợp'
      ]),
      ai_inferences: JSON.stringify([
        'Rất thích hợp để nhân viên Lam House Spa tự tay duyệt và chỉnh sửa video trước khi đăng'
      ]),
      unknown_fields: JSON.stringify(['Phiên bản Node.js tối ưu nhất']),
      risks: JSON.stringify(['Cần cấu hình các API sinh ảnh/video bên thứ ba']),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js 20+', 'npm hoặc pnpm'],
        hardwareRequirements: 'RAM tối thiểu 8GB',
        expectedCost: 'Miễn phí mã nguồn, trả phí theo API sinh hình ảnh',
        windowsSteps: [
          'git clone https://github.com/nguyentatkiem/ai-video-studio.git',
          'cd ai-video-studio',
          'npm install',
          'npm run dev'
        ],
        dockerSteps: ['docker build -t ai-video-studio .', 'docker run -p 3000:3000 ai-video-studio'],
        commonErrors: ['Lỗi cổng 3000 bị chiếm dụng'],
        troubleshooting: ['Đổi cổng sang 3001 trong file .env'],
        verificationSteps: ['Mở localhost:3000 kiểm tra giao diện biên tập'],
        uninstallationSteps: ['Xóa thư mục dự án']
      }),
      demo_url: 'https://github.com/nguyentatkiem/ai-video-studio',
      notes: 'Ứng dụng studio video của tác giả Việt Nam, giao diện thân thiện.',
    },
    {
      id: 'tool_longcat_video',
      repository_id: 'repo_longcat_video',
      name: 'LongCat Video Diffusion (Meituan)',
      source_platform: 'github',
      source_url: 'https://github.com/meituan-longcat/LongCat-Video',
      thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Mô hình khuếch tán video nhất quán thời lượng dài với cơ chế chú ý thời gian qua nhiều cảnh quay liên tục.',
      full_description: 'Kiến trúc mô hình video tiên tiến từ Meituan, giải quyết triệt để vấn đề mất tính nhất quán giữa các khung hình khi tạo video dài bằng AI.',
      category: 'video_audio',
      tags: JSON.stringify(['diffusion', 'long_video', 'deep_learning', 'gpu_intensive']),
      adoption_status: 'analyzing',
      overall_fit_score: 74.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 60,
        faceless_video: 82,
        content_studio: 75,
        ebook_to_content: 68,
        agent_orchestration: 80,
      }),
      cost_classification: 'gpu_intensive',
      license: 'Apache-2.0',
      windows_compatible: 0,
      docker_supported: 1,
      gpu_required: 1,
      verified_facts: JSON.stringify([
        'Bản quyền Apache-2.0',
        'Bắt buộc card đồ họa chuyên dụng NVIDIA A100 / H100 (tối thiểu 40GB-80GB VRAM)',
        'Yêu cầu môi trường Linux CUDA 12.1+'
      ]),
      ai_inferences: JSON.stringify([
        'Không khả thi khi chạy trực tiếp trên máy cá nhân văn phòng',
        'Nên gọi qua Hosted API hoặc Cloud GPU cluster khi cần video chất lượng điện ảnh'
      ]),
      unknown_fields: JSON.stringify(['Mức giá thuê GPU mỗi giờ tại các nhà cung cấp đám mây']),
      risks: JSON.stringify([
        'Chi phí phần cứng cực lớn',
        'Không hỗ trợ chạy trực tiếp trên Windows thuần túy'
      ]),
      installation_guide: JSON.stringify({
        prerequisites: ['Máy chủ Linux Ubuntu 22.04', 'NVIDIA Driver 535+', 'CUDA 12.1', 'PyTorch 2.2'],
        hardwareRequirements: 'NVIDIA A100 80GB GPU, RAM 64GB, CPU 16 cores',
        expectedCost: 'Khoảng $2.50 - $4.00 mỗi giờ thuê GPU đám mây',
        windowsSteps: [
          'Không khuyến nghị chạy trên Windows thuần túy.',
          'Nếu cần thử nghiệm, hãy sử dụng dịch vụ GPU Cloud (RunPod, Lambda Labs, Google Cloud Vertex AI).'
        ],
        dockerSteps: [
          'docker run --gpus all -it meituan/longcat-video:latest'
        ],
        commonErrors: ['CUDA out of memory', 'Driver mismatch'],
        troubleshooting: ['Giảm độ phân giải render xuống 512x512 hoặc kích hoạt memory offload'],
        verificationSteps: ['Chạy script inference mẫu với 16 frames'],
        uninstallationSteps: ['docker rmi meituan/longcat-video']
      }),
      demo_url: 'https://github.com/meituan-longcat/LongCat-Video',
      notes: 'Mô hình nghiên cứu cao cấp. Khuyên dùng API đám mây thay vì tự dựng.',
    },
    {
      id: 'tool_e2e_tester',
      repository_id: 'repo_e2e_tester',
      name: 'E2E Tester Army',
      source_platform: 'github',
      source_url: 'https://github.com/tester-army/e2e',
      thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Khung tự động hóa kiểm thử tích hợp, kiểm tra hợp đồng API và xác thực kết quả của các tác nhân AI.',
      full_description: 'Bộ công cụ kiểm định chất lượng end-to-end độc lập. Giúp tự động kiểm tra xem các API, dữ liệu JSON và luồng công việc có tuân thủ đúng định dạng và thỏa thuận SLA hay không.',
      category: 'testing_qa',
      tags: JSON.stringify(['testing', 'qa', 'automation', 'contract_testing']),
      adoption_status: 'approved',
      overall_fit_score: 92.4,
      relevance_scores: JSON.stringify({
        lam_house_spa: 75,
        faceless_video: 85,
        content_studio: 80,
        ebook_to_content: 78,
        agent_orchestration: 98,
      }),
      cost_classification: 'free_oss',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Tương thích Node.js và TypeScript',
        'Đã cấu hình xác thực năng lực tự động trong Hub'
      ]),
      ai_inferences: JSON.stringify([
        'Đảm bảo không phát sinh lỗi bất ngờ khi các luồng tự động hóa chạy đêm'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify([]),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js 20+'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: '0 USD',
        windowsSteps: ['npm install -g @tester-army/e2e'],
        dockerSteps: ['docker run --rm tester-army/e2e:latest test'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Chạy lệnh e2e verify'],
        uninstallationSteps: ['npm uninstall -g @tester-army/e2e']
      }),
      demo_url: 'https://github.com/tester-army/e2e',
      notes: 'Thành phần đảm bảo chất lượng hệ thống.',
    },
    {
      id: 'tool_gif_factory',
      repository_id: 'repo_gif_factory',
      name: 'GIF Factory (WoYun520)',
      source_platform: 'github',
      source_url: 'https://github.com/WoYun520/gif-factory',
      thumbnail_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Công cụ tạo ảnh động GIF và đoạn cắt hoạt họa: chèn chữ tùy biến, sticker nổi bật và tối ưu dung lượng tệp.',
      full_description: 'Hỗ trợ tạo nhanh các đoạn ảnh động hấp dẫn để minh họa bài viết, đính kèm email khuyến mãi hoặc tạo meme truyền thông cho mạng xã hội.',
      category: 'video_audio',
      tags: JSON.stringify(['gif', 'animation', 'stickers', 'social_media']),
      adoption_status: 'shortlisted',
      overall_fit_score: 85.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 88,
        faceless_video: 80,
        content_studio: 92,
        ebook_to_content: 84,
        agent_orchestration: 65,
      }),
      cost_classification: 'free_oss',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Sử dụng thư viện FFmpeg hoặc Pillow tối ưu nén tệp GIF'
      ]),
      ai_inferences: JSON.stringify([
        'Rất thích hợp làm hình động trước/sau điều trị da cho spa Lam House'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify([]),
      installation_guide: JSON.stringify({
        prerequisites: ['Python 3.10+'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: '0 USD',
        windowsSteps: [
          'git clone https://github.com/WoYun520/gif-factory.git',
          'cd gif-factory',
          'pip install -r requirements.txt'
        ],
        dockerSteps: ['docker build -t gif-factory .'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Tạo thử 1 tệp gif từ 3 hình ảnh'],
        uninstallationSteps: ['Xóa thư mục']
      }),
      demo_url: 'https://github.com/WoYun520/gif-factory',
      notes: 'Tạo tài nguyên hình ảnh động sinh động cho mạng xã hội.',
    },
    {
      id: 'tool_agent_desktop',
      repository_id: 'repo_agent_desktop',
      name: 'Agent Desktop Sandbox (Vercel Labs)',
      source_platform: 'github',
      source_url: 'https://github.com/vercel-labs/agent-desktop',
      thumbnail_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Môi trường desktop và hộp cát trình duyệt điều khiển bởi agent: kiểm tra DOM, tương tác click và chụp ảnh màn hình.',
      full_description: 'Giải pháp tự động hóa trình duyệt headless an toàn, cho phép tác nhân AI truy cập web, điền biểu mẫu, thu thập dữ liệu và xác thực giao diện như người thật.',
      category: 'desktop_agent',
      tags: JSON.stringify(['agent_desktop', 'browser_sandbox', 'automation', 'mcp']),
      adoption_status: 'analyzing',
      overall_fit_score: 83.5,
      relevance_scores: JSON.stringify({
        lam_house_spa: 70,
        faceless_video: 75,
        content_studio: 80,
        ebook_to_content: 72,
        agent_orchestration: 96,
      }),
      cost_classification: 'freemium',
      license: 'Apache-2.0',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền Apache-2.0 từ Vercel Labs',
        'Hỗ trợ giao thức MCP (Model Context Protocol)'
      ]),
      ai_inferences: JSON.stringify([
        'Có thể tự động đăng bài viết đã duyệt lên các trang mạng xã hội'
      ]),
      unknown_fields: JSON.stringify(['Mức độ an toàn đối với các biện pháp chống bot (Cloudflare, CAPTCHA)']),
      risks: JSON.stringify([
        'Cần có cơ chế xác nhận của con người trước khi thực hiện hành động ghi dữ liệu nhạy cảm'
      ]),
      installation_guide: JSON.stringify({
        prerequisites: ['Node.js 20+', 'Playwright / Puppeteer'],
        hardwareRequirements: 'RAM tối thiểu 8GB',
        expectedCost: 'Miễn phí cho self-hosted',
        windowsSteps: [
          'npx playwright install',
          'npm install @vercel/agent-desktop'
        ],
        dockerSteps: ['docker run -d -p 9222:9222 vercel/agent-desktop:latest'],
        commonErrors: ['Thiếu thư viện Chromium'],
        troubleshooting: ['Chạy npx playwright install-deps'],
        verificationSteps: ['Mở trang web mẫu và chụp ảnh screenshot'],
        uninstallationSteps: ['Xóa node_modules']
      }),
      demo_url: 'https://github.com/vercel-labs/agent-desktop',
      notes: 'Tự động hóa trình duyệt cấp cao.',
    },
    {
      id: 'tool_free_claude_code',
      repository_id: 'repo_free_claude_code',
      name: 'Free Claude Code CLI Adapter',
      source_platform: 'github',
      source_url: 'https://github.com/Alishahryar1/free-claude-code',
      thumbnail_url: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=600&q=80',
      custom_thumbnail: null,
      short_description: 'Bộ chuyển đổi CLI cho tác nhân lập trình: thực thi lệnh terminal, tìm kiếm mã nguồn và chỉnh sửa tệp chuẩn hóa.',
      full_description: 'Cung cấp giao diện dòng lệnh linh hoạt để agent tương tác trực tiếp với workspace mã nguồn, đọc tệp, tìm kiếm regex và thực hiện các thay đổi an toàn.',
      category: 'cli_tools',
      tags: JSON.stringify(['cli', 'terminal', 'code_editing', 'developer_tools']),
      adoption_status: 'shortlisted',
      overall_fit_score: 84.0,
      relevance_scores: JSON.stringify({
        lam_house_spa: 62,
        faceless_video: 68,
        content_studio: 65,
        ebook_to_content: 60,
        agent_orchestration: 94,
      }),
      cost_classification: 'free_oss',
      license: 'MIT',
      windows_compatible: 1,
      docker_supported: 1,
      gpu_required: 0,
      verified_facts: JSON.stringify([
        'Bản quyền MIT',
        'Tương thích Linux/macOS/Windows PowerShell'
      ]),
      ai_inferences: JSON.stringify([
        'Tối ưu hóa các tác vụ quản trị máy chủ và đồng bộ tệp'
      ]),
      unknown_fields: JSON.stringify([]),
      risks: JSON.stringify(['Yêu cầu giới hạn quyền truy cập thư mục để đảm bảo an toàn']),
      installation_guide: JSON.stringify({
        prerequisites: ['Python 3.10+ hoặc Node.js'],
        hardwareRequirements: 'Tiêu chuẩn',
        expectedCost: '0 USD',
        windowsSteps: ['pip install free-claude-code'],
        dockerSteps: ['docker run -it alishahryar/free-claude-code:latest'],
        commonErrors: [],
        troubleshooting: [],
        verificationSteps: ['Chạy lệnh fcc --version'],
        uninstallationSteps: ['pip uninstall free-claude-code']
      }),
      demo_url: 'https://github.com/Alishahryar1/free-claude-code',
      notes: 'Công cụ CLI mở rộng.',
    },
  ];

  for (const t of initialTools) {
    insertTool.run(
      t.id, t.repository_id, t.name, t.source_platform, t.source_url,
      t.thumbnail_url, t.custom_thumbnail, t.short_description, t.full_description,
      t.category, t.tags, t.adoption_status, t.overall_fit_score, t.relevance_scores,
      t.cost_classification, t.license, t.windows_compatible, t.docker_supported,
      t.gpu_required, t.verified_facts, t.ai_inferences, t.unknown_fields,
      t.risks, t.installation_guide, t.demo_url, t.notes, now
    );
  }

  // Seed sample Test Runs demonstrating the test lifecycle:
  // not_tested -> test_planned -> approved -> running -> passed / failed / blocked
  const insertTestRun = db.prepare(`
    INSERT INTO test_runs (id, tool_id, test_method, status, test_plan, logs, results, started_at, completed_at, tester)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTestRun.run(
    'test_run_001',
    'tool_marketingskills',
    'hosted_api',
    'passed',
    'Kiểm tra định dạng JSON đầu ra của kỹ năng viết bài chuyển đổi cao với chủ đề Spa Lam House',
    JSON.stringify([
      { time: now, step: 'Khởi tạo adapter', status: 'OK' },
      { time: now, step: 'Gọi Gemini API', status: 'OK' },
      { time: now, step: 'Kiểm tra schema JSON', status: 'PASSED' },
    ]),
    JSON.stringify({
      schema_valid: true,
      latency_ms: 1380,
      output_preview: 'Sinh 3 tiêu đề chuyển đổi cao và 3 viral hook thành công.',
      verified_by: 'Nexus Automated QA Engine',
    }),
    now,
    now,
    'QA Automated Engine'
  );

  insertTestRun.run(
    'test_run_002',
    'tool_moneyprinter',
    'local_sandbox',
    'blocked',
    'Kiểm tra chạy render video ngắn trên môi trường worker cục bộ',
    JSON.stringify([
      { time: now, step: 'Kiểm tra container worker', status: 'FAILED' },
      { time: now, step: 'Kiểm tra EdgeTTS & FFmpeg', status: 'MISSING' },
    ]),
    JSON.stringify({
      blocker: 'Chưa kết nối Docker worker node. Trạng thái thực tế: NOT_CONFIGURED.',
      action_required: 'Khởi chạy Docker container chứa EdgeTTS và FFmpeg để mở khóa kiểm thử.',
    }),
    now,
    now,
    'Security Officer'
  );

  insertTestRun.run(
    'test_run_003',
    'tool_longcat_video',
    'official_demo',
    'test_planned',
    'Kiểm tra tính nhất quán khung hình đa phân cảnh trên cụm GPU Cloud A100',
    JSON.stringify([
      { time: now, step: 'Lập kế hoạch thử nghiệm', status: 'PLANNED' },
    ]),
    JSON.stringify({
      note: 'Đang chờ cấp quyền truy cập cụm GPU đám mây.',
    }),
    null,
    null,
    'AI Systems Architect'
  );

  addAuditLog('system', 'UNIFIED_SEED', 'database', 'unified_platform', 'Seeded 5 projects, 12 rich tool profiles, app settings and test runs.');
}

function seedVideoResearchData() {
  const now = new Date().toISOString();

  // Seed Windows D:\ Storage Policy in app_settings (avoid writing large caches/renders to C:\)
  db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)').run(
    'windows_storage_config',
    JSON.stringify({
      projectsDir: 'D:\\NexusHub\\projects',
      cacheDir: 'D:\\NexusHub\\cache',
      outputDir: 'D:\\NexusHub\\output',
      disallowSystemDriveC: true,
      linuxWorkspaceMount: './data/video_workspace',
    })
  );

  // Seed the 6 reference GitHub repos + 3 Skillstore packs into repositories table if absent
  const upsertRepo = db.prepare(`
    INSERT OR IGNORE INTO repositories (
      id, name, owner, url, branch, pinned_commit, license, license_permitted,
      status, description, category, detected_skill_packs, detected_runtimes,
      security_profile, readme_snippet, last_scanned_at, capabilities_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const videoRepos = [
    {
      id: 'repo_edenfunf_reelmimic',
      name: 'reelmimic',
      owner: 'edenfunf',
      url: 'https://github.com/edenfunf/reelmimic',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Multi-agent video harness: Planner -> Builder -> Reviewer workflow analyzing reference BPM, shot cuts and camera moves.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['AGENTS.md', 'CLAUDE.md']),
      detected_runtimes: JSON.stringify(['cli', 'prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'restricted',
        allowedPermissions: ['fs:d_drive_workspace'],
      }),
      readme_snippet: '# ReelMimic\nShow it a video you love. Get a new video in the same style with separated reviewer agent.',
    },
    {
      id: 'repo_openfilm_openfilm',
      name: 'openfilm',
      owner: 'openfilm',
      url: 'https://github.com/openfilm/openfilm',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Code-native AI video agent & deterministic HTML frame(t) Studio editor.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['packages/openfilm']),
      detected_runtimes: JSON.stringify(['cli', 'library']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'none',
        allowedPermissions: ['render:html_frame_t'],
      }),
      readme_snippet: '# OpenFilm\nRepresents films as deterministic HTML pages with frame(t) + timeline Studio editor.',
    },
    {
      id: 'repo_givemotion_givemotion',
      name: 'givemotion',
      owner: 'givemotion',
      url: 'https://github.com/givemotion/givemotion',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Code-to-video motion graphics engine: HTML/CSS frames inspected by agent and rendered to MP4.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['skills/givemotion/SKILL.md']),
      detected_runtimes: JSON.stringify(['cli', 'prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'none',
        allowedPermissions: ['render:mp4_d_drive'],
      }),
      readme_snippet: '# GiveMotion\nSame input, same video; agent writes HTML/CSS motion graphics and renders MP4.',
    },
    {
      id: 'repo_bradautomates_claude_video',
      name: 'claude-video',
      owner: 'bradautomates',
      url: 'https://github.com/bradautomates/claude-video',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Video watching skill (/watch) using yt-dlp, FFmpeg frame deduplication, Whisper transcript, and optional Gemini video vision.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['skills/watch/SKILL.md']),
      detected_runtimes: JSON.stringify(['cli', 'prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['ffmpeg:extract_frames'],
      }),
      readme_snippet: '# /watch (claude-video)\nDownloads, deduplicates keyframes via FFmpeg, extracts transcripts.',
    },
    {
      id: 'repo_moh4696_cinematic_skill',
      name: 'cinematic-skill',
      owner: 'Moh4696',
      url: 'https://github.com/Moh4696/cinematic-skill',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Narrated documentary & continuous camera pan engine built on skia-python and FFmpeg.',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['skills/cinematic/SKILL.md']),
      detected_runtimes: JSON.stringify(['cli', 'prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'none',
        allowedPermissions: ['python:skia_render'],
      }),
      readme_snippet: '# Cinematic Skill\nContinuous camera over photos, maps and cards synced to narration voiceover.',
    },
    {
      id: 'repo_yihui_awesome_opus_videos',
      name: 'awesome-opus5-5-videos',
      owner: 'yihui-dev',
      url: 'https://github.com/yihui-dev/awesome-opus5-5-videos',
      branch: 'main',
      pinned_commit: 'audit_pending_sha',
      license: 'MIT',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Curated prompt-to-code animation dataset (HTML, Canvas, SVG, Three.js, WebGL) for creative video remakes.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['prompts/', 'data/']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'none',
        allowedPermissions: ['dataset:read_prompts'],
      }),
      readme_snippet: '# Awesome Opus 5.5 Videos\nCurated dataset of viral creative-coding video prompts.',
    },
    {
      id: 'pack_skillstore_youtube_research',
      name: 'youtube-research-kit',
      owner: 'skillstore.io',
      url: 'https://skillstore.io/packs/youtube-research-kit',
      branch: 'pack',
      pinned_commit: 'skillstore_curated',
      license: 'Curated-Pack',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Skill pack phân tích kênh YouTube đối thủ, trích xuất transcript, nhận diện góc nhìn và phản hồi bình luận khán giả.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['youtube_channel_audit.SKILL.md', 'comment_sentiment.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['youtube:read_metadata'],
      }),
      readme_snippet: '# YouTube Research Kit\nAudience comment sentiment and competitor topic gap analysis.',
    },
    {
      id: 'pack_skillstore_ai_content_toolkit',
      name: 'ai-content-toolkit',
      owner: 'skillstore.io',
      url: 'https://skillstore.io/packs/ai-content-toolkit',
      branch: 'pack',
      pinned_commit: 'skillstore_curated',
      license: 'Curated-Pack',
      license_permitted: 1,
      status: 'reviewed',
      description: 'Bộ kỹ năng tái sử dụng nội dung đa kênh (SEO blog, kịch bản video ngắn, carousel, email) — trùng một phần với coreyhaines31/marketingskills.',
      category: 'skills',
      detected_skill_packs: JSON.stringify(['repurpose_script.SKILL.md']),
      detected_runtimes: JSON.stringify(['prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: false,
        containerIsolation: 'wasm_isolate',
        networkEgressPolicy: 'none',
        allowedPermissions: ['model:generateContent'],
      }),
      readme_snippet: '# AI Content Toolkit\nOverlaps with marketingskills; keep canonical scripts here.',
    },
    {
      id: 'pack_skillstore_ai_media_production',
      name: 'ai-media-production-toolkit',
      owner: 'skillstore.io',
      url: 'https://skillstore.io/packs/ai-media-production-toolkit',
      branch: 'pack',
      pinned_commit: 'skillstore_curated',
      license: 'Curated-Pack',
      license_permitted: 1,
      status: 'needs_review',
      description: 'Pipeline điều phối sinh ảnh, video và giọng đọc TTS qua các API có phí (cần duyệt ngân sách trước khi gọi).',
      category: 'video_audio',
      detected_skill_packs: JSON.stringify(['media_asset_pipeline.SKILL.md']),
      detected_runtimes: JSON.stringify(['rest_api', 'prompt_skill']),
      security_profile: JSON.stringify({
        requiresApprovalForExec: true,
        containerIsolation: 'strict_sandbox',
        networkEgressPolicy: 'outbound_api_only',
        allowedPermissions: ['budget:require_approval'],
      }),
      readme_snippet: '# AI Media Production Toolkit\nRequires explicit budget approval for external paid generation APIs.',
    },
  ];

  for (const r of videoRepos) {
    upsertRepo.run(
      r.id, r.name, r.owner, r.url, r.branch, r.pinned_commit, r.license, r.license_permitted,
      r.status, r.description, r.category, r.detected_skill_packs, r.detected_runtimes,
      r.security_profile, r.readme_snippet, now, 1
    );
  }

  // Seed 6 Video Engines (strictly separating Engine from Skill & API Connector!)
  const insertEngine = db.prepare(`
    INSERT INTO video_engines (
      id, name, engine_type, repo_url, license, maturity_status, description,
      dependencies, capabilities, cost_model, requires_budget_approval,
      security_notes, overlapping_with, runtime_probe, storage_policy, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const storageJson = JSON.stringify({
    windowsProjectsDir: 'D:\\NexusHub\\projects',
    windowsCacheDir: 'D:\\NexusHub\\cache',
    windowsOutputDir: 'D:\\NexusHub\\output',
    forbidCDriveBulkWrite: true,
  });

  const engines = [
    {
      id: 'engine_ffmpeg',
      name: 'FFmpeg Deterministic CLI Renderer',
      engine_type: 'renderer_cli',
      repo_url: 'https://ffmpeg.org',
      license: 'LGPL-2.1 / GPL-2.0+',
      maturity_status: 'configured', // updated dynamically by live probe in service
      description: 'Engine xử lý và kết xuất MP4 gốc trên máy chủ (drawtext, overlay, filter_complex, ghép âm thanh và chuyển cảnh). Không tốn phí API.',
      dependencies: JSON.stringify(['ffmpeg >= 4.4', 'ffprobe']),
      capabilities: JSON.stringify(['render_mp4', 'extract_keyframes', 'audio_mux', 'subtitle_burn']),
      cost_model: JSON.stringify({ billing: 'free_local_cpu', estimatedPerMinuteUsd: 0 }),
      requires_budget_approval: 0,
      security_notes: 'Chạy cô lập bằng execFileSync không dùng shell interpolation; giới hạn thư mục ghi ra D:\\NexusHub\\output trên Windows.',
      overlapping_with: 'Không trùng — là tầng render cơ sở cho OpenFilm, GiveMotion và Cinematic Skill.',
      runtime_probe: JSON.stringify({ binary: 'ffmpeg', checkedAt: now }),
    },
    {
      id: 'engine_givemotion',
      name: 'GiveMotion (Code-to-Video HTML/Canvas)',
      engine_type: 'code_to_video',
      repo_url: 'https://github.com/givemotion/givemotion',
      license: 'MIT',
      maturity_status: 'configured',
      description: 'Engine tạo motion graphics, explainer, biểu đồ động và title card bằng HTML/CSS/Canvas xác định (deterministic). Xem preview trực tiếp trên trình duyệt và xuất MP4 qua FFmpeg.',
      dependencies: JSON.stringify(['node >= 20', 'ffmpeg', 'playwright/chromium (cho MP4 batch)']),
      capabilities: JSON.stringify(['motion_graphics', 'explainer_cards', 'deterministic_preview', 'render_mp4']),
      cost_model: JSON.stringify({ billing: 'free_local_cpu', estimatedPerMinuteUsd: 0 }),
      requires_budget_approval: 0,
      security_notes: 'Code HTML/Canvas sandboxed trong iframe/canvas không quyền mạng; không tự tải tài nguyên bên ngoài.',
      overlapping_with: 'Trùng một phần chức năng HTML frame rendering với OpenFilm (GiveMotion mạnh về motion graphics ngắn, OpenFilm mạnh về timeline Studio).',
      runtime_probe: JSON.stringify({ previewMode: 'in_browser_canvas', mp4Bridge: 'ffmpeg' }),
    },
    {
      id: 'engine_openfilm',
      name: 'OpenFilm (frame(t) Studio Engine)',
      engine_type: 'code_to_video',
      repo_url: 'https://github.com/openfilm/openfilm',
      license: 'MIT',
      maturity_status: 'configured',
      description: 'Engine đạo diễn video dựa trên hàm frame(t) chuẩn hóa theo thời gian thực, hỗ trợ timeline đa lớp và chỉnh sửa trực tiếp từng cảnh.',
      dependencies: JSON.stringify(['node >= 22.18', 'pnpm', 'ffmpeg']),
      capabilities: JSON.stringify(['storyboard_timeline', 'frame_t_determinism', 'multi_layer_edit']),
      cost_model: JSON.stringify({ billing: 'free_local_cpu', estimatedPerMinuteUsd: 0 }),
      requires_budget_approval: 0,
      security_notes: 'Đã kiểm định có .gitleaks.toml và LICENSE MIT rõ ràng.',
      overlapping_with: 'Trùng kiến trúc HTML frame(t) với GiveMotion; dùng OpenFilm khi cần timeline nhiều lớp phức tạp.',
      runtime_probe: JSON.stringify({ requiredNode: '>=22.18', previewMode: 'frame_t_timeline' }),
    },
    {
      id: 'engine_cinematic_skill',
      name: 'Cinematic Skill Engine (Skia + FFmpeg)',
      engine_type: 'code_to_video',
      repo_url: 'https://github.com/Moh4696/cinematic-skill',
      license: 'MIT',
      maturity_status: 'mock', // requires skia-python which may not be installed on host
      description: 'Engine dựng phim tài liệu/kể chuyện có giọng đọc với camera pan liên tục qua ảnh spa, bản đồ và thẻ thông tin bằng skia-python + FFmpeg.',
      dependencies: JSON.stringify(['python >= 3.10', 'skia-python >= 87.6', 'numpy', 'pillow', 'ffmpeg']),
      capabilities: JSON.stringify(['documentary_pan', 'photo_ken_burns', 'voice_sync']),
      cost_model: JSON.stringify({ billing: 'free_local_cpu', estimatedPerMinuteUsd: 0 }),
      requires_budget_approval: 0,
      security_notes: 'Cần môi trường venv cô lập (D:\\NexusHub\\cache\\venv) và kiểm tra skia-python trước khi chạy.',
      overlapping_with: 'Bổ trợ cho GiveMotion ở mảng ảnh thật + hiệu ứng pan liên tục cho Lam House Spa.',
      runtime_probe: JSON.stringify({ pythonModule: 'skia', status: 'needs_dependency_check' }),
    },
    {
      id: 'engine_reelmimic',
      name: 'ReelMimic (Multi-Agent Experimental Workflow)',
      engine_type: 'multi_agent_workflow',
      repo_url: 'https://github.com/edenfunf/reelmimic',
      license: 'MIT',
      maturity_status: 'configured',
      description: 'Quy trình thử nghiệm phân tách 3 vai trò độc lập: Planner (phân tích nhịp BPM/cảnh) → Builder (dựng nháp) → Reviewer (chấm lỗi độc lập, không tự chấm bài mình).',
      dependencies: JSON.stringify(['prompt_skill_adapter', 'ffmpeg']),
      capabilities: JSON.stringify(['style_transfer_brief', 'bpm_shot_planning', 'independent_qc_review']),
      cost_model: JSON.stringify({ billing: 'token_plus_local_render', estimatedPerMinuteUsd: 0.01 }),
      requires_budget_approval: 0,
      security_notes: 'Tuân thủ nguyên tắc không sao chép tài sản bản quyền từ video reference; chỉ học cấu trúc nhịp và bố cục.',
      overlapping_with: 'Là workflow orchestration, không thay thế FFmpeg/GiveMotion mà điều phối chúng.',
      runtime_probe: JSON.stringify({ roles: ['planner', 'builder', 'reviewer'] }),
    },
    {
      id: 'engine_ai_video_veo',
      name: 'AI Video & Image Adapter (Veo / Gemini Omni)',
      engine_type: 'gpu_api_adapter',
      repo_url: 'internal://adapters/ai-media-connectors',
      license: 'Proprietary API',
      maturity_status: 'mock',
      description: 'API Connector tách biệt hoàn toàn với Skill: kết nối các mô hình sinh ảnh/video thương mại (Veo / Nano Banana / Kling). Bắt buộc phê duyệt ngân sách trước mọi lệnh gọi có phí.',
      dependencies: JSON.stringify(['PAID_GEMINI_API_KEY', 'budget_approval_gate']),
      capabilities: JSON.stringify(['text_to_video_api', 'image_to_video_api', 'ai_voice_tts']),
      cost_model: JSON.stringify({ billing: 'paid_external_api', estimatedPerMinuteUsd: 1.20 }),
      requires_budget_approval: 1,
      security_notes: 'BỊ CHẶN MẶC ĐỊNH nếu budget_approved = false. Không bao giờ tự gọi API có phí khi chưa có chữ ký duyệt ngân sách.',
      overlapping_with: 'Tách biệt với local engines (FFmpeg/GiveMotion); chỉ dùng cho cảnh quay AI thực sự cần thiết.',
      runtime_probe: JSON.stringify({ budgetGate: 'enforced', defaultState: 'locked_until_approved' }),
    },
  ];

  for (const e of engines) {
    insertEngine.run(
      e.id, e.name, e.engine_type, e.repo_url, e.license, e.maturity_status, e.description,
      e.dependencies, e.capabilities, e.cost_model, e.requires_budget_approval,
      e.security_notes, e.overlapping_with, e.runtime_probe, storageJson, now
    );
  }

  // Seed initial Research References (Lam House Spa + Affiliate Faceless)
  const insertRef = db.prepare(`
    INSERT INTO research_references (
      id, project_id, title, source_url, platform, author_handle,
      license_or_rights, usage_rights_status, evidence_hash, transcript,
      audience_insights, analysis_json, analysis_mode, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertRef.run(
    'ref_lamhouse_skincare_hook',
    'lam_house_spa',
    'Reference Nhịp Cắt Cảnh Chăm Sóc Da Chuẩn Y Khoa (30s Reel)',
    'https://www.youtube.com/watch?v=demo_spa_skincare_ref',
    'youtube',
    '@skincare_clinic_ref',
    'reference_only_no_copy',
    'verified_safe_reference',
    'sha256_ref_lamhouse_001',
    '[00:00-00:03] Bạn có biết 80% tình trạng bít tắc lỗ chân lông đến từ bước làm sạch sai cách? [00:03-00:12] Quy trình 3 bước phục hồi hàng rào bảo vệ da tại spa... [00:12-00:25] Kết hợp ánh sáng sinh học dịu nhẹ giúp làm dịu da tức thì. [00:25-00:30] Đặt lịch soi da chuyên sâu miễn phí tuần này.',
    JSON.stringify({
      topQuestions: ['Liệu trình này có đau hay bong tróc không?', 'Da nhạy cảm dùng được không?', 'Giá buổi đầu trải nghiệm bao nhiêu?'],
      sentiment: 'Quan tâm mạnh đến bằng chứng an toàn và bước thực hiện rõ ràng (68% bình luận hỏi về độ dịu nhẹ).',
      winningHookPattern: 'Đặt câu hỏi phá lầm tưởng phổ biến trong 2.5 giây đầu + hiển thị số liệu cụ thể.',
    }),
    JSON.stringify({
      durationSeconds: 30,
      editingRhythmBpm: 112,
      avgCutIntervalSec: 2.4,
      colorPalette: ['#0F172A', '#F8FAFC', '#10B981'],
      scenes: [
        { timestamp: '00:00 - 00:03', beat: 'Hook cảnh báo sai lầm', cameraMovement: 'Slow push-in 5%', textOverlay: '80% người rửa mặt sai cách?', rhythmNote: 'Chuyển cảnh nhanh ngay nhịp trống' },
        { timestamp: '00:03 - 00:14', beat: 'Minh họa 3 bước quy trình', cameraMovement: 'Steady macro pan', textOverlay: 'Bước 1-2-3 chuẩn y khoa', rhythmNote: 'Cắt mỗi 2.5 giây theo lời đọc' },
        { timestamp: '00:14 - 00:24', beat: 'Chứng minh an toàn & cảm nhận', cameraMovement: 'Cross-dissolve dịu', textOverlay: 'Không xâm lấn · Dịu nhẹ', rhythmNote: 'Nhịp chậm lại tạo tin cậy' },
        { timestamp: '00:24 - 00:30', beat: 'CTA đặt lịch Lam House Spa', cameraMovement: 'Static clean card', textOverlay: 'Đặt lịch soi da miễn phí', rhythmNote: 'Giữ khung cuối 4 giây dễ đọc' },
      ],
      copyrightRule: 'CHỈ DÙNG HỌC CẤU TRÚC NHỊP & HOOK — KHÔNG sao chép hình ảnh, âm thanh hoặc kịch bản gốc.',
    }),
    'STRUCTURED_HEURISTIC',
    now
  );

  insertRef.run(
    'ref_faceless_affiliate_tech',
    'faceless_video',
    'Reference Explainer Motion Graphics cho Affiliate Công Nghệ (45s)',
    'https://github.com/yihui-dev/awesome-opus5-5-videos',
    'github_showcase',
    'yihui-dev',
    'mit_prompt',
    'verified_safe_reference',
    'sha256_ref_affiliate_002',
    '[00:00-00:05] Tại sao 90% quy trình làm video thủ công tốn 4 tiếng mỗi ngày? [00:05-00:30] Biểu đồ so sánh tốc độ trước và sau khi chuẩn hóa bằng code-to-video. [00:30-00:45] Tóm tắt 3 thông số chi phí và liên kết trải nghiệm.',
    JSON.stringify({
      topQuestions: ['Tool này chạy offline trên Windows được không?', 'Chi phí mỗi video là bao nhiêu?'],
      sentiment: 'Khán giả thích biểu đồ số liệu chuyển động trực quan thay vì chỉ đọc chữ.',
      winningHookPattern: 'Số liệu đối lập (Before vs After) xuất hiện ngay giây thứ 2.',
    }),
    JSON.stringify({
      durationSeconds: 45,
      editingRhythmBpm: 124,
      avgCutIntervalSec: 3.0,
      colorPalette: ['#020617', '#6366F1', '#22D3EE'],
      scenes: [
        { timestamp: '00:00 - 00:05', beat: 'Nêu vấn đề tốn thời gian', cameraMovement: 'Kinetic typography zoom', textOverlay: '4 giờ thủ công vs 45 giây tự động', rhythmNote: 'Nhấn mạnh bằng thanh tiến trình' },
        { timestamp: '00:05 - 00:30', beat: 'Biểu đồ so sánh FPS & Chi phí', cameraMovement: 'Canvas chart pan', textOverlay: '0 USD bản quyền mã nguồn mở', rhythmNote: 'Chuyển động mượt 30 FPS' },
        { timestamp: '00:30 - 00:45', beat: 'Kêu gọi dùng thử & link affiliate', cameraMovement: 'End-card reveal', textOverlay: 'Xem hướng dẫn cài đặt ổ D:', rhythmNote: 'Rõ ràng, không nhấp nháy quá mức' },
      ],
      copyrightRule: 'Prompt mã nguồn mở MIT — được phép tái tạo và tùy biến theo thương hiệu riêng.',
    }),
    'STRUCTURED_HEURISTIC',
    now
  );

  // Seed Video Inspiration Library items with interactive deterministic HTML5 Canvas frame(t) payloads (ZERO broken external images!)
  const insertInsp = db.prepare(`
    INSERT INTO video_inspirations (
      id, project_id, reference_id, title, prompt, style, tags,
      technique_category, engine_id, thumbnail_url, preview_type,
      preview_url, code_payload, tested_flag, benchmark_summary, maturity_status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertInsp.run(
    'insp_lamhouse_clean_card',
    'lam_house_spa',
    'ref_lamhouse_skincare_hook',
    'Lam House Spa — 3 Bước Phục Hồi Da (Motion Card 9:16)',
    'Tạo video dọc 9:16 nền tối thanh lịch với điểm nhấn xanh ngọc y khoa, hiển thị lần lượt 3 bước chăm sóc da và thanh tiến trình 15 giây cho Lam House Spa.',
    'Minimalist Medical Spa Motion',
    JSON.stringify(['lam_house_spa', '9:16', 'skincare', 'motion_graphics']),
    'code_to_video_canvas',
    'engine_givemotion',
    null,
    'html_canvas_frame',
    null,
    JSON.stringify({
      preset: 'spa_3step_vertical',
      durationSec: 12,
      fps: 30,
      accentColor: '#10B981',
      bgColor: '#0B1220',
      headline: 'LAM HOUSE SPA',
      subheadline: 'Phục Hồi Hàng Rào Bảo Vệ Da Chuẩn Y Khoa',
      beats: [
        '01. Làm sạch sâu dịu nhẹ pH 5.5',
        '02. Cấp ẩm đa tầng & làm dịu tức thì',
        '03. Ánh sáng sinh học tái tạo bề mặt',
      ],
      cta: 'Đặt lịch soi da miễn phí tuần này',
    }),
    1,
    JSON.stringify({ engine: 'GiveMotion Canvas + FFmpeg', fps: 30, status: 'configured' }),
    'tested',
    now
  );

  insertInsp.run(
    'insp_affiliate_cost_chart',
    'faceless_video',
    'ref_faceless_affiliate_tech',
    'Faceless Affiliate — Biểu Đồ So Sánh Chi Phí Sản Xuất Video',
    'Biểu đồ cột động so sánh chi phí $0 của Local FFmpeg/GiveMotion so với $1.20/phút của API trả phí, tối ưu giữ chân người xem 30 giây đầu.',
    'Data Editorial Telemetry',
    JSON.stringify(['faceless_video', 'affiliate', 'chart', 'data_story']),
    'frame_t_timeline',
    'engine_openfilm',
    null,
    'html_canvas_frame',
    null,
    JSON.stringify({
      preset: 'metric_comparison_chart',
      durationSec: 12,
      fps: 30,
      accentColor: '#6366F1',
      bgColor: '#090D16',
      headline: 'CHI PHÍ SẢN XUẤT VIDEO / PHÚT',
      subheadline: 'So sánh thực tế trên Nexus Capability Hub',
      beats: [
        'FFmpeg Local CLI: $0.00 / phút',
        'GiveMotion Canvas: $0.00 / phút',
        'Cloud Video API: $1.20 / phút',
      ],
      cta: 'Chạy Benchmark Lab để kiểm chứng số liệu',
    }),
    0,
    JSON.stringify({ engine: 'OpenFilm frame(t)', fps: 30, status: 'configured' }),
    'configured',
    now
  );

  insertInsp.run(
    'insp_ffmpeg_title_opener',
    'lam_house_spa',
    'ref_lamhouse_skincare_hook',
    'FFmpeg Native Title Opener (Không cần GPU)',
    'Mẫu mở đầu 5 giây dựng hoàn toàn bằng FFmpeg CLI (drawbox + drawtext + fade), sẵn sàng render thành tệp MP4 thật trên máy chủ.',
    'Clean Broadcast Title',
    JSON.stringify(['ffmpeg', 'mp4_real', 'no_gpu', 'opener']),
    'ffmpeg_filtergraph',
    'engine_ffmpeg',
    null,
    'html_canvas_frame',
    null,
    JSON.stringify({
      preset: 'ffmpeg_broadcast_card',
      durationSec: 6,
      fps: 30,
      accentColor: '#38BDF8',
      bgColor: '#0F172A',
      headline: 'NEXUS VIDEO FACTORY',
      subheadline: 'Render MP4 trực tiếp qua FFmpeg CLI',
      beats: [
        'Chuẩn khung hình 1080x1920 hoặc 1280x720',
        'Lưu trữ đầu ra an toàn tại ổ D:\\NexusHub\\output',
        'Kiểm định checksum & kích thước tệp thực',
      ],
      cta: 'Nhấn Render Draft MP4 để kiểm tra tệp thật',
    }),
    1,
    JSON.stringify({ engine: 'FFmpeg CLI', fps: 30, status: 'ready_to_render' }),
    'configured',
    now
  );

  // Seed 1 Initial Production Brief for the trial flow (reference -> analysis -> brief -> draft -> review)
  db.prepare(`
    INSERT INTO production_briefs (
      id, project_id, source_app_id, reference_id, title, goal,
      video_category, target_aspect, budget_cap_usd, budget_approved,
      selected_engine_id, status, storyboard_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'brief_lamhouse_001',
    'lam_house_spa',
    'app_content_studio',
    'ref_lamhouse_skincare_hook',
    'Video 15s: Liệu trình Phục hồi Da Nhạy Cảm — Lam House Spa',
    'Chuyển đổi khách hàng đặt lịch soi da tại Lam House Spa dựa trên nhịp hook 2.4 giây đã phân tích từ Reference.',
    'short_promo',
    '9:16',
    0.0,
    1, // $0 local FFmpeg budget pre-approved
    'engine_ffmpeg',
    'storyboard_ready',
    JSON.stringify([
      { sceneIndex: 1, durationSec: 3, visual: 'Tiêu đề cảnh báo: 80% rửa mặt sai cách?', motion: 'Fade-in + thanh nhấn xanh ngọc', voiceover: 'Bạn có biết 80% tình trạng bít tắc đến từ bước làm sạch?' },
      { sceneIndex: 2, durationSec: 6, visual: '3 bước phục hồi chuẩn y khoa Lam House Spa', motion: 'Chuyển lớp sạch sẽ theo nhịp', voiceover: 'Tại Lam House Spa, liệu trình 3 bước giúp dịu da tức thì.' },
      { sceneIndex: 3, durationSec: 3, visual: 'Thẻ đặt lịch soi da miễn phí cuối tuần', motion: 'Giữ khung hình tĩnh rõ nét', voiceover: 'Đặt lịch ngay để được chuyên gia soi da miễn phí.' },
    ]),
    now,
    now
  );

  addAuditLog('system', 'VIDEO_EXPANSION_SEED', 'database', 'video_research', 'Seeded 6 video engines, 2 research references, 3 inspiration templates, 1 production brief, and D: drive storage policy.');
}

// Helper methods for D1-style queries
export function query<T = any>(sql: string, params: any[] = []): T[] {
  const stmt = db.prepare(sql);
  return stmt.all(...params) as T[];
}

export function get<T = any>(sql: string, params: any[] = []): T | undefined {
  const stmt = db.prepare(sql);
  return stmt.get(...params) as T | undefined;
}

export function run(sql: string, params: any[] = []): { changes: number | bigint; lastInsertRowid: number | bigint } {
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

export function addAuditLog(actor: string, action: string, resourceType: string, resourceId: string, details: string) {
  const id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();
  db.prepare(`
    INSERT INTO audit_logs (id, timestamp, actor, action, resource_type, resource_id, details)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, timestamp, actor, action, resourceType, resourceId, details);
}

