import React, { useState, useEffect } from 'react';
import { RepositoryMetadata } from '../types';
import { hubClient } from '../api/client';
import { GitBranch, Shield, Plus, CheckCircle2, AlertTriangle, ExternalLink, Code2, Box, RefreshCw, X, ShieldCheck } from 'lucide-react';

export const RepositoryLibrary: React.FC = () => {
  const [repositories, setRepositories] = useState<RepositoryMetadata[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<RepositoryMetadata | null>(null);

  // Add Repo Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [repoName, setRepoName] = useState('');
  const [repoDesc, setRepoDesc] = useState('');
  const [adding, setAdding] = useState(false);

  const loadRepos = async () => {
    try {
      setLoading(true);
      const res = await hubClient.getRepositories();
      setRepositories(res.repositories || []);
      if (!selectedRepo && res.repositories?.length > 0) {
        setSelectedRepo(res.repositories[0]);
      } else if (selectedRepo) {
        const updated = res.repositories.find((r: RepositoryMetadata) => r.id === selectedRepo.id);
        if (updated) setSelectedRepo(updated);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách repositories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRepos();
  }, []);

  const handleAddRepository = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.startsWith('https://github.com/')) {
      alert('Vui lòng cung cấp URL GitHub hợp lệ (dạng https://github.com/owner/repo).');
      return;
    }

    try {
      setAdding(true);
      const newRepo = await hubClient.addRepository({
        url: repoUrl,
        name: repoName || undefined,
        description: repoDesc || undefined,
      });
      setRepositories((prev) => [newRepo, ...prev]);
      setSelectedRepo(newRepo);
      setIsModalOpen(false);
      setRepoUrl('');
      setRepoName('');
      setRepoDesc('');
    } catch (err: any) {
      alert(`Đăng ký kho mã nguồn thất bại: ${err.message}`);
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateStatus = async (repoId: string, status: string) => {
    try {
      const updated = await hubClient.updateRepoStatus(repoId, status);
      setRepositories((prev) => prev.map((r) => (r.id === repoId ? updated : r)));
      if (selectedRepo?.id === repoId) setSelectedRepo(updated);
    } catch (err: any) {
      alert(`Cập nhật trạng thái thất bại: ${err.message}`);
    }
  };

  const filteredRepos = repositories.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.owner.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.license.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Title & Add Repo CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Kho Lưu trữ Mã nguồn (Repository Registry)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Quản lý upstream GitHub, ghim phiên bản commit (pinned commit), kiểm toán giấy phép và phân quyền sandbox.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors whitespace-nowrap self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Đăng ký Kho Git Mới</span>
        </button>
      </div>

      {/* Main Layout: List & Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Repositories List */}
        <div className="lg:col-span-5 space-y-3">
          <input
            type="text"
            placeholder="Tìm theo tên, chủ sở hữu, giấy phép..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />

          <div className="space-y-2 max-h-[750px] overflow-y-auto pr-1">
            {filteredRepos.map((repo) => {
              const isSelected = selectedRepo?.id === repo.id;
              return (
                <div
                  key={repo.id}
                  onClick={() => setSelectedRepo(repo)}
                  className={`p-3.5 rounded border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-800/95 border-indigo-500 shadow-md ring-1 ring-indigo-500/20'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 overflow-hidden">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                        <span>{repo.owner}</span>
                        <span>/</span>
                        <span className="text-white font-semibold">{repo.name}</span>
                      </div>
                      <span className="text-xs text-slate-400 line-clamp-1 font-sans">{repo.description}</span>
                    </div>

                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded shrink-0 font-semibold ${
                        repo.status === 'approved'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : repo.status === 'testing'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : repo.status === 'needs_review'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {repo.status === 'approved'
                        ? 'ĐÃ DUYỆT'
                        : repo.status === 'testing'
                        ? 'KIỂM THỬ'
                        : repo.status === 'needs_review'
                        ? 'CẦN DUYỆT'
                        : repo.status === 'discovered'
                        ? 'MỚI QUÉT'
                        : 'XEM XÉT'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                    <span>Bản quyền: {repo.license}</span>
                    <span className="text-slate-600">·</span>
                    <span>Commit: {repo.pinnedCommit.substring(0, 7)}</span>
                    <span className="text-slate-600">·</span>
                    <span>{repo.detectedSkillPacks.length} kỹ năng</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Repository Detailed Inspection */}
        <div className="lg:col-span-7">
          {selectedRepo ? (
            <div className="p-5 rounded border border-slate-800 bg-slate-900 space-y-5">
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <span className="text-indigo-400 uppercase">{selectedRepo.category}</span>
                    <span>·</span>
                    <span>Ghim commit: {selectedRepo.pinnedCommit.substring(0, 10)}</span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">
                    {selectedRepo.owner} / {selectedRepo.name}
                  </h2>
                  <a
                    href={selectedRepo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-1 font-mono"
                  >
                    <span>{selectedRepo.url}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* State Transition Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">Trạng thái:</span>
                  <select
                    value={selectedRepo.status}
                    onChange={(e) => handleUpdateStatus(selectedRepo.id, e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded px-2.5 py-1 font-mono focus:outline-none"
                  >
                    <option value="reviewed">Đang xem xét (Reviewed)</option>
                    <option value="testing">Đang thử nghiệm (Testing)</option>
                    <option value="approved">Đã phê duyệt (Approved)</option>
                    <option value="disabled">Đã vô hiệu hóa (Disabled)</option>
                  </select>
                </div>
              </div>

              {/* Security & Sandbox Audit Strip */}
              <div className="p-4 rounded bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <span className="font-semibold text-slate-200 block uppercase tracking-wider text-[11px]">
                  Hồ sơ Bảo mật & Mức độ Cách ly (Security Profile)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Kiểu Sandbox:</span>
                    <span className="text-white font-medium">{selectedRepo.securityProfile.containerIsolation}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Chính sách Mạng:</span>
                    <span className="text-white font-medium">{selectedRepo.securityProfile.networkEgressPolicy}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Duyệt trước Thực thi:</span>
                    <span className={selectedRepo.securityProfile.requiresApprovalForExec ? 'text-amber-400 font-semibold' : 'text-emerald-400'}>
                      {selectedRepo.securityProfile.requiresApprovalForExec ? 'Bắt buộc Duyệt' : 'Tự động Chạy'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Detected Skill Packs and Runtimes */}
              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-300 uppercase tracking-wider block text-[11px]">
                  Môi trường Runtime & Gói Kỹ năng (SKILL.md) Phát hiện
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedRepo.detectedRuntimes.map((rt, i) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 font-mono text-[11px]">
                      runtime: {rt}
                    </span>
                  ))}
                  {selectedRepo.detectedSkillPacks.map((sk, i) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/80 text-indigo-300 font-mono text-[11px]">
                      skill: {sk}
                    </span>
                  ))}
                  {selectedRepo.detectedSkillPacks.length === 0 && (
                    <span className="text-slate-500 italic text-[11px]">
                      Không có tệp SKILL.md độc lập (Kho ứng dụng/công cụ container)
                    </span>
                  )}
                </div>
              </div>

              {/* Safe Readme Snippet */}
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-300 uppercase tracking-wider block text-[11px]">
                  Trích xuất Tệp README & Manifest An toàn
                </span>
                <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-48 leading-relaxed">
                  {selectedRepo.readmeSnippet}
                </pre>
                <span className="text-[10px] text-slate-500 block">
                  Đã quét an toàn lúc {new Date(selectedRepo.lastScannedAt).toLocaleString('vi-VN')} mà không chạy bất kỳ mã độc hại nào.
                </span>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-800 rounded text-slate-500 text-sm">
              Chọn một kho lưu trữ để kiểm tra bản quyền, mức độ cách ly và kỹ năng phát hiện.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Register Repository */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAddRepository}
            className="bg-slate-900 border border-slate-800 rounded-lg max-w-lg w-full p-5 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Đăng ký Kho Git Upstream Mới</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Đường dẫn GitHub URL *</label>
              <input
                type="url"
                required
                placeholder="https://github.com/owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Tên hiển thị tùy chọn</label>
              <input
                type="text"
                placeholder="vd: Kho Kỹ năng Tự động hóa"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Mô tả ngắn</label>
              <textarea
                rows={2}
                placeholder="Tóm tắt công năng của kho lưu trữ..."
                value={repoDesc}
                onChange={(e) => setRepoDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="p-3 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1 font-sans">
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tiêu chuẩn Khám phá An toàn (Safe Discovery):</span>
              </span>
              <p>Hệ thống chỉ quét cấu trúc tệp tin, AST và manifest. Tuyệt đối không tự ý chạy các script cài đặt (npm install, pip install, setup.py).</p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 text-slate-300 hover:text-white"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={adding}
                className="px-4 py-1.5 font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded disabled:bg-slate-700 shadow-sm"
              >
                {adding ? 'Đang phân tích...' : 'Đăng ký & Quét Manifest'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
