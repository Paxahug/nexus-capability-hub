export type RepositoryStatus = 'reviewed' | 'testing' | 'approved' | 'disabled' | 'needs_review' | 'discovered';

export type RuntimeType = 'cli' | 'rest_api' | 'mcp' | 'library' | 'model_runtime' | 'prompt_skill';

export type LicenseType = 'MIT' | 'Apache-2.0' | 'GPL-3.0' | 'AGPL-3.0' | 'BSD-3-Clause' | 'Proprietary' | 'Unlicensed';

export interface RepositoryMetadata {
  id: string;
  name: string;
  owner: string;
  url: string;
  branch: string;
  pinnedCommit: string;
  license: LicenseType;
  licensePermitted: boolean;
  status: RepositoryStatus;
  description: string;
  category: 'skills' | 'video_audio' | 'testing_qa' | 'desktop_agent' | 'cli_tools';
  detectedSkillPacks: string[];
  detectedRuntimes: RuntimeType[];
  securityProfile: {
    requiresApprovalForExec: boolean;
    containerIsolation: 'strict_sandbox' | 'wasm_isolate' | 'server_side_vm';
    networkEgressPolicy: 'restricted' | 'outbound_api_only' | 'none';
    allowedPermissions: string[];
  };
  readmeSnippet: string;
  lastScannedAt: string;
  capabilitiesCount: number;
}

export interface SkillDefinition {
  id: string;
  repositoryId: string;
  name: string;
  path: string; // e.g. "skills/marketingskills/copywriting.SKILL.md"
  version: string;
  description: string;
  author: string;
  tags: string[];
  systemInstruction: string;
  inputSchema: Record<string, any>;
  outputSchema: Record<string, any>;
  sampleInput: Record<string, any>;
  safetyLevel: 'low' | 'medium' | 'high_requires_approval';
  effectivenessScore: number;
  totalTokensConsumed: number;
  totalExecutions: number;
  estimatedCostPerRun: number;
}

export type CapabilityReadiness = 'verified_ready' | 'adapter_configured' | 'pending_test' | 'disabled' | 'not_configured';
export type CapabilityHealth = 'healthy' | 'degraded' | 'offline' | 'testing';

export interface CapabilityDefinition {
  id: string;
  name: string;
  description: string;
  category: 'marketing' | 'video_processing' | 'code_qa' | 'multimodal_creator' | 'agent_automation';
  version: string;
  associatedRepoId: string;
  associatedSkillId?: string;
  adapterType: 'prompt_skill' | 'rest_api' | 'cli_container' | 'mcp_tool' | 'gpu_inference' | 'workflow_dag';
  supportedMediaFormats: string[];
  runtimeRequirements: {
    cpuCores: number;
    memoryMb: number;
    gpuRequired: boolean;
    gpuModel?: string;
    containerImage?: string;
    dependencies: string[];
  };
  requiredCredentials: string[];
  costStructure: {
    baseCostUsd: number;
    perInputTokenUsd: number;
    perOutputTokenUsd: number;
    perComputeSecondUsd: number;
  };
  readinessStatus: CapabilityReadiness;
  healthStatus: CapabilityHealth;
  inputSchema: Record<string, any>;
  outputSchema: Record<string, any>;
  samplePayload: Record<string, any>;
  benchmark: {
    avgLatencyMs: number;
    successRatePct: number;
    measuredSamples: number;
    lastTestedAt?: string;
    verificationEvidence?: string;
  };
}

export type JobStatus = 'queued' | 'pending_approval' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface JobLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'audit';
  phase: 'validate' | 'estimate' | 'submit' | 'monitor' | 'collect' | 'verify' | 'report';
  message: string;
}

export interface JobArtifact {
  id: string;
  name: string;
  type: 'text' | 'json' | 'video' | 'audio' | 'markdown' | 'report';
  url: string;
  sizeBytes: number;
  checksum: string;
  metadata?: Record<string, any>;
}

export interface JobExecution {
  id: string;
  capabilityId: string;
  clientAppId: string;
  status: JobStatus;
  input: Record<string, any>;
  output?: Record<string, any>;
  artifacts: JobArtifact[];
  logs: JobLog[];
  submittedAt: string;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  cost: {
    inputTokens: number;
    outputTokens: number;
    computeSeconds: number;
    totalCostUsd: number;
  };
  verificationStatus: 'verified' | 'unverified' | 'failed_verification' | 'VERIFIED_LIVE' | 'DEMO_FALLBACK';
  verificationDetails?: string;
  approval?: {
    required: boolean;
    approved: boolean;
    approver?: string;
    approvedAt?: string;
    reason?: string;
  };
  error?: string;
}

export interface WorkflowStep {
  stepId: string;
  name: string;
  capabilityId: string;
  dependsOn: string[];
  inputMapping: Record<string, any>;
  requiresApproval: boolean;
  status?: 'pending' | 'waiting_approval' | 'running' | 'completed' | 'failed';
  jobId?: string;
  output?: Record<string, any>;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  version: string;
  steps: WorkflowStep[];
  createdAt: string;
  lastExecutedAt?: string;
  totalExecutions: number;
}

export interface WorkerNode {
  id: string;
  name: string;
  type: 'server_in_process' | 'isolated_docker_sandbox' | 'remote_gpu_cluster' | 'edge_worker';
  status: 'online' | 'busy' | 'offline' | 'draining';
  specs: {
    cpu: string;
    ram: string;
    gpu?: string;
    sandbox: string;
  };
  capabilitiesSupported: string[];
  activeJobs: number;
  maxConcurrentJobs: number;
  uptimeSeconds: number;
}

export interface ClientApplication {
  id: string;
  name: string;
  apiKey: string;
  allowedCapabilities: string[];
  rateLimitPerMin: number;
  totalJobs: number;
  totalSpendUsd: number;
  createdAt: string;
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resourceType: 'repository' | 'skill' | 'capability' | 'job' | 'workflow' | 'approval';
  resourceId: string;
  details: string;
}

export interface ProofOfConceptResult {
  id: 'poc_marketing_skill' | 'poc_moneyprinter_adapter' | 'poc_multi_app';
  title: string;
  status: 'IMPLEMENTED' | 'TESTED' | 'PROPOSED' | 'NOT VERIFIED';
  description: string;
  executedAt?: string;
  success: boolean;
  durationMs?: number;
  evidence: {
    inputs: Record<string, any>;
    outputs: Record<string, any>;
    metrics: Record<string, any>;
    logs: string[];
    artifacts: Array<{ name: string; type: string; url: string }>;
  };
}
