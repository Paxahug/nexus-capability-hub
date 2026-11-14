import { CapabilityDefinition, JobExecution, JobLog, JobArtifact } from '../types.js';

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
  sanitizedInput?: Record<string, any>;
}

export interface CostEstimate {
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  estimatedComputeSeconds: number;
  estimatedCostUsd: number;
  breakdown: string;
}

export interface ExecutionContext {
  jobId: string;
  clientAppId: string;
  capability: CapabilityDefinition;
  onLog: (log: JobLog) => void;
  onProgress?: (progressPct: number, currentPhase: string) => void;
}

export interface AdapterExecutionResult {
  output: Record<string, any>;
  artifacts: JobArtifact[];
  cost: {
    inputTokens: number;
    outputTokens: number;
    computeSeconds: number;
    totalCostUsd: number;
  };
  verificationStatus: 'verified' | 'unverified' | 'failed_verification' | 'VERIFIED_LIVE' | 'DEMO_FALLBACK';
  verificationDetails: string;
}

export abstract class BaseExecutionAdapter {
  abstract readonly adapterType: string;

  /**
   * Phase 1: validate
   * Validates input parameters against the capability JSON schema and security rules
   */
  abstract validate(input: Record<string, any>, capability: CapabilityDefinition): Promise<ValidationResult>;

  /**
   * Phase 2: estimate
   * Estimates computational resources, token requirements, and expected financial cost
   */
  abstract estimate(input: Record<string, any>, capability: CapabilityDefinition): Promise<CostEstimate>;

  /**
   * Phase 3: submit & Phase 4: monitor & Phase 5: collect
   * Submits the job to the target runtime, tracks its progression, and collects output payloads
   */
  abstract execute(
    input: Record<string, any>,
    context: ExecutionContext
  ): Promise<AdapterExecutionResult>;

  /**
   * Phase 6: verify
   * Cryptographically or structurally verifies that outputs adhere to the capability schema and contract
   */
  abstract verify(output: Record<string, any>, artifacts: JobArtifact[], capability: CapabilityDefinition): Promise<{ verified: boolean; reason: string }>;

  /**
   * Phase 7: report
   * Formulates final audit metrics, telemetry, and structured execution summary
   */
  report(job: JobExecution): Record<string, any> {
    return {
      jobId: job.id,
      capabilityId: job.capabilityId,
      status: job.status,
      durationMs: job.durationMs,
      totalCostUsd: job.cost.totalCostUsd,
      verificationStatus: job.verificationStatus,
      artifactsCount: job.artifacts.length,
      logsCount: job.logs.length,
    };
  }
}
