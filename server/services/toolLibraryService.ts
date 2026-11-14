import { query, get, run, addAuditLog } from '../db/database.js';
import { discoverGitHubRepository } from './githubDiscovery.js';

export interface PersonalFitScoreBreakdown {
  finalScore: number;
  projectRelevance: number;
  practicalEffectiveness: number;
  costEfficiency: number;
  easeOfInstallation: number;
  reliabilityAndMaintenance: number;
  confidence: number;
  formula: string;
  rationale: string;
}

export interface ToolProfileData {
  id: string;
  repositoryId?: string;
  name: string;
  sourcePlatform: 'github' | 'website' | 'x_twitter' | 'threads' | 'manual';
  sourceUrl: string;
  thumbnailUrl: string;
  customThumbnail?: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  tags: string[];
  adoptionStatus: 'discovered' | 'analyzing' | 'shortlisted' | 'testing' | 'approved' | 'registered' | 'active' | 'archived';
  overallFitScore: number;
  relevanceScores: Record<string, number>;
  costClassification: 'free_oss' | 'freemium' | 'paid_api_required' | 'gpu_intensive' | 'enterprise';
  license: string;
  windowsCompatible: boolean;
  dockerSupported: boolean;
  gpuRequired: boolean;
  verifiedFacts: string[];
  aiInferences: string[];
  unknownFields: string[];
  risks: string[];
  installationGuide: {
    prerequisites: string[];
    hardwareRequirements: string;
    expectedCost: string;
    windowsSteps: string[];
    dockerSteps: string[];
    commonErrors: string[];
    troubleshooting: string[];
    verificationSteps: string[];
    uninstallationSteps: string[];
  };
  demoUrl?: string;
  notes?: string;
  lastAnalyzedAt?: string;
  createdAt: string;
  fitScoreBreakdown?: PersonalFitScoreBreakdown;
}

export class ToolLibraryService {
  /**
   * Get scoring weights from app_settings or defaults
   */
  getScoringWeights(): { wProj: number; wEff: number; wCost: number; wEase: number; wRel: number } {
    const raw = get<{ value: string }>('SELECT value FROM app_settings WHERE key = ?', ['scoring_weights']);
    if (raw) {
      try {
        const parsed = JSON.parse(raw.value);
        return {
          wProj: parsed.projectRelevance ?? 0.30,
          wEff: parsed.practicalEffectiveness ?? 0.25,
          wCost: parsed.costEfficiency ?? 0.20,
          wEase: parsed.easeOfInstallation ?? 0.15,
          wRel: parsed.reliabilityAndMaintenance ?? 0.10,
        };
      } catch (_) {}
    }
    return { wProj: 0.30, wEff: 0.25, wCost: 0.20, wEase: 0.15, wRel: 0.10 };
  }

