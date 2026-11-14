export interface HubClientConfig {
  baseUrl?: string;
  apiKey?: string;
}

export class CapabilityHubClient {
  private baseUrl: string;
  private apiKey?: string;

  constructor(config: HubClientConfig = {}) {
    this.baseUrl = config.baseUrl || '';
    this.apiKey = config.apiKey;
  }

  setApiKey(key: string) {
    this.apiKey = key;
    if (typeof window !== 'undefined') {
      localStorage.setItem('nexus_hub_api_key', key);
    }
  }

  getApiKey(): string {
    return this.apiKey || (typeof window !== 'undefined' ? localStorage.getItem('nexus_hub_api_key') || 'ais_admin_key_sec_ops_master' : 'ais_admin_key_sec_ops_master');
  }

  private async request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    const activeKey = this.apiKey || (typeof window !== 'undefined' ? localStorage.getItem('nexus_hub_api_key') || 'ais_admin_key_sec_ops_master' : undefined);
    if (activeKey) {
      headers['X-API-Key'] = activeKey;
    }

    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  }

  // Capabilities
  async getCapabilities(filter?: { category?: string; readiness?: string; search?: string }) {
    const params = new URLSearchParams(filter as any).toString();
    return this.request<{ total: number; capabilities: any[] }>(`/api/v1/capabilities?${params}`);
  }

  async getCapability(id: string) {
    return this.request<any>(`/api/v1/capabilities/${id}`);
  }

  async estimateJob(id: string, input: Record<string, any>) {
    return this.request<any>(`/api/v1/capabilities/${id}/estimate`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async submitJob(id: string, input: Record<string, any>, options?: { requiresApproval?: boolean }) {
    return this.request<any>(`/api/v1/capabilities/${id}/jobs`, {
      method: 'POST',
      body: JSON.stringify({ input, ...options }),
    });
  }

  // Jobs
  async getJobs(limit: number = 50) {
    return this.request<{ total: number; jobs: any[] }>(`/api/v1/jobs?limit=${limit}`);
  }

  async getJob(id: string) {
    return this.request<any>(`/api/v1/jobs/${id}`);
  }

  async cancelJob(id: string) {
    return this.request<any>(`/api/v1/jobs/${id}/cancel`, { method: 'POST' });
  }

  async approveJob(id: string, reason?: string) {
    return this.request<any>(`/api/v1/jobs/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Repositories & Skills
  async getRepositories() {
    return this.request<{ total: number; repositories: any[] }>('/api/v1/repositories');
  }

  async addRepository(data: { url: string; name?: string; description?: string }) {
    return this.request<any>('/api/v1/repositories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRepoStatus(repoId: string, status: string) {
    return this.request<any>(`/api/v1/repositories/${repoId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  async getSkills() {
    return this.request<{ total: number; skills: any[] }>('/api/v1/skills');
  }

  // Workflows
  async getWorkflows() {
    return this.request<{ total: number; workflows: any[] }>('/api/v1/workflows');
  }

  async executeWorkflow(workflowId: string, input: Record<string, any>) {
    return this.request<any>(`/api/v1/workflows/${workflowId}/execute`, {
      method: 'POST',
      body: JSON.stringify({ input }),
    });
  }

  // Analytics, Workers & Proofs of Concept
  async getAnalytics() {
    return this.request<any>('/api/v1/analytics/costs');
  }

  async getAuditLogs() {
    return this.request<{ total: number; logs: any[] }>('/api/v1/audit');
  }

  async getWorkers() {
    return this.request<{ total: number; workers: any[] }>('/api/v1/workers');
  }

  async getClientApps() {
    return this.request<{ total: number; apps: any[] }>('/api/v1/apps');
  }

  async getPocStatus() {
    return this.request<{ proofs: any[] }>('/api/v1/poc/status');
  }

  async runPoc(pocId: string) {
    return this.request<any>('/api/v1/poc/run', {
      method: 'POST',
      body: JSON.stringify({ pocId }),
    });
  }

  // Unified Tool Library
  async getTools(filter?: { category?: string; adoptionStatus?: string; costClassification?: string; projectId?: string; search?: string; limit?: number }) {
    const params = new URLSearchParams(filter as any).toString();
    return this.request<{ total: number; tools: any[] }>(`/api/v1/tools?${params}`);
  }

  async getToolById(id: string, projectId?: string) {
    const q = projectId ? `?projectId=${projectId}` : '';
    return this.request<any>(`/api/v1/tools/${id}${q}`);
  }

  async importTool(url: string, userNotes?: string) {
    return this.request<{ tool: any; isDuplicate: boolean }>('/api/v1/tools/import', {
      method: 'POST',
      body: JSON.stringify({ url, userNotes }),
    });
  }

  async compareTools(toolIds: string[], targetProjectId?: string) {
    return this.request<{ tools: any[]; recommendation: any; overlapDetected: boolean }>('/api/v1/tools/compare', {
      method: 'POST',
      body: JSON.stringify({ toolIds, targetProjectId }),
    });
  }

  // AI Tool Advisor
  async consultAdvisor(query: string, projectId?: string) {
    return this.request<{ answerVi: string; recommendedTools: any[]; reasoning: string; nextSteps: string[] }>('/api/v1/advisor/chat', {
      method: 'POST',
      body: JSON.stringify({ query, projectId }),
    });
  }

  // Projects
  async getProjects() {
    return this.request<{ total: number; projects: any[] }>('/api/v1/projects');
  }

  // Demo & Test Lab
  async getTestRuns() {
    return this.request<{ total: number; testRuns: any[] }>('/api/v1/test-lab');
  }

  async planTest(data: { toolId: string; testMethod?: string; testPlan?: string; tester?: string }) {
    return this.request<any>('/api/v1/test-lab/plan', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async runTest(testId: string) {
    return this.request<any>('/api/v1/test-lab/run', {
      method: 'POST',
      body: JSON.stringify({ testId }),
    });
  }

  // Settings
  async getSettings() {
    return this.request<Record<string, any>>('/api/v1/settings');
  }

  async updateSettings(data: { scoring_weights?: any; default_project?: string }) {
    return this.request<any>('/api/v1/settings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Video & Research Expansion
  async getVideoAuditContracts() {
    return this.request<any>('/api/v1/video/audit-contracts');
  }

  async updateVideoStoragePolicy(data: { projectsDir?: string; cacheDir?: string; outputDir?: string; disallowSystemDriveC?: boolean }) {
    return this.request<any>('/api/v1/video/storage-policy', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVideoEngines() {
    return this.request<{ total: number; engines: any[] }>('/api/v1/video/engines');
  }

  async updateVideoEngineStatus(engineId: string, maturityStatus: 'mock' | 'configured' | 'tested' | 'production_ready') {
    return this.request<any>(`/api/v1/video/engines/${engineId}/status`, {
      method: 'POST',
      body: JSON.stringify({ maturityStatus }),
    });
  }

  async getResearchReferences(projectId?: string) {
    const q = projectId && projectId !== 'all' ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request<{ total: number; references: any[] }>(`/api/v1/video/references${q}`);
  }

  async analyzeResearchReference(data: {
    projectId: string;
    title: string;
    sourceUrl: string;
    platform?: string;
    authorHandle?: string;
    licenseOrRights?: string;
    transcript?: string;
    audienceComments?: string;
  }) {
    return this.request<any>('/api/v1/video/references/analyze', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVideoInspirations(filters?: { projectId?: string; engineId?: string; testedOnly?: boolean }) {
    const params = new URLSearchParams();
    if (filters?.projectId && filters.projectId !== 'all') params.set('projectId', filters.projectId);
    if (filters?.engineId && filters.engineId !== 'all') params.set('engineId', filters.engineId);
    if (filters?.testedOnly) params.set('testedOnly', 'true');
    const q = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ total: number; inspirations: any[] }>(`/api/v1/video/inspirations${q}`);
  }

  async createVideoInspiration(data: {
    projectId: string;
    referenceId?: string;
    title: string;
    prompt: string;
    style: string;
    tags?: string[];
    techniqueCategory?: string;
    engineId: string;
    headline?: string;
    beats?: string[];
  }) {
    return this.request<any>('/api/v1/video/inspirations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProductionBriefs(projectId?: string) {
    const q = projectId && projectId !== 'all' ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request<{ total: number; briefs: any[] }>(`/api/v1/video/briefs${q}`);
  }

  async createProductionBrief(data: {
    projectId: string;
    sourceAppId?: string;
    referenceId?: string;
    title: string;
    goal: string;
    videoCategory?: string;
    targetAspect?: string;
    budgetCapUsd?: number;
    selectedEngineId?: string;
  }) {
    return this.request<any>('/api/v1/video/briefs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async approveBriefBudget(briefId: string) {
    return this.request<any>(`/api/v1/video/briefs/${briefId}/approve-budget`, {
      method: 'POST',
    });
  }

  async renderBriefDraft(briefId: string) {
    return this.request<any>(`/api/v1/video/briefs/${briefId}/render-draft`, {
      method: 'POST',
    });
  }

  async reviewBrief(briefId: string, decision: 'approve' | 'reject', notes?: string) {
    return this.request<any>(`/api/v1/video/briefs/${briefId}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision, notes }),
    });
  }

  async getEngineBenchmarks(briefId?: string) {
    const q = briefId && briefId !== 'all' ? `?briefId=${encodeURIComponent(briefId)}` : '';
    return this.request<{ total: number; benchmarks: any[] }>(`/api/v1/video/benchmarks${q}`);
  }

  async runEngineBenchmark(briefId: string, engineIds: string[]) {
    return this.request<{ total: number; results: any[] }>('/api/v1/video/benchmarks/run', {
      method: 'POST',
      body: JSON.stringify({ briefId, engineIds }),
    });
  }
}

export const hubClient = new CapabilityHubClient();

