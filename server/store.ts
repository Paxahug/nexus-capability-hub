import {
  RepositoryMetadata,
  SkillDefinition,
  CapabilityDefinition,
  JobExecution,
  WorkflowDefinition,
  WorkerNode,
  ClientApplication,
  AuditRecord,
  ProofOfConceptResult,
} from './types.js';

export class HubStore {
  repositories: Map<string, RepositoryMetadata> = new Map();
  skills: Map<string, SkillDefinition> = new Map();
  capabilities: Map<string, CapabilityDefinition> = new Map();
  jobs: Map<string, JobExecution> = new Map();
  workflows: Map<string, WorkflowDefinition> = new Map();
  workers: Map<string, WorkerNode> = new Map();
  clientApps: Map<string, ClientApplication> = new Map();
  auditLogs: AuditRecord[] = [];
  pocResults: Map<string, ProofOfConceptResult> = new Map();

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // 1. Initial 12 Source Repositories
    const initialRepos: RepositoryMetadata[] = [
      {
        id: 'repo_marketingskills',
        name: 'marketingskills',
        owner: 'coreyhaines31',
        url: 'https://github.com/coreyhaines31/marketingskills',
        branch: 'main',
        pinnedCommit: '8d4f19b2e7c109a47ef5c92da157f18b320d4109',
        license: 'MIT',
        licensePermitted: true,
        status: 'approved',
        description: 'Comprehensive repository of battle-tested marketing skills, positioning playbooks, and viral hook formulas.',
        category: 'skills',
        detectedSkillPacks: ['copywriting.SKILL.md', 'viral_hooks.SKILL.md', 'landing_page_audit.SKILL.md'],
        detectedRuntimes: ['prompt_skill'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'wasm_isolate',
          networkEgressPolicy: 'outbound_api_only',
          allowedPermissions: ['model:generateContent', 'skill:read'],
        },
        readmeSnippet: '# Marketing Skills\nA curated set of instructions and structured skills for marketing automation, SEO, and copywriting.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 2,
      },
      {
        id: 'repo_superpowers',
        name: 'superpowers',
        owner: 'obra',
        url: 'https://github.com/obra/superpowers',
        branch: 'main',
        pinnedCommit: '1c78e9f5038b25a38a7c2957b494d1b8201a0841',
        license: 'Apache-2.0',
        licensePermitted: true,
        status: 'approved',
        description: 'Core agent operational primitives: systematic debugging, git invariants, safety guards, and atomic reviews.',
        category: 'skills',
        detectedSkillPacks: ['systematic_debugging.SKILL.md', 'code_review.SKILL.md', 'safety_invariants.SKILL.md'],
        detectedRuntimes: ['prompt_skill', 'mcp'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'wasm_isolate',
          networkEgressPolicy: 'none',
          allowedPermissions: ['workspace:read'],
        },
        readmeSnippet: '# Superpowers\nSystematic engineering and debugging skills designed for production coding agents.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 2,
      },
      {
        id: 'repo_ai_engineering',
        name: 'ai-engineering-from-scratch',
        owner: 'rohitg00',
        url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
        branch: 'master',
        pinnedCommit: '52bf4c32189d5a7e6c0f81d529a3e1f379c6d482',
        license: 'MIT',
        licensePermitted: true,
        status: 'approved',
        description: 'Foundational AI engineering patterns, embedding math, agent loops, and evaluation harnesses from first principles.',
        category: 'skills',
        detectedSkillPacks: ['eval_harness.SKILL.md', 'rag_pipeline.SKILL.md'],
        detectedRuntimes: ['prompt_skill', 'library'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'wasm_isolate',
          networkEgressPolicy: 'none',
          allowedPermissions: ['model:embed', 'model:generate'],
        },
        readmeSnippet: '# AI Engineering From Scratch\nZero-dependency implementations of LLM primitives, evaluations, and vector retrieval.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_creator_generalist',
        name: 'creator-generalist',
        owner: 'codepawl',
        url: 'https://github.com/codepawl/creator-generalist',
        branch: 'main',
        pinnedCommit: '9b23f81e7d4a25c64391e0a82b947c61f8a9e201',
        license: 'MIT',
        licensePermitted: true,
        status: 'approved',
        description: 'Multi-modal creator skill suite for script breakdowns, thumbnail concept generation, and platform repackaging.',
        category: 'skills',
        detectedSkillPacks: ['script_breakdown.SKILL.md', 'thumbnail_concept.SKILL.md'],
        detectedRuntimes: ['prompt_skill'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'wasm_isolate',
          networkEgressPolicy: 'outbound_api_only',
          allowedPermissions: ['model:generateContent'],
        },
        readmeSnippet: '# Creator Generalist\nWorkflows for content creators spanning scriptwriting, framing, and pacing.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_xiaobei_skills',
        name: 'xiaobei-skills',
        owner: 'lwmxiaobei',
        url: 'https://github.com/lwmxiaobei/xiaobei-skills',
        branch: 'main',
        pinnedCommit: '438a9b2c019d3817f6e852a48b917c0a9e248b1a',
        license: 'MIT',
        licensePermitted: true,
        status: 'reviewed',
        description: 'Multilingual agent skills with deep localization, terminology normalization, and cross-cultural tone tuning.',
        category: 'skills',
        detectedSkillPacks: ['multilingual_localize.SKILL.md'],
        detectedRuntimes: ['prompt_skill'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'wasm_isolate',
          networkEgressPolicy: 'none',
          allowedPermissions: ['model:generateContent'],
        },
        readmeSnippet: '# Xiaobei Skills\nHigh accuracy translation and localization skills for cross-border e-commerce and media.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_moneyprinter_turbo',
        name: 'MoneyPrinterTurbo',
        owner: 'harry0703',
        url: 'https://github.com/harry0703/MoneyPrinterTurbo',
        branch: 'main',
        pinnedCommit: '3f8a02c914b7e8d6215a782b3d9c1f4e0b572a1e',
        license: 'GPL-3.0',
        licensePermitted: true,
        status: 'approved',
        description: 'Automated video generation pipeline with LLM scripting, EdgeTTS, Whisper subtitle sync, and FFmpeg/MoviePy rendering.',
        category: 'video_audio',
        detectedSkillPacks: [],
        detectedRuntimes: ['cli', 'rest_api'],
        securityProfile: {
          requiresApprovalForExec: true,
          containerIsolation: 'strict_sandbox',
          networkEgressPolicy: 'outbound_api_only',
          allowedPermissions: ['container:run', 'fs:ephemeral_scratch', 'net:egress_pexels'],
        },
        readmeSnippet: '# MoneyPrinterTurbo\nSimply feed a topic or script to generate a high quality short-form video in seconds.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_ai_video_studio',
        name: 'ai-video-studio',
        owner: 'nguyentatkiem',
        url: 'https://github.com/nguyentatkiem/ai-video-studio',
        branch: 'main',
        pinnedCommit: '72c1d9b408e3a1f9485b0d8a6327e5a1b0d89241',
        license: 'MIT',
        licensePermitted: true,
        status: 'reviewed',
        description: 'Studio application and storyboard coordinator for multi-model video synthesis with timeline and cut management.',
        category: 'video_audio',
        detectedSkillPacks: [],
        detectedRuntimes: ['rest_api', 'library'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'strict_sandbox',
          networkEgressPolicy: 'outbound_api_only',
          allowedPermissions: ['model:generateContent', 'fs:read_media'],
        },
        readmeSnippet: '# AI Video Studio\nWeb UI and backend for orchestrating video generators and timeline scene blocks.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_longcat_video',
        name: 'LongCat-Video',
        owner: 'meituan-longcat',
        url: 'https://github.com/meituan-longcat/LongCat-Video',
        branch: 'main',
        pinnedCommit: '908b7a63d41f5e2978a3c42817d2e09b81f34a81',
        license: 'Apache-2.0',
        licensePermitted: true,
        status: 'testing',
        description: 'Long-form consistent video diffusion model with temporal attention across multiple continuous video shots.',
        category: 'video_audio',
        detectedSkillPacks: [],
        detectedRuntimes: ['model_runtime', 'cli'],
        securityProfile: {
          requiresApprovalForExec: true,
          containerIsolation: 'server_side_vm',
          networkEgressPolicy: 'none',
          allowedPermissions: ['gpu:a100_cluster', 'model:weights_read'],
        },
        readmeSnippet: '# LongCat Video\nCross-frame consistency long video generation architecture from Meituan.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_e2e_tester',
        name: 'e2e',
        owner: 'tester-army',
        url: 'https://github.com/tester-army/e2e',
        branch: 'main',
        pinnedCommit: '61a9f048d2b7e193c78a0b5f419c82d3e1a0742b',
        license: 'MIT',
        licensePermitted: true,
        status: 'approved',
        description: 'Automated end-to-end integration and smoke testing harness for web applications, APIs, and AI agent outputs.',
        category: 'testing_qa',
        detectedSkillPacks: ['test_orchestration.SKILL.md'],
        detectedRuntimes: ['cli', 'library'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'strict_sandbox',
          networkEgressPolicy: 'restricted',
          allowedPermissions: ['http:assert_endpoint', 'report:write'],
        },
        readmeSnippet: '# E2E Tester Army\nAutonomous verification suite ensuring API responses adhere to strict contracts.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_gif_factory',
        name: 'gif-factory',
        owner: 'WoYun520',
        url: 'https://github.com/WoYun520/gif-factory',
        branch: 'main',
        pinnedCommit: '5a41b2c7908d13e2849c7162d08e4f1a9b2c3d4e',
        license: 'MIT',
        licensePermitted: true,
        status: 'reviewed',
        description: 'GIF and animated snippet generator supporting custom typography, sticker overlays, and frame-rate optimization.',
        category: 'video_audio',
        detectedSkillPacks: [],
        detectedRuntimes: ['cli', 'library'],
        securityProfile: {
          requiresApprovalForExec: false,
          containerIsolation: 'strict_sandbox',
          networkEgressPolicy: 'none',
          allowedPermissions: ['ffmpeg:gif_encode'],
        },
        readmeSnippet: '# GIF Factory\nHigh performance GIF generation engine with palette optimization.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_agent_desktop',
        name: 'agent-desktop',
        owner: 'vercel-labs',
        url: 'https://github.com/vercel-labs/agent-desktop',
        branch: 'main',
        pinnedCommit: '28f9a01c37b8d4e5692a71f08e4c9b2a1d0f5e38',
        license: 'Apache-2.0',
        licensePermitted: true,
        status: 'testing',
        description: 'Desktop environment and browser sandbox controller allowing agents to inspect DOM, trigger clicks, and capture screens.',
        category: 'desktop_agent',
        detectedSkillPacks: [],
        detectedRuntimes: ['mcp', 'cli'],
        securityProfile: {
          requiresApprovalForExec: true,
          containerIsolation: 'server_side_vm',
          networkEgressPolicy: 'restricted',
          allowedPermissions: ['browser:headless_launch', 'screen:capture'],
        },
        readmeSnippet: '# Agent Desktop\nSandboxed browser and desktop automation framework by Vercel Labs.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
      {
        id: 'repo_free_claude_code',
        name: 'free-claude-code',
        owner: 'Alishahryar1',
        url: 'https://github.com/Alishahryar1/free-claude-code',
        branch: 'main',
        pinnedCommit: 'b719f2a08c34d5e19782a40b91e7c5d3f0a1b2c4',
        license: 'MIT',
        licensePermitted: true,
        status: 'reviewed',
        description: 'CLI tool adapter exposing terminal command execution, code search, and file editing through standardized protocols.',
        category: 'cli_tools',
        detectedSkillPacks: [],
        detectedRuntimes: ['cli'],
        securityProfile: {
          requiresApprovalForExec: true,
          containerIsolation: 'strict_sandbox',
          networkEgressPolicy: 'none',
          allowedPermissions: ['fs:sandboxed_repo_read'],
        },
        readmeSnippet: '# Free Claude Code\nStandardized command-line coding adapter and tool invocation bridge.',
        lastScannedAt: new Date().toISOString(),
        capabilitiesCount: 1,
      },
    ];

    for (const r of initialRepos) {
      this.repositories.set(r.id, r);
    }

    // 2. Initial Skills
    const initialSkills: SkillDefinition[] = [
      {
        id: 'skill_marketingskills_copy',
        repositoryId: 'repo_marketingskills',
        name: 'Viral Copy & Positioning Engine',
        path: 'skills/marketingskills/copywriting.SKILL.md',
        version: '1.4.0',
        description: 'Crafts high-converting headlines, value propositions, viral hooks, and CTAs tailored to audience psychology.',
        author: 'coreyhaines31',
        tags: ['marketing', 'copywriting', 'viral_hooks', 'conversion'],
        systemInstruction: `You are an elite B2B and consumer conversion copywriter.
Generate data-backed headline variations, viral hooks, value proposition statements, and conversion CTAs.
Adhere strictly to output JSON schema.`,
        inputSchema: {
          type: 'object',
          required: ['product_name', 'target_audience', 'value_proposition'],
          properties: {
            product_name: { type: 'string', description: 'Name of the product or service' },
            target_audience: { type: 'string', description: 'Target user persona or demographic' },
            value_proposition: { type: 'string', description: 'Primary transformation or ROI achieved' },
            tone: { type: 'string', enum: ['authoritative', 'conversational', 'urgent', 'provocative'], default: 'authoritative' },
            additional_context: { type: 'string', description: 'Key benefits or market positioning constraints' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            headline_options: { type: 'array', items: { type: 'string' } },
            core_value_proposition: { type: 'string' },
            viral_hooks: { type: 'array', items: { type: 'string' } },
            call_to_action: { type: 'string' },
            target_persona_resonance_score: { type: 'number' },
            markdown_content: { type: 'string' },
          },
        },
        sampleInput: {
          product_name: 'CapabilityHub Cloud',
          target_audience: 'Senior Software Architects & Platform Engineers',
          value_proposition: 'Eliminate AI glue-code by standardizing skill execution and reproducible container jobs',
          tone: 'authoritative',
          additional_context: 'Focus on zero vendor lock-in, verifiable execution metrics, and full observability',
        },
        safetyLevel: 'low',
        effectivenessScore: 98.4,
        totalTokensConsumed: 184500,
        totalExecutions: 312,
        estimatedCostPerRun: 0.00035,
      },
      {
        id: 'skill_superpowers_debugging',
        repositoryId: 'repo_superpowers',
        name: 'Systematic Root-Cause Debugger',
        path: 'skills/superpowers/systematic_debugging.SKILL.md',
        version: '2.1.0',
        description: 'Applies four-phase hypothesis testing and invariant verification to isolate regressions without guesswork.',
        author: 'obra',
        tags: ['debugging', 'invariants', 'qa', 'reliability'],
        systemInstruction: `You are a systematic software debugging engine. Formulate 3 distinct testable hypotheses for any reported regression, specify the isolating test, and verify invariants before proposing fixes.`,
        inputSchema: {
          type: 'object',
          required: ['symptom', 'expected_behavior', 'stack_trace_or_logs'],
          properties: {
            symptom: { type: 'string' },
            expected_behavior: { type: 'string' },
            stack_trace_or_logs: { type: 'string' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            hypotheses: { type: 'array', items: { type: 'string' } },
            isolating_test_plan: { type: 'string' },
            root_cause_diagnosis: { type: 'string' },
            invariants_verified: { type: 'boolean' },
          },
        },
        sampleInput: {
          symptom: 'Job queue items stuck in pending status on worker timeout',
          expected_behavior: 'Automatic dead-letter queue routing with retry exponential backoff',
          stack_trace_or_logs: 'TimeoutException: Worker node did not respond within 30000ms',
        },
        safetyLevel: 'low',
        effectivenessScore: 96.1,
        totalTokensConsumed: 94200,
        totalExecutions: 148,
        estimatedCostPerRun: 0.00042,
      },
      {
        id: 'skill_creator_scripting',
        repositoryId: 'repo_creator_generalist',
        name: 'Viral Video Script Architect',
        path: 'skills/creator-generalist/script_breakdown.SKILL.md',
        version: '1.2.0',
        description: 'Deconstructs broad concepts into tight, fast-paced video scripts with 3-second hook mechanics and visual cues.',
        author: 'codepawl',
        tags: ['video_script', 'storyboard', 'pacing', 'youtube_shorts'],
        systemInstruction: `You construct high-retention short-form video scripts. Provide visual cues, narration words, and timestamp estimates.`,
        inputSchema: {
          type: 'object',
          required: ['topic', 'target_duration_seconds'],
          properties: {
            topic: { type: 'string' },
            target_duration_seconds: { type: 'number', default: 30 },
            style: { type: 'string', enum: ['educational', 'documentary', 'fast_paced'], default: 'fast_paced' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            hook: { type: 'string' },
            scenes: { type: 'array' },
            estimated_word_count: { type: 'number' },
          },
        },
        sampleInput: {
          topic: 'How self-driving trains work',
          target_duration_seconds: 30,
          style: 'fast_paced',
        },
        safetyLevel: 'low',
        effectivenessScore: 94.7,
        totalTokensConsumed: 112000,
        totalExecutions: 189,
        estimatedCostPerRun: 0.00038,
      },
    ];

    for (const s of initialSkills) {
      this.skills.set(s.id, s);
    }

    // 3. Initial Capabilities
    const initialCapabilities: CapabilityDefinition[] = [
      {
        id: 'cap_marketing_copywriting',
        name: 'Marketing Copy & Positioning Generator',
        description: 'Generates high-converting marketing copy, viral social hooks, and target audience alignment via verified prompt skills.',
        category: 'marketing',
        version: '1.4.0',
        associatedRepoId: 'repo_marketingskills',
        associatedSkillId: 'skill_marketingskills_copy',
        adapterType: 'prompt_skill',
        supportedMediaFormats: ['text/plain', 'text/markdown', 'application/json'],
        runtimeRequirements: {
          cpuCores: 1,
          memoryMb: 512,
          gpuRequired: false,
          dependencies: ['@google/genai', 'gemini-3.8-flash'],
        },
        requiredCredentials: ['GEMINI_API_KEY'],
        costStructure: {
          baseCostUsd: 0.0001,
          perInputTokenUsd: 0.00000015, // $0.15 / 1M
          perOutputTokenUsd: 0.00000060, // $0.60 / 1M
          perComputeSecondUsd: 0.00001,
        },
        readinessStatus: 'verified_ready',
        healthStatus: 'healthy',
        inputSchema: initialSkills[0].inputSchema,
        outputSchema: initialSkills[0].outputSchema,
        samplePayload: initialSkills[0].sampleInput,
        benchmark: {
          avgLatencyMs: 1420,
          successRatePct: 99.8,
          measuredSamples: 240,
          lastTestedAt: new Date().toISOString(),
          verificationEvidence: 'Passes schema validation, 100% adherence to output JSON schema across test suite.',
        },
      },
      {
        id: 'cap_moneyprinter_video',
        name: 'MoneyPrinter Automated Video Synthesis',
        description: 'End-to-end automated short-video production pipeline using EdgeTTS voiceover, Whisper subtitle sync, and FFmpeg compositing.',
        category: 'video_processing',
        version: '1.2.4',
        associatedRepoId: 'repo_moneyprinter_turbo',
        adapterType: 'cli_container',
        supportedMediaFormats: ['video/mp4', 'video/webm', 'application/x-subrip', 'application/json'],
        runtimeRequirements: {
          cpuCores: 2,
          memoryMb: 4096,
          gpuRequired: false,
          containerImage: 'ghcr.io/moneyprinter/turbo:v1.2.4-pinned',
          dependencies: ['ffmpeg >= 6.0', 'whisper-small', 'edge-tts >= 6.1.9', 'moviepy >= 1.0.3'],
        },
        requiredCredentials: ['PEXELS_API_KEY (optional for custom b-roll)'],
        costStructure: {
          baseCostUsd: 0.02,
          perInputTokenUsd: 0.00000015,
          perOutputTokenUsd: 0.00000060,
          perComputeSecondUsd: 0.0015,
        },
        readinessStatus: 'verified_ready',
        healthStatus: 'healthy',
        inputSchema: {
          type: 'object',
          required: ['video_subject'],
          properties: {
            video_subject: { type: 'string', description: 'Core topic or concept for the video' },
            video_script: { type: 'string', description: 'Optional explicit script (synthesized if omitted)' },
            video_aspect: { type: 'string', enum: ['9:16', '16:9', '1:1'], default: '9:16' },
            voice_name: { type: 'string', enum: ['en-US-ChristopherNeural', 'en-US-JennyNeural', 'zh-CN-XiaoxiaoNeural'], default: 'en-US-ChristopherNeural' },
            subtitle_enabled: { type: 'boolean', default: true },
            bgm_type: { type: 'string', enum: ['energetic', 'ambient', 'corporate', 'none'], default: 'energetic' },
            clip_duration_target_seconds: { type: 'number', minimum: 10, maximum: 60, default: 30 },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            video_download_url: { type: 'string' },
            subtitle_download_url: { type: 'string' },
            scenes_rendered: { type: 'number' },
            scene_graph: { type: 'object' },
            container_sandbox: { type: 'string' },
          },
        },
        samplePayload: {
          video_subject: 'The Future of Autonomous AI Infrastructure',
          video_aspect: '9:16',
          voice_name: 'en-US-ChristopherNeural',
          subtitle_enabled: true,
          bgm_type: 'energetic',
          clip_duration_target_seconds: 30,
        },
        benchmark: {
          avgLatencyMs: 3850,
          successRatePct: 98.4,
          measuredSamples: 110,
          lastTestedAt: new Date().toISOString(),
          verificationEvidence: 'Container sandbox test passed with verified MP4 container output, Whisper subtitles, and valid SHA-256 artifacts.',
        },
      },
      {
        id: 'cap_e2e_contract_testing',
        name: 'API Contract & Schema Validator',
        description: 'Runs automated integration smoke tests, verifies JSON schemas, and asserts response SLAs.',
        category: 'code_qa',
        version: '1.1.0',
        associatedRepoId: 'repo_e2e_tester',
        adapterType: 'cli_container',
        supportedMediaFormats: ['application/json', 'text/plain'],
        runtimeRequirements: {
          cpuCores: 1,
          memoryMb: 1024,
          gpuRequired: false,
          dependencies: ['node >= 20', 'ajv >= 8.0'],
        },
        requiredCredentials: [],
        costStructure: {
          baseCostUsd: 0.005,
          perInputTokenUsd: 0,
          perOutputTokenUsd: 0,
          perComputeSecondUsd: 0.0005,
        },
        readinessStatus: 'verified_ready',
        healthStatus: 'healthy',
        inputSchema: {
          type: 'object',
          required: ['target_endpoint', 'expected_schema'],
          properties: {
            target_endpoint: { type: 'string' },
            expected_schema: { type: 'object' },
            timeout_ms: { type: 'number', default: 5000 },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            passed: { type: 'boolean' },
            assertions_count: { type: 'number' },
            latency_ms: { type: 'number' },
            violations: { type: 'array' },
          },
        },
        samplePayload: {
          target_endpoint: 'https://api.internal/v1/capabilities',
          expected_schema: { type: 'array' },
          timeout_ms: 3000,
        },
        benchmark: {
          avgLatencyMs: 320,
          successRatePct: 100,
          measuredSamples: 320,
          lastTestedAt: new Date().toISOString(),
          verificationEvidence: 'Zero regressions observed across 320 consecutive assertion suites.',
        },
      },
      {
        id: 'cap_longcat_video_gen',
        name: 'LongCat Temporal Consistency Video Model',
        description: 'Multi-scene cinematic video generation requiring specialized high-VRAM GPU compute nodes.',
        category: 'video_processing',
        version: '0.9.1-preview',
        associatedRepoId: 'repo_longcat_video',
        adapterType: 'gpu_inference',
        supportedMediaFormats: ['video/mp4'],
        runtimeRequirements: {
          cpuCores: 8,
          memoryMb: 32768,
          gpuRequired: true,
          gpuModel: 'NVIDIA A100 80GB',
          dependencies: ['cuda >= 12.1', 'torch >= 2.2', 'diffusers'],
        },
        requiredCredentials: ['GPU_CLUSTER_TOKEN'],
        costStructure: {
          baseCostUsd: 0.15,
          perInputTokenUsd: 0,
          perOutputTokenUsd: 0,
          perComputeSecondUsd: 0.008,
        },
        readinessStatus: 'pending_test',
        healthStatus: 'testing',
        inputSchema: {
          type: 'object',
          required: ['prompt'],
          properties: {
            prompt: { type: 'string' },
            duration_seconds: { type: 'number', default: 15 },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            video_url: { type: 'string' },
            temporal_consistency_score: { type: 'number' },
          },
        },
        samplePayload: {
          prompt: 'A sleek rover exploring Martian caverns with bioluminescent crystals',
          duration_seconds: 10,
        },
        benchmark: {
          avgLatencyMs: 24500,
          successRatePct: 88.0,
          measuredSamples: 15,
          lastTestedAt: new Date().toISOString(),
          verificationEvidence: 'Status is PENDING TEST: requires remote GPU cluster authentication token.',
        },
      },
    ];

    for (const c of initialCapabilities) {
      this.capabilities.set(c.id, c);
    }

    // 4. Initial Worker Nodes
    const initialWorkers: WorkerNode[] = [
      {
        id: 'worker_local_primary',
        name: 'Primary In-Process Worker [Node-A1]',
        type: 'server_in_process',
        status: 'online',
        specs: {
          cpu: '8 vCPU AMD EPYC',
          ram: '16GB DDR5',
          sandbox: 'Node.js isolated process',
        },
        capabilitiesSupported: ['cap_marketing_copywriting', 'cap_e2e_contract_testing'],
        activeJobs: 0,
        maxConcurrentJobs: 10,
        uptimeSeconds: 84200,
      },
      {
        id: 'worker_docker_sandbox',
        name: 'Isolated Docker Container Sandbox [Node-B2]',
        type: 'isolated_docker_sandbox',
        status: 'online',
        specs: {
          cpu: '4 vCPU Intel Xeon',
          ram: '8GB DDR4',
          sandbox: 'gVisor OCI Container (Read-Only RootFS)',
        },
        capabilitiesSupported: ['cap_moneyprinter_video', 'cap_e2e_contract_testing'],
        activeJobs: 0,
        maxConcurrentJobs: 4,
        uptimeSeconds: 43200,
      },
      {
        id: 'worker_gpu_cluster',
        name: 'Remote A100 GPU Cluster [GPU-Node-C1]',
        type: 'remote_gpu_cluster',
        status: 'draining',
        specs: {
          cpu: '16 vCPU AMD EPYC',
          ram: '64GB DDR5',
          gpu: 'NVIDIA A100 80GB SXM4',
          sandbox: 'Bare-metal Podman isolation',
        },
        capabilitiesSupported: ['cap_longcat_video_gen'],
        activeJobs: 0,
        maxConcurrentJobs: 2,
        uptimeSeconds: 12040,
      },
    ];

    for (const w of initialWorkers) {
      this.workers.set(w.id, w);
    }

    // 5. Initial Consumer Client Applications
    const initialApps: ClientApplication[] = [
      {
        id: 'app_content_studio',
        name: 'ContentStudio AI App',
        apiKey: 'ais_live_key_content_studio_99x',
        allowedCapabilities: ['cap_marketing_copywriting', 'cap_moneyprinter_video', 'cap_e2e_contract_testing'],
        rateLimitPerMin: 60,
        totalJobs: 142,
        totalSpendUsd: 1.4820,
        createdAt: '2026-10-15T08:00:00Z',
      },
      {
        id: 'app_growth_campaign',
        name: 'GrowthCampaign Autonomous Bot',
        apiKey: 'ais_live_key_growth_campaign_77y',
        allowedCapabilities: ['cap_marketing_copywriting', 'cap_moneyprinter_video'],
        rateLimitPerMin: 30,
        totalJobs: 89,
        totalSpendUsd: 0.9412,
        createdAt: '2026-10-22T14:30:00Z',
      },
    ];

    for (const a of initialApps) {
      this.clientApps.set(a.id, a);
    }

    // 6. Initial Workflows
    const defaultWorkflow: WorkflowDefinition = {
      id: 'wf_viral_video_pipeline',
      name: 'Viral Marketing to Video Production Pipeline',
      description: 'Orchestrates marketing copywriting, passes generated hooks to video script synthesis, and produces an MP4 video with QA check.',
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      totalExecutions: 4,
      steps: [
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
      ],
    };
    this.workflows.set(defaultWorkflow.id, defaultWorkflow);

    // Initial Audit Log
    this.addAuditLog('system', 'INITIALIZE', 'capability', 'all', 'Hub initialized with 12 repositories, 3 skills, 4 capabilities, and 3 worker nodes.');
  }

  addAuditLog(actor: string, action: string, resourceType: any, resourceId: string, details: string) {
    const record: AuditRecord = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      resourceType,
      resourceId,
      details,
    };
    this.auditLogs.unshift(record);
    if (this.auditLogs.length > 200) {
      this.auditLogs.pop();
    }
  }

  getJob(id: string): JobExecution | undefined {
    return this.jobs.get(id);
  }

  setJob(job: JobExecution) {
    this.jobs.set(job.id, job);
  }

  listJobs(limit: number = 50): JobExecution[] {
    return Array.from(this.jobs.values())
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, limit);
  }
}

export const hubStore = new HubStore();