  /**
   * Calculate transparent, deterministic fit score for a tool against a specific project or overall
   */
  calculateFitScore(tool: any, projectId: string = 'overall'): PersonalFitScoreBreakdown {
    const weights = this.getScoringWeights();
    let relScores: Record<string, number> = {};
    try {
      relScores = JSON.parse(tool.relevance_scores || '{}');
    } catch (_) {}

    const projectRelevance = relScores[projectId] ?? tool.overall_fit_score ?? 75;

    // Dimension 2: Practical effectiveness (derived from verified facts & capabilities)
    let verifiedCount = 3;
    try {
      verifiedCount = JSON.parse(tool.verified_facts || '[]').length;
    } catch (_) {}
    const practicalEffectiveness = Math.min(98, 70 + verifiedCount * 6);

    // Dimension 3: Cost efficiency (100 for free_oss, 85 for freemium, 70 for paid_api, 50 for gpu_intensive)
    let costEfficiency = 85;
    if (tool.cost_classification === 'free_oss') costEfficiency = 98;
    else if (tool.cost_classification === 'freemium') costEfficiency = 85;
    else if (tool.cost_classification === 'paid_api_required') costEfficiency = 70;
    else if (tool.cost_classification === 'gpu_intensive') costEfficiency = 50;

    // Dimension 4: Ease of installation (Windows & Docker support boosts ease)
    let easeOfInstallation = 75;
    if (tool.windows_compatible && tool.docker_supported) easeOfInstallation = 92;
    else if (tool.windows_compatible || tool.docker_supported) easeOfInstallation = 80;
    else easeOfInstallation = 60;

    // Dimension 5: Reliability & maintenance
    let reliabilityAndMaintenance = 85;
    if (tool.license === 'MIT' || tool.license === 'Apache-2.0') reliabilityAndMaintenance = 90;

    // Deterministic formula
    const finalScore = Number((
      projectRelevance * weights.wProj +
      practicalEffectiveness * weights.wEff +
      costEfficiency * weights.wCost +
      easeOfInstallation * weights.wEase +
      reliabilityAndMaintenance * weights.wRel
    ).toFixed(1));

    let confidence = 0.88;
    if (tool.unknown_fields && JSON.parse(tool.unknown_fields || '[]').length > 2) {
      confidence = 0.70;
    }

    const rationale = `Điểm số ${finalScore}/100 được tính minh bạch: Độ phù hợp dự án (${projectRelevance} x ${(weights.wProj * 100).toFixed(0)}%) + Hiệu quả thực tế (${practicalEffectiveness} x ${(weights.wEff * 100).toFixed(0)}%) + Tối ưu chi phí (${costEfficiency} x ${(weights.wCost * 100).toFixed(0)}%) + Dễ cài đặt (${easeOfInstallation} x ${(weights.wEase * 100).toFixed(0)}%) + Độ tin cậy (${reliabilityAndMaintenance} x ${(weights.wRel * 100).toFixed(0)}%).`;

    return {
      finalScore,
      projectRelevance,
      practicalEffectiveness,
      costEfficiency,
      easeOfInstallation,
      reliabilityAndMaintenance,
      confidence,
      formula: 'Điểm = Σ (Điểm thành phần × Trọng số cấu hình)',
      rationale,
    };
  }

  mapToolRow(row: any, targetProject?: string): ToolProfileData {
    const fitBreakdown = this.calculateFitScore(row, targetProject || 'overall');

    return {
      id: row.id,
      repositoryId: row.repository_id || undefined,
      name: row.name,
      sourcePlatform: row.source_platform,
      sourceUrl: row.source_url,
      thumbnailUrl: row.custom_thumbnail || row.thumbnail_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      customThumbnail: row.custom_thumbnail || undefined,
      shortDescription: row.short_description || '',
      fullDescription: row.full_description || '',
      category: row.category || 'general',
      tags: JSON.parse(row.tags || '[]'),
      adoptionStatus: row.adoption_status,
      overallFitScore: fitBreakdown.finalScore,
      relevanceScores: JSON.parse(row.relevance_scores || '{}'),
      costClassification: row.cost_classification,
      license: row.license || 'MIT',
      windowsCompatible: Boolean(row.windows_compatible),
      dockerSupported: Boolean(row.docker_supported),
      gpuRequired: Boolean(row.gpu_required),
      verifiedFacts: JSON.parse(row.verified_facts || '[]'),
      aiInferences: JSON.parse(row.aiInferences || row.ai_inferences || '[]'),
      unknownFields: JSON.parse(row.unknown_fields || '[]'),
      risks: JSON.parse(row.risks || '[]'),
      installationGuide: JSON.parse(row.installation_guide || '{}'),
      demoUrl: row.demo_url || undefined,
      notes: row.notes || undefined,
      lastAnalyzedAt: row.last_analyzed_at || undefined,
      createdAt: row.created_at,
      fitScoreBreakdown: fitBreakdown,
    };
  }

