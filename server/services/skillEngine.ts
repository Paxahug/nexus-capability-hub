import { query, get, run, addAuditLog } from '../db/database.js';

export interface ParsedSkillMetadata {
  name: string;
  description: string;
  author?: string;
  version?: string;
  tags?: string[];
  systemInstruction: string;
  inputSchema?: Record<string, any>;
  outputSchema?: Record<string, any>;
}

export class SkillEngine {
  /**
   * Parse SKILL.md content with YAML frontmatter
   */
  parseSkillContent(rawContent: string, defaultName: string = 'Custom Skill'): ParsedSkillMetadata {
    let name = defaultName;
    let description = '';
    let author = 'community';
    let version = '1.0.0';
    let tags: string[] = [];
    let systemInstruction = rawContent;

    const frontmatterMatch = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (frontmatterMatch) {
      const frontmatter = frontmatterMatch[1];
      systemInstruction = frontmatterMatch[2].trim();

      const nameMatch = frontmatter.match(/name:\s*["']?([^"'\r\n]+)["']?/);
      if (nameMatch) name = nameMatch[1].trim();

      const descMatch = frontmatter.match(/description:\s*["']?([^"'\r\n]+)["']?/);
      if (descMatch) description = descMatch[1].trim();

      const authorMatch = frontmatter.match(/author:\s*["']?([^"'\r\n]+)["']?/);
      if (authorMatch) author = authorMatch[1].trim();

      const versionMatch = frontmatter.match(/version:\s*["']?([^"'\r\n]+)["']?/);
      if (versionMatch) version = versionMatch[1].trim();

      const tagsMatch = frontmatter.match(/tags:\s*\[([^\]]+)\]/);
      if (tagsMatch) {
        tags = tagsMatch[1].split(',').map((t) => t.trim().replace(/['"]/g, ''));
      }
    }

    return {
      name,
      description,
      author,
      version,
      tags,
      systemInstruction,
    };
  }

  /**
   * Ingest and persist a SKILL.md into the database
   */
  async ingestSkill(
    repositoryId: string,
    skillPath: string,
    rawContent: string,
    options?: { inputSchema?: any; outputSchema?: any }
  ) {
    const parsed = this.parseSkillContent(rawContent, skillPath.split('/').pop() || 'Skill');
    const skillId = `skill_${repositoryId.replace('repo_', '')}_${parsed.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

    const inputSchema = options?.inputSchema || {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Nội dung yêu cầu' },
      },
    };

    const outputSchema = options?.outputSchema || {
      type: 'object',
      properties: {
        result: { type: 'string' },
      },
    };

    run(`
      INSERT INTO skills (
        id, repository_id, name, path, version, description, author, tags,
        system_instruction, input_schema, output_schema, sample_input,
        safety_level, effectiveness_score, total_tokens_consumed, total_executions, estimated_cost_per_run
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        system_instruction = excluded.system_instruction,
        description = excluded.description,
        version = excluded.version
    `, [
      skillId,
      repositoryId,
      parsed.name,
      skillPath,
      parsed.version || '1.0.0',
      parsed.description,
      parsed.author,
      JSON.stringify(parsed.tags || []),
      parsed.systemInstruction,
      JSON.stringify(inputSchema),
      JSON.stringify(outputSchema),
      JSON.stringify({ prompt: 'Sample prompt' }),
      'low',
      95.0,
      0,
      0,
      0.0003,
    ]);

    addAuditLog('system', 'SKILL_INGEST', 'skill', skillId, `Ingested SKILL.md from ${repositoryId}:${skillPath}`);
    return skillId;
  }

  /**
   * Progressive Skill Loading: Loads full instruction text only when invoked
   */
  loadSkillInstruction(skillId: string): string | null {
    const row = get<{ system_instruction: string }>('SELECT system_instruction FROM skills WHERE id = ?', [skillId]);
    return row?.system_instruction || null;
  }
}

export const skillEngine = new SkillEngine();
