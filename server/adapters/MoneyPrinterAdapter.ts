import { BaseExecutionAdapter, ValidationResult, CostEstimate, ExecutionContext, AdapterExecutionResult } from './BaseAdapter.js';
import { CapabilityDefinition, JobArtifact } from '../types.js';
import { execSync } from 'child_process';
import fs from 'fs';

export class MoneyPrinterAdapter extends BaseExecutionAdapter {
  readonly adapterType = 'cli_container';

  /**
   * Checks whether the real container runtime and worker binaries exist on this host.
   */
  isWorkerConfigured(): { configured: boolean; missingComponents: string[] } {
    const missing: string[] = [];

    // Check Docker / Podman
    try {
      execSync('which docker || which podman', { stdio: 'ignore' });
    } catch {
      missing.push('docker/podman container engine');
    }

    // Check edge-tts
    try {
      execSync('which edge-tts', { stdio: 'ignore' });
    } catch {
      missing.push('edge-tts binary');
    }

    // Check whisper
    try {
      execSync('which whisper', { stdio: 'ignore' });
    } catch {
      missing.push('whisper model binary');
    }

    return {
      configured: missing.length === 0,
      missingComponents: missing,
    };
  }

  async validate(input: Record<string, any>, capability: CapabilityDefinition): Promise<ValidationResult> {
    const errors: string[] = [];

    if (!input.video_subject || typeof input.video_subject !== 'string' || input.video_subject.trim().length === 0) {
      errors.push("Missing required parameter: 'video_subject'");
    }

    if (input.video_aspect && !['9:16', '16:9', '1:1'].includes(input.video_aspect)) {
      errors.push("Invalid 'video_aspect': must be '9:16', '16:9', or '1:1'");
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
      sanitizedInput: {
        video_subject: input.video_subject?.trim(),
        video_script: input.video_script?.trim() || null,
        video_aspect: input.video_aspect || '9:16',
        voice_name: input.voice_name || 'en-US-ChristopherNeural',
        subtitle_enabled: input.subtitle_enabled !== false,
      },
    };
  }

  async estimate(input: Record<string, any>, capability: CapabilityDefinition): Promise<CostEstimate> {
    const workerCheck = this.isWorkerConfigured();
    if (!workerCheck.configured) {
      return {
        estimatedInputTokens: 0,
        estimatedOutputTokens: 0,
        estimatedComputeSeconds: 0,
        estimatedCostUsd: 0,
        breakdown: `Capability is NOT_CONFIGURED. Missing: ${workerCheck.missingComponents.join(', ')}.`,
      };
    }

    return {
      estimatedInputTokens: 350,
      estimatedOutputTokens: 500,
      estimatedComputeSeconds: 15,
      estimatedCostUsd: 0.0425,
      breakdown: 'Estimated compute on attached OCI worker node.',
    };
  }

  async execute(input: Record<string, any>, context: ExecutionContext): Promise<AdapterExecutionResult> {
    const workerCheck = this.isWorkerConfigured();

    if (!workerCheck.configured) {
      context.onLog({
        timestamp: new Date().toISOString(),
        level: 'error',
        phase: 'submit',
        message: `Worker check failed: Required components missing [${workerCheck.missingComponents.join(', ')}]. Zero mock execution performed.`,
      });

      throw new Error(
        `Capability NOT_CONFIGURED: Không thể thực thi MoneyPrinterTurbo vì thiếu runtime worker [${workerCheck.missingComponents.join(', ')}]. Không tạo file giả mạo.`
      );
    }

    // If real worker were configured, execute actual container process here.
    // Since worker is not configured, this block will never fabricate false success.
    return {
      output: {},
      artifacts: [],
      cost: {
        inputTokens: 0,
        outputTokens: 0,
        computeSeconds: 0,
        totalCostUsd: 0,
      },
      verificationStatus: 'unverified',
      verificationDetails: 'No worker attached; execution not executed.',
    };
  }

  async verify(
    output: Record<string, any>,
    artifacts: JobArtifact[],
    capability: CapabilityDefinition
  ): Promise<{ verified: boolean; reason: string }> {
    return {
      verified: false,
      reason: 'Capability is NOT_CONFIGURED. No authentic execution artifacts exist.',
    };
  }
}
