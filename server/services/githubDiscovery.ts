export interface GitHubDiscoveryResult {
  name: string;
  owner: string;
  url: string;
  branch: string;
  pinnedCommit: string;
  license: string;
  licensePermitted: boolean;
  status: 'discovered' | 'needs_review' | 'reviewed';
  description: string;
  category: 'skills' | 'video_audio' | 'testing_qa' | 'desktop_agent' | 'cli_tools';
  detectedSkillPacks: string[];
  detectedRuntimes: ('cli' | 'rest_api' | 'mcp' | 'library' | 'model_runtime' | 'prompt_skill')[];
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

export async function discoverGitHubRepository(repoUrl: string): Promise<GitHubDiscoveryResult> {
  // Parse owner and repo from URL: e.g. https://github.com/owner/repo or https://github.com/owner/repo/tree/main/subpath
  const cleanUrl = repoUrl.trim().replace(/\/+$/, '');
  const match = cleanUrl.match(/github\.com\/([^\/]+)\/([^\/]+)(?:\/tree\/([^\/]+)(?:\/(.*))?)?/);
  if (!match) {
    throw new Error('Đường dẫn GitHub không hợp lệ. Định dạng yêu cầu: https://github.com/owner/repo');
  }

  const owner = match[1];
  const repo = match[2];
  const requestedBranch = match[3];
  const nestedPath = match[4];

  const headers: Record<string, string> = {
    'User-Agent': 'Nexus-AI-Capability-Hub/1.0',
    'Accept': 'application/vnd.github.v3+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  // 1. Fetch real Repository Metadata
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      throw new Error(`Kho lưu trữ GitHub '${owner}/${repo}' không tồn tại hoặc ở chế độ riêng tư (Private).`);
    }
    if (repoRes.status === 403) {
      throw new Error('GitHub API rate limit exceeded. Vui lòng thử lại sau.');
    }
    throw new Error(`Lỗi kết nối GitHub API: HTTP ${repoRes.status}`);
  }
  const repoData = await repoRes.json();

  const branch = requestedBranch || repoData.default_branch || 'main';
  const description = repoData.description || `Kho lưu trữ ${owner}/${repo}`;
  const rawLicense = repoData.license?.spdx_id || repoData.license?.name || 'Unlicensed';

  // License compliance check
  const permittedLicenses = ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0'];
  const licensePermitted = permittedLicenses.includes(rawLicense) || rawLicense.includes('MIT') || rawLicense.includes('Apache');

  // 2. Fetch real Commit SHA
  let pinnedCommit = '';
  try {
    const commitRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${branch}`, { headers });
    if (commitRes.ok) {
      const commitData = await commitRes.json();
      pinnedCommit = commitData.sha || '';
    }
  } catch (_) {}

  if (!pinnedCommit) {
    pinnedCommit = 'unknown_sha_ref';
  }

  // 3. Fetch real README snippet
  let readmeSnippet = '';
  try {
    const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers });
    if (readmeRes.ok) {
      const readmeData = await readmeRes.json();
      if (readmeData.content && readmeData.encoding === 'base64') {
        const decoded = Buffer.from(readmeData.content, 'base64').toString('utf8');
        readmeSnippet = decoded.split('\n').slice(0, 30).join('\n');
      }
    }
  } catch (_) {}

  if (!readmeSnippet) {
    readmeSnippet = `# ${repoData.name}\n${description}`;
  }

  // 4. Fetch real Git Tree to detect SKILL.md, package manifests, and runtimes without executing code
  const detectedSkillPacks: string[] = [];
  const detectedRuntimesSet = new Set<'cli' | 'rest_api' | 'mcp' | 'library' | 'model_runtime' | 'prompt_skill'>();
  let hasDockerfile = false;
  let hasPython = false;
  let hasNode = false;
  let hasMcp = false;

  try {
    const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, { headers });
    if (treeRes.ok) {
      const treeData = await treeRes.json();
      const files: Array<{ path: string; type: string }> = treeData.tree || [];

      for (const f of files) {
        const p = f.path.toLowerCase();
        if (nestedPath && !f.path.startsWith(nestedPath)) continue;

        // Detect SKILL.md files
        if (p.endsWith('skill.md') || p.includes('.skill.md')) {
          detectedSkillPacks.push(f.path);
          detectedRuntimesSet.add('prompt_skill');
        }

        // Detect manifests
        if (p.endsWith('dockerfile') || p.includes('docker-compose')) {
          hasDockerfile = true;
          detectedRuntimesSet.add('cli');
        }
        if (p.endsWith('requirements.txt') || p.endsWith('pyproject.toml') || p.endsWith('setup.py')) {
          hasPython = true;
          detectedRuntimesSet.add('library');
        }
        if (p.endsWith('package.json')) {
          hasNode = true;
          detectedRuntimesSet.add('library');
        }
        if (p.includes('mcp.json') || p.includes('mcp') || p.includes('modelcontextprotocol')) {
          hasMcp = true;
          detectedRuntimesSet.add('mcp');
        }
        if (p.includes('api') || p.includes('server') || p.includes('app.py') || p.includes('main.py') || p.includes('server.ts')) {
          detectedRuntimesSet.add('rest_api');
        }
        if (p.includes('weights') || p.includes('diffusers') || p.includes('model.py') || p.includes('checkpoint')) {
          detectedRuntimesSet.add('model_runtime');
        }
      }
    }
  } catch (_) {}

  if (detectedRuntimesSet.size === 0) {
    detectedRuntimesSet.add(detectedSkillPacks.length > 0 ? 'prompt_skill' : 'library');
  }

  // 5. Categorize based on topics and detected capabilities
  const topics: string[] = repoData.topics || [];
  let category: 'skills' | 'video_audio' | 'testing_qa' | 'desktop_agent' | 'cli_tools' = 'skills';

  const topicsStr = topics.join(' ').toLowerCase();
  if (topicsStr.includes('video') || topicsStr.includes('audio') || topicsStr.includes('ffmpeg') || repo.toLowerCase().includes('video')) {
    category = 'video_audio';
  } else if (topicsStr.includes('test') || topicsStr.includes('qa') || topicsStr.includes('e2e') || repo.toLowerCase().includes('test')) {
    category = 'testing_qa';
  } else if (topicsStr.includes('desktop') || topicsStr.includes('browser') || topicsStr.includes('agent-desktop')) {
    category = 'desktop_agent';
  } else if (topicsStr.includes('cli') || topicsStr.includes('terminal')) {
    category = 'cli_tools';
  } else if (detectedSkillPacks.length > 0 || topicsStr.includes('skill')) {
    category = 'skills';
  }

  // 6. Security Profile & Invariant:
  // "New repositories must start as DISCOVERED or NEEDS_REVIEW, never automatically APPROVED."
  const requiresApproval = hasDockerfile || rawLicense.startsWith('GPL') || category === 'video_audio' || category === 'desktop_agent';

  return {
    name: repoData.name,
    owner: repoData.owner.login,
    url: repoData.html_url,
    branch,
    pinnedCommit,
    license: rawLicense,
    licensePermitted,
    status: 'needs_review', // ALWAYS starts as needs_review, never approved!
    description,
    category,
    detectedSkillPacks: detectedSkillPacks.slice(0, 15),
    detectedRuntimes: Array.from(detectedRuntimesSet),
    securityProfile: {
      requiresApprovalForExec: requiresApproval,
      containerIsolation: hasDockerfile ? 'strict_sandbox' : 'wasm_isolate',
      networkEgressPolicy: hasDockerfile ? 'restricted' : 'outbound_api_only',
      allowedPermissions: requiresApproval ? ['fs:sandboxed_read'] : ['model:generateContent', 'skill:read'],
    },
    readmeSnippet,
    lastScannedAt: new Date().toISOString(),
    capabilitiesCount: Math.max(1, detectedSkillPacks.length),
  };
}
