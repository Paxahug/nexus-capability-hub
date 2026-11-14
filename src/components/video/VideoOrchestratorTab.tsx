import React, { useEffect, useState } from 'react';
import { hubClient } from '../../api/client';
import { Film, Play, CheckCircle2, XCircle, ShieldCheck, DollarSign, Gauge, AlertTriangle, Plus } from 'lucide-react';

interface VideoOrchestratorTabProps {
  briefs: any[];
  engines: any[];
  references: any[];
  benchmarks: any[];
  prefillBrief?: {
    projectId?: string;
    referenceId?: string;
    title?: string;
    goal?: string;
    videoCategory?: string;
    selectedEngineId?: string;
  } | null;
  onRefresh: () => void;
}

const BRIEF_STATUS_VI: Record<string, string> = {
  storyboard_ready: '1. Đã dựng Storyboard',
  qc_review: '2. Đã render MP4 · Chờ duyệt QC & Xuất bản',
  approved_for_export: '3. Đã phê duyệt xuất bản',
  rejected: 'Đã từ chối / Cần chỉnh sửa',
};

export const VideoOrchestratorTab: React.FC<VideoOrchestratorTabProps> = ({
  briefs,
  engines,
  references,
  benchmarks,
  prefillBrief,
  onRefresh,
}) => {
  const [selectedBriefId, setSelectedBriefId] = useState<string>(briefs[0]?.id || '');
  const [showCreateForm, setShowCreateForm] = useState(Boolean(prefillBrief));

  const [projectId, setProjectId] = useState(prefillBrief?.projectId || 'lam_house_spa');
  const [referenceId, setReferenceId] = useState(prefillBrief?.referenceId || references[0]?.id || '');
  const [title, setTitle] = useState(prefillBrief?.title || '');
  const [goal, setGoal] = useState(prefillBrief?.goal || '');
  const [videoCategory, setVideoCategory] = useState(prefillBrief?.videoCategory || 'short_promo');
  const [targetAspect, setTargetAspect] = useState('9:16');
  const [budgetCapUsd, setBudgetCapUsd] = useState('0');
  const [selectedEngineId, setSelectedEngineId] = useState(prefillBrief?.selectedEngineId || '');

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [reviewNotes, setReviewNotes] = useState('Đạt chuẩn hình ảnh & bản quyền, đồng ý xuất bản.');

  // Benchmark selection state
  const [benchEngineIds, setBenchEngineIds] = useState<string[]>([
    'engine_ffmpeg',
    'engine_givemotion',
    'engine_cinematic_skill',
    'engine_ai_video_veo',
  ]);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (prefillBrief) {
      setShowCreateForm(true);
      if (prefillBrief.projectId) setProjectId(prefillBrief.projectId);
      if (prefillBrief.referenceId) setReferenceId(prefillBrief.referenceId);
      if (prefillBrief.title) setTitle(prefillBrief.title);
      if (prefillBrief.goal) setGoal(prefillBrief.goal);
      if (prefillBrief.videoCategory) setVideoCategory(prefillBrief.videoCategory);
      if (prefillBrief.selectedEngineId) setSelectedEngineId(prefillBrief.selectedEngineId);
    }
  }, [prefillBrief]);

  const activeBrief = briefs.find((b) => b.id === selectedBriefId) || briefs[0];

  const handleCreateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('create');
    setActionMsg(null);
    try {
      const created = await hubClient.createProductionBrief({
        projectId,
        referenceId: referenceId || undefined,
        title,
        goal,
        videoCategory,
        targetAspect,
        budgetCapUsd: Number(budgetCapUsd || 0),
        selectedEngineId: selectedEngineId || undefined,
      });
      setSelectedBriefId(created.id);
      setTitle('');
      setGoal('');
      setShowCreateForm(false);
      setActionMsg({ text: `Đã tạo Production Brief '${created.title}' (Engine tự chọn: ${created.selectedEngineId}).`, ok: true });
      onRefresh();
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setBusyAction(null);
    }
  };

  const handleApproveBudget = async () => {
    if (!activeBrief) return;
    setBusyAction('budget');
    setActionMsg(null);
    try {
      await hubClient.approveBriefBudget(activeBrief.id);
      setActionMsg({ text: 'Đã phê duyệt ngân sách cho Production Brief.', ok: true });
      onRefresh();
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRenderDraft = async () => {
    if (!activeBrief) return;
    setBusyAction('render');
    setActionMsg(null);
    try {
      const updated = await hubClient.renderBriefDraft(activeBrief.id);
      setActionMsg({
        text: `Đã render xong MP4 thực tế (${(updated.draftMetadata?.sizeBytes / 1024).toFixed(1)} KB trong ${updated.draftMetadata?.renderTimeMs} ms) qua FFmpeg.`,
        ok: true,
      });
      onRefresh();
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setBusyAction(null);
    }
  };

  const handleReview = async (decision: 'approve' | 'reject') => {
    if (!activeBrief) return;
    setBusyAction(decision);
    setActionMsg(null);
    try {
      await hubClient.reviewBrief(activeBrief.id, decision, reviewNotes);
      setActionMsg({
        text: decision === 'approve' ? 'Đã phê duyệt xuất bản Production Brief.' : 'Đã từ chối bản nháp và ghi chú chỉnh sửa.',
        ok: decision === 'approve',
      });
      onRefresh();
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setBusyAction(null);
    }
  };

  const toggleBenchEngine = (id: string) => {
    setBenchEngineIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleRunBenchmark = async () => {
    if (!activeBrief || benchEngineIds.length === 0) return;
    setBusyAction('benchmark');
    setActionMsg(null);
    try {
      const res = await hubClient.runEngineBenchmark(activeBrief.id, benchEngineIds);
      const passed = res.results.filter((r: any) => r.status === 'passed').length;
      const blocked = res.results.filter((r: any) => r.status === 'blocked').length;
      setActionMsg({
        text: `Benchmark hoàn tất trên ${res.total} engines: ${passed} chạy thực thành công, ${blocked} bị chặn trung thực do thiếu dependency/ngân sách.`,
        ok: true,
      });
      onRefresh();
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {actionMsg && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            actionMsg.ok
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
              : 'bg-rose-950/60 border-rose-800 text-rose-200'
          }`}
        >
          {actionMsg.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
          <span>{actionMsg.text}</span>
        </div>
      )}

      {/* Top Section: Production Orchestrator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Brief Queue & Create Button */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Danh sách Production Brief</h3>
              <button
                type="button"
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showCreateForm ? 'Đóng' : 'Tạo Brief'}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {briefs.map((b) => {
                const selected = activeBrief?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBriefId(b.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selected
                        ? 'bg-indigo-950/40 border-indigo-600'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white line-clamp-1">{b.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-slate-400">
                      <span>{b.projectId}</span>
                      <span>·</span>
                      <span>{b.selectedEngineId}</span>
                      <span>·</span>
                      <span className={b.publishApproved ? 'text-emerald-400' : 'text-amber-400'}>
                        {b.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateBrief} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Tạo Production Brief mới</h4>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Dự án</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="lam_house_spa">Lam House Spa</option>
                    <option value="faceless_video">Faceless / Affiliate</option>
                    <option value="content_studio">Content Studio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Thể loại Video</label>
                  <select
                    value={videoCategory}
                    onChange={(e) => setVideoCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="short_promo">Short Promo (TikTok/Reels)</option>
                    <option value="explainer_motion">Explainer Motion Graphics</option>
                    <option value="documentary_pan">Documentary Photo Pan</option>
                    <option value="experimental_animation">Multi-Agent Review</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Tiêu đề Video *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Lam House Spa — 3 bước phục hồi da"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mục tiêu chuyển đổi *</label>
                <textarea
                  required
                  rows={2}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Thu hút khách đặt lịch soi da miễn phí..."
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Khung hình</label>
                  <select
                    value={targetAspect}
                    onChange={(e) => setTargetAspect(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="9:16">9:16 Dọc</option>
                    <option value="16:9">16:9 Ngang</option>
                    <option value="1:1">1:1 Vuông</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Ngân sách ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={budgetCapUsd}
                    onChange={(e) => setBudgetCapUsd(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Engine (Tự chọn nếu trống)</label>
                  <select
                    value={selectedEngineId}
                    onChange={(e) => setSelectedEngineId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="">Tự động theo thể loại</option>
                    {engines.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Reference gốc (tùy chọn)</label>
                <select
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="">Không gắn reference</option>
                  {references.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={busyAction === 'create'}
                className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                {busyAction === 'create' ? 'Đang khởi tạo...' : 'Khởi tạo Brief & Dựng Storyboard'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Active Brief End-to-End Pipeline */}
        <div className="lg:col-span-8">
          {activeBrief ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                    <span>{activeBrief.id}</span>
                    <span>·</span>
                    <span>Nguồn: {activeBrief.sourceAppId}</span>
                    <span>·</span>
                    <span>Khung: {activeBrief.targetAspect}</span>
                    <span>·</span>
                    <span className="text-indigo-400 font-semibold">{activeBrief.selectedEngineId}</span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1">{activeBrief.title}</h2>
                  <p className="text-xs text-slate-300 mt-1">{activeBrief.goal}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-400">Trạng thái Pipeline</div>
                  <div className={`text-xs font-mono font-semibold mt-0.5 ${activeBrief.publishApproved ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {BRIEF_STATUS_VI[activeBrief.status] || activeBrief.status}
                  </div>
                </div>
              </div>

              {/* Action Controls: Budget Gate + Real FFmpeg Render */}
              <div className="flex flex-wrap items-center gap-2.5">
                {!activeBrief.budgetApproved && (
                  <button
                    type="button"
                    disabled={busyAction === 'budget'}
                    onClick={handleApproveBudget}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Duyệt ngân sách (${activeBrief.budgetCapUsd})</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyAction === 'render'}
                  onClick={handleRenderDraft}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{busyAction === 'render' ? 'Đang chạy FFmpeg CLI...' : 'Render Draft MP4 (Thực thi thật)'}</span>
                </button>

                <span className="text-[11px] font-mono text-slate-400">
                  Ngân sách: {activeBrief.budgetApproved ? 'Đã duyệt' : 'Đang khóa'} · Hạn mức ${activeBrief.budgetCapUsd}
                </span>
              </div>

              {/* Storyboard Scenes */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Storyboard Phân cảnh</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(activeBrief.storyboard || []).map((sc: any) => (
                    <div key={sc.sceneIndex} className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-indigo-400">
                        <span>Cảnh #{sc.sceneIndex}</span>
                        <span className="tabular-nums">{sc.durationSec}s</span>
                      </div>
                      <div className="text-xs font-semibold text-white">{sc.visual}</div>
                      <div className="text-[11px] text-slate-400">Chuyển động: {sc.motion}</div>
                      <div className="text-[11px] text-slate-300">Lời đọc: {sc.voiceover}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real Rendered MP4 + Independent QC Review + Publish Approval */}
              {activeBrief.draftOutputUrl ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-slate-800">
                  <div className="md:col-span-6 space-y-2">
                    <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5" />
                      <span>Video Draft MP4 Thực tế ({activeBrief.draftMetadata?.codec})</span>
                    </div>
                    <video
                      key={activeBrief.draftOutputUrl}
                      controls
                      src={activeBrief.draftOutputUrl}
                      className="w-full h-52 rounded-lg bg-black border border-slate-800 object-contain"
                    />
                    <div className="text-[11px] font-mono text-slate-400 space-y-0.5">
                      <div>File: {activeBrief.draftMetadata?.filename} · {(activeBrief.draftMetadata?.sizeBytes / 1024).toFixed(1)} KB</div>
                      <div>Render: {activeBrief.draftMetadata?.renderTimeMs} ms · RAM Δ {activeBrief.draftMetadata?.ramDeltaMb} MB · SHA256: {activeBrief.draftMetadata?.checksumSha256}</div>
                      <div className="text-emerald-400">Windows Path: {activeBrief.draftMetadata?.windowsMappedPath}</div>
                    </div>
                  </div>

                  <div className="md:col-span-6 bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Báo cáo Kiểm định Độc lập (Independent QC)</span>
                      </div>
                      <div className="space-y-1 text-[11px] text-slate-300 font-mono">
                        <div>Tệp tồn tại trên đĩa: {activeBrief.qcReport?.fileExistsOnDisk ? 'TRUE' : 'FALSE'}</div>
                        <div>Dung lượng hợp lệ (&gt;1KB): {activeBrief.qcReport?.nonZeroSize ? 'PASSED' : 'FAILED'}</div>
                        <div>Bản quyền: {activeBrief.qcReport?.copyrightCheck}</div>
                      </div>

                      <div className="pt-2">
                        <label className="block text-[11px] text-slate-400 mb-1">Ghi chú phê duyệt xuất bản</label>
                        <input
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(busyAction)}
                        onClick={() => handleReview('approve')}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Phê duyệt xuất bản</span>
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyAction)}
                        onClick={() => handleReview('reject')}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-rose-700 text-xs font-semibold text-slate-200 hover:text-white"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Từ chối</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400">
                  Chưa có bản nháp MP4. Nhấn nút <strong className="text-white">Render Draft MP4</strong> để chạy FFmpeg trên máy chủ và mở cổng kiểm định QC.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
              Chưa có Production Brief nào. Hãy tạo Brief mới ở cột bên trái.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Multi-Engine Benchmark Lab */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-indigo-400" />
              <span>Benchmark Lab — So sánh Thực thi Đa Engine trên Cùng 1 Brief</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Đo thực tế FPS, thời gian render (ms), mức tăng RAM (MB), kích thước tệp, chi phí và báo cáo trung thực các engine thiếu dependency hoặc bị khóa ngân sách.
            </p>
          </div>
          <button
            type="button"
            disabled={!activeBrief || busyAction === 'benchmark' || benchEngineIds.length === 0}
            onClick={handleRunBenchmark}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{busyAction === 'benchmark' ? 'Đang chạy Benchmark...' : `Chạy Benchmark (${benchEngineIds.length} engines)`}</span>
          </button>
        </div>

        {/* Engine checkboxes */}
        <div className="flex flex-wrap gap-2">
          {engines.map((eng) => {
            const checked = benchEngineIds.includes(eng.id);
            return (
              <label
                key={eng.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                  checked ? 'bg-indigo-950/50 border-indigo-600 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBenchEngine(eng.id)}
                  className="accent-indigo-500"
                />
                <span>{eng.name}</span>
              </label>
            );
          })}
        </div>

        {/* Benchmark Results Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Engine</th>
                <th className="py-2.5 px-3">Trạng thái</th>
                <th className="py-2.5 px-3">Chế độ thực thi</th>
                <th className="py-2.5 px-3 text-right">FPS</th>
                <th className="py-2.5 px-3 text-right">Thời gian</th>
                <th className="py-2.5 px-3 text-right">RAM Δ</th>
                <th className="py-2.5 px-3 text-right">Dung lượng</th>
                <th className="py-2.5 px-3 text-right">Chi phí</th>
                <th className="py-2.5 px-3">Kết quả / Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {benchmarks.map((b) => (
                <tr key={b.id} className="hover:bg-slate-950/60">
                  <td className="py-2.5 px-3 font-medium text-white">
                    <div>{b.engineName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{b.briefTitle}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    <span className={b.status === 'passed' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                      {b.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">{b.executionMode}</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-200">{b.fps ?? '—'}</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-200">
                    {b.renderTimeMs != null ? `${b.renderTimeMs} ms` : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-200">
                    {b.ramDeltaMb != null ? `${b.ramDeltaMb} MB` : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-200">
                    {b.outputSizeBytes ? `${(b.outputSizeBytes / 1024).toFixed(1)} KB` : '0 KB'}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-emerald-400">
                    ${Number(b.costUsd || 0).toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-[11px]">
                    {b.artifactUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreviewVideoUrl(b.artifactUrl)}
                        className="text-indigo-400 hover:text-indigo-300 underline font-mono"
                      >
                        Xem MP4 thực tế
                      </button>
                    ) : (
                      <span className="text-amber-300">{b.errorMessage}</span>
                    )}
                  </td>
                </tr>
              ))}
              {benchmarks.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-slate-500">
                    Chưa có lượt chạy Benchmark nào. Chọn ít nhất 2 engine và bấm "Chạy Benchmark" để đo thông số thực tế.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {previewVideoUrl && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-emerald-400">Đang phát Artifact Benchmark: {previewVideoUrl}</span>
              <button
                type="button"
                onClick={() => setPreviewVideoUrl(null)}
                className="text-slate-400 hover:text-white"
              >
                Đóng
              </button>
            </div>
            <video controls autoPlay src={previewVideoUrl} className="w-full max-h-60 rounded bg-black object-contain" />
          </div>
        )}
      </div>
    </div>
  );
};