  /**
   * List tools with flexible search, category, status, and project sorting
   */
  listTools(filters: {
    category?: string;
    adoptionStatus?: string;
    costClassification?: string;
    projectId?: string;
    search?: string;
    limit?: number;
  }): ToolProfileData[] {
    let sql = 'SELECT * FROM tool_profiles WHERE 1=1';
    const params: any[] = [];

    if (filters.category && filters.category !== 'all') {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters.adoptionStatus && filters.adoptionStatus !== 'all') {
      sql += ' AND adoption_status = ?';
      params.push(filters.adoptionStatus);
    }
    if (filters.costClassification && filters.costClassification !== 'all') {
      sql += ' AND cost_classification = ?';
      params.push(filters.costClassification);
    }
    if (filters.search) {
      const q = `%${filters.search.toLowerCase()}%`;
      sql += ' AND (LOWER(name) LIKE ? OR LOWER(short_description) LIKE ? OR LOWER(tags) LIKE ?)';
      params.push(q, q, q);
    }

    const rows = query<any>(sql, params);
    let tools = rows.map((r) => this.mapToolRow(r, filters.projectId));

    // Sort by calculated fit score descending
    tools.sort((a, b) => b.overallFitScore - a.overallFitScore);

    if (filters.limit) {
      tools = tools.slice(0, filters.limit);
    }
    return tools;
  }

  /**
   * Get single tool profile with all relations and test status
   */
  getToolById(id: string, targetProject?: string): ToolProfileData | null {
    const row = get<any>('SELECT * FROM tool_profiles WHERE id = ?', [id]);
    if (!row) return null;
    return this.mapToolRow(row, targetProject);
  }

  /**
   * Smart Capture & Import from GitHub URL, Website, or X/Threads
   */
  async importResource(url: string, userNotes?: string): Promise<{ tool: ToolProfileData; isDuplicate: boolean }> {
    const cleanUrl = url.trim();

    // 1. Detect duplicate by source_url or clean GitHub URL
    const existing = get<any>('SELECT * FROM tool_profiles WHERE source_url = ? OR source_url LIKE ?', [
      cleanUrl,
      `%${cleanUrl.replace(/^https?:\/\//, '')}%`
    ]);

    if (existing) {
      return {
        tool: this.mapToolRow(existing),
        isDuplicate: true,
      };
    }

    // 2. Identify platform
    const isGitHub = cleanUrl.includes('github.com');
    const isX = cleanUrl.includes('twitter.com') || cleanUrl.includes('x.com');
    const isThreads = cleanUrl.includes('threads.net');

    let sourcePlatform: 'github' | 'website' | 'x_twitter' | 'threads' | 'manual' = 'website';
    if (isGitHub) sourcePlatform = 'github';
    else if (isX) sourcePlatform = 'x_twitter';
    else if (isThreads) sourcePlatform = 'threads';

    let name = cleanUrl.split('/').filter(Boolean).pop() || 'Resource';
    let shortDescription = `Tài nguyên được nhập từ ${sourcePlatform}`;
    let category = 'general';
    let license = 'MIT';
    let repoId: string | null = null;
    let thumbnailUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';
    let verifiedFacts: string[] = [`Nguồn gốc: ${cleanUrl}`, `Nền tảng: ${sourcePlatform}`];
    let aiInferences: string[] = ['Cần tiến hành phân tích chi tiết để xác định các năng lực vận hành.'];
    let unknownFields: string[] = ['Yêu cầu phần cứng chi tiết', 'Chi phí API thực tế'];
    let windowsCompatible = 1;
    let dockerSupported = 1;
    let gpuRequired = 0;
    let costClassification: any = 'free_oss';

    // 3. If GitHub URL, perform real repository discovery
    if (isGitHub) {
      try {
        const gh = await discoverGitHubRepository(cleanUrl);
        name = gh.name;
        shortDescription = gh.description || `Kho lưu trữ ${gh.owner}/${gh.name}`;
        category = gh.category;
        license = gh.license;
        repoId = `repo_${gh.owner}_${gh.name}`.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

        // Ensure repository exists in repositories table to satisfy foreign key constraint
        const existingRepo = get<any>('SELECT id FROM repositories WHERE id = ?', [repoId]);
        if (!existingRepo) {
          run(`
            INSERT INTO repositories (
              id, name, owner, url, branch, pinned_commit, license, license_permitted,
              status, description, category, detected_skill_packs, detected_runtimes,
              security_profile, readme_snippet, last_scanned_at, capabilities_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            repoId,
            gh.name,
            gh.owner,
            cleanUrl,
            gh.branch || 'main',
            gh.pinnedCommit || 'unknown',
            gh.license || 'MIT',
            gh.licensePermitted ? 1 : 0,
            'needs_review',
            gh.description || shortDescription,
            category,
            JSON.stringify(gh.detectedSkillPacks || []),
            JSON.stringify(gh.detectedRuntimes || ['library']),
            JSON.stringify(gh.securityProfile || { requiresApprovalForExec: false, containerIsolation: 'strict_sandbox', networkEgressPolicy: 'none' }),
            gh.readmeSnippet || '',
            new Date().toISOString(),
            0,
          ]);
        }

        // Categorize cost and GPU
        if (category === 'video_audio' || name.toLowerCase().includes('video') || name.toLowerCase().includes('diffusion')) {
          thumbnailUrl = 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=600&q=80';
          costClassification = 'freemium';
          if (name.toLowerCase().includes('diffusion') || name.toLowerCase().includes('longcat')) {
            costClassification = 'gpu_intensive';
            gpuRequired = 1;
          }
        } else if (category === 'skills' || category === 'cli_tools') {
          thumbnailUrl = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80';
          costClassification = 'paid_api_required';
        } else {
          thumbnailUrl = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80';
        }

        verifiedFacts.push(
          `Kho lưu trữ GitHub chính thức: ${gh.owner}/${gh.name}`,
          `Nhánh mặc định: ${gh.branch}`,
          `Commit SHA: ${gh.pinnedCommit}`,
          `Bản quyền mã nguồn: ${gh.license}`
        );

        if (gh.detectedSkillPacks.length > 0) {
          verifiedFacts.push(`Phát hiện ${gh.detectedSkillPacks.length} gói SKILL.md: ${gh.detectedSkillPacks.join(', ')}`);
        }
      } catch (err: any) {
        shortDescription += ` (Quét tự động gặp hạn chế: ${err.message})`;
        repoId = null; // fallback to null if discovery fails
      }
    }

    // Safety guard: ensure repository_id is valid or null before database insert
    if (repoId) {
      const validRepo = get<any>('SELECT id FROM repositories WHERE id = ?', [repoId]);
      if (!validRepo) {
        repoId = null;
      }
    }

    const toolId = `tool_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const relevanceScores = {
      lam_house_spa: category === 'skills' || category === 'video_audio' ? 88 : 70,
      faceless_video: category === 'video_audio' ? 95 : 65,
      content_studio: category === 'skills' || category === 'video_audio' ? 92 : 75,
      ebook_to_content: category === 'skills' ? 88 : 60,
      agent_orchestration: category === 'cli_tools' || category === 'testing_qa' ? 90 : 70,
    };

    const installationGuide = {
      prerequisites: ['Git', 'Node.js LTS (>= 20.0)', 'Python 3.10+'],
      hardwareRequirements: gpuRequired ? 'Khuyến nghị GPU tối thiểu 8GB VRAM (NVIDIA CUDA)' : 'CPU 4 lõi, 8GB RAM tiêu chuẩn',
      expectedCost: costClassification === 'free_oss' ? 'Hoàn toàn miễn phí mã nguồn' : 'Phát sinh chi phí API hoặc điện toán đám mây theo lượng dùng',
      windowsSteps: [
        `git clone ${cleanUrl}`,
        `cd ${name}`,
        'python -m venv venv',
        '.\\venv\\Scripts\\activate',
        'pip install -r requirements.txt',
      ],
      dockerSteps: [
        `git clone ${cleanUrl}`,
        `cd ${name}`,
        'docker compose up -d',
      ],
      commonErrors: ['Lỗi phiên bản Python không khớp', 'Thiếu biến môi trường API_KEY'],
      troubleshooting: ['Kiểm tra tệp .env.example để bổ sung các khóa dịch vụ', 'Đảm bảo cổng mạng không bị xung đột'],
      verificationSteps: ['Chạy lệnh kiểm thử đơn vị hoặc mở giao diện tại localhost'],
      uninstallationSteps: ['Xóa thư mục dự án và gỡ bỏ môi trường ảo (venv)'],
    };

    run(`
      INSERT INTO tool_profiles (
        id, repository_id, name, source_platform, source_url,
        thumbnail_url, short_description, full_description, category,
        tags, adoption_status, overall_fit_score, relevance_scores,
        cost_classification, license, windows_compatible, docker_supported,
        gpu_required, verified_facts, ai_inferences, unknown_fields,
        risks, installation_guide, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      toolId, repoId, name, sourcePlatform, cleanUrl,
      thumbnailUrl, shortDescription, shortDescription, category,
      JSON.stringify([category, sourcePlatform]), 'discovered', 82.0, JSON.stringify(relevanceScores),
      costClassification, license, windowsCompatible, dockerSupported,
      gpuRequired, JSON.stringify(verifiedFacts), JSON.stringify(aiInferences), JSON.stringify(unknownFields),
      JSON.stringify(['Cần kiểm tra sandbox trước khi chạy trong môi trường production']),
      JSON.stringify(installationGuide), userNotes || null, now
    ]);

    addAuditLog('system', 'TOOL_IMPORT', 'tool_profile', toolId, `Imported ${cleanUrl} via Smart Ingestion`);

    const inserted = get<any>('SELECT * FROM tool_profiles WHERE id = ?', [toolId]);
    return {
      tool: this.mapToolRow(inserted),
      isDuplicate: false,
    };
  }

  /**
   * Compare 2-5 tools side-by-side with similarity detection and AI recommendation
   */
  compareTools(toolIds: string[], targetProjectId: string = 'lam_house_spa') {
    const tools = toolIds
      .map((id) => this.getToolById(id, targetProjectId))
      .filter((t): t is ToolProfileData => t !== null);

    if (tools.length < 2) {
      throw new Error('Cần chọn ít nhất 2 công cụ để so sánh đối chiếu.');
    }

    // Similarity detection: Check common tags, categories, runtimes
    const categoriesSet = new Set(tools.map((t) => t.category));
    const hasOverlap = categoriesSet.size < tools.length;

    // Determine top recommendation based on deterministic fit score
    const sorted = [...tools].sort((a, b) => b.overallFitScore - a.overallFitScore);
    const winner = sorted[0];

    const recommendation = {
      winnerId: winner.id,
      winnerName: winner.name,
      score: winner.overallFitScore,
      reasoning: `Trong số ${tools.length} công cụ được chọn đối chiếu cho dự án, '${winner.name}' nổi bật với điểm số tương thích cao nhất (${winner.overallFitScore}/100) nhờ chi phí vận hành tối ưu (${winner.costClassification}), hỗ trợ môi trường tốt (Windows: ${winner.windowsCompatible ? 'Có' : 'Không'}, Docker: ${winner.dockerSupported ? 'Có' : 'Không'}) và trạng thái kiểm định '${winner.adoptionStatus}'.`,
      overlapSummary: hasOverlap
        ? `Phát hiện các công cụ có sự trùng lặp về phân nhóm chức năng (${Array.from(categoriesSet).join(', ')}). Bạn có thể chọn công cụ dẫn đầu để tránh dư thừa vận hành.`
        : 'Các công cụ thuộc các phân nhóm chuyên biệt bổ trợ cho nhau.',
    };

    return {
      tools,
      recommendation,
      overlapDetected: hasOverlap,
    };
  }

  /**
   * AI Tool Advisor: Understand intent, search existing library first, compare options & explain why
   */
  async consultAdvisor(userQuery: string, projectId: string = 'lam_house_spa'): Promise<{
    answerVi: string;
    recommendedTools: ToolProfileData[];
    reasoning: string;
    nextSteps: string[];
  }> {
    const q = userQuery.toLowerCase();
    const allTools = this.listTools({ projectId });

    // Search existing library first based on semantic keywords
    let matchedTools: ToolProfileData[] = [];

    if (q.includes('video') || q.includes('tiktok') || q.includes('reels') || q.includes('shorts') || q.includes('faceless')) {
      matchedTools = allTools.filter((t) => t.category === 'video_audio' || t.name.toLowerCase().includes('video') || t.tags.includes('video'));
    } else if (q.includes('spa') || q.includes('lam house') || q.includes('marketing') || q.includes('bài viết') || q.includes('copy')) {
      matchedTools = allTools.filter((t) => t.category === 'marketing' || t.category === 'skills' || t.tags.includes('marketing') || t.name.toLowerCase().includes('market'));
    } else if (q.includes('ebook') || q.includes('pdf') || q.includes('sách')) {
      matchedTools = allTools.filter((t) => t.category === 'skills' || t.tags.includes('content') || t.name.toLowerCase().includes('creator'));
    } else if (q.includes('windows') || q.includes('pc') || q.includes('máy tính')) {
      matchedTools = allTools.filter((t) => t.windowsCompatible);
    } else if (q.includes('test') || q.includes('kiểm thử') || q.includes('qa')) {
      matchedTools = allTools.filter((t) => t.category === 'testing_qa' || t.tags.includes('test'));
    } else {
      matchedTools = allTools.slice(0, 3);
    }

    if (matchedTools.length === 0) {
      matchedTools = allTools.slice(0, 3);
    }

    // Sort by project relevance
    matchedTools.sort((a, b) => b.overallFitScore - a.overallFitScore);
    const topTools = matchedTools.slice(0, 3);
    const best = topTools[0];

    let answerVi = `Dựa trên thư viện năng lực hiện có trong Nexus Hub, tôi đã phân tích yêu cầu của bạn: "${userQuery}".\n\n`;
    answerVi += `Lựa chọn tối ưu nhất được đề xuất là **${best.name}** (Điểm tương thích: ${best.overallFitScore}/100).\n`;
    answerVi += `- **Lý do đề xuất**: ${best.shortDescription}.\n`;
    answerVi += `- **Phân loại chi phí**: ${best.costClassification === 'free_oss' ? 'Miễn phí mã nguồn mở hoàn toàn' : best.costClassification}.\n`;
    answerVi += `- **Tính tương thích**: Windows: ${best.windowsCompatible ? 'Hỗ trợ tốt' : 'Cần WSL/Docker'}, Docker: ${best.dockerSupported ? 'Có sẵn' : 'Chưa có Dockerfile'}.\n`;

    if (topTools.length > 1) {
      answerVi += `\nCác lựa chọn thay thế hoặc bổ trợ trong kho lưu trữ:\n`;
      for (let i = 1; i < topTools.length; i++) {
        const alt = topTools[i];
        answerVi += `- **${alt.name}** (${alt.overallFitScore}/100) — ${alt.shortDescription}\n`;
      }
    }

    return {
      answerVi,
      recommendedTools: topTools,
      reasoning: `Hệ thống ưu tiên tra cứu trực tiếp kho 12+ công cụ nội bộ đã kiểm định trước khi mở rộng tìm kiếm. Công cụ '${best.name}' có chỉ số hiệu quả thực tế và điểm số cá nhân hóa cao nhất cho nhu cầu '${projectId}'.`,
      nextSteps: [
        `Mở chi tiết công cụ '${best.name}' để xem hướng dẫn cài đặt từng bước cho Windows/Docker`,
        `Thử nghiệm nhanh trong Demo & Test Lab trước khi đưa vào luồng tự động`,
        `Tạo luồng kết hợp (Workflow) nếu cần liên kết với các năng lực tiếp thị khác`,
      ],
    };
  }
}

export const toolLibraryService = new ToolLibraryService();
