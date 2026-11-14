import React, { useState, useEffect } from 'react';
import { CapabilityDefinition, JobExecution } from '../types';
import { hubClient } from '../api/client';
import { VideoPlayerPreview } from './VideoPlayerPreview';
import { Play, Search, Filter, CheckCircle2, AlertTriangle, Clock, Layers, Cpu, DollarSign, FileCode, Check, RefreshCw, X, ShieldAlert, Sparkles, FileText, Video } from 'lucide-react';

interface CapabilityExplorerProps {
  onJobSubmitted?: (job: JobExecution) => void;
  targetCapabilityId?: string | null;
}

export const CapabilityExplorer: React.FC<CapabilityExplorerProps> = ({ onJobSubmitted, targetCapabilityId }) => {
  const [capabilities, setCapabilities] = useState<CapabilityDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedReadiness, setSelectedReadiness] = useState<string>('all');
  const [activeCap, setActiveCap] = useState<CapabilityDefinition | null>(null);

  // Job Submission Drawer State
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [inputPayload, setInputPayload] = useState<Record<string, any>>({});
  const [inputMode, setInputMode] = useState<'form' | 'json'>('form');
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dryRunEstimate, setDryRunEstimate] = useState<any | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [latestJob, setLatestJob] = useState<JobExecution | null>(null);

  const loadCapabilities = async () => {
    try {
      setLoading(true);
      const res = await hubClient.getCapabilities({
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        readiness: selectedReadiness === 'all' ? undefined : selectedReadiness,
        search: search.trim() || undefined,
      });
      setCapabilities(res.capabilities || []);
      if (!activeCap && res.capabilities?.length > 0) {
        setActiveCap(res.capabilities[0]);
      } else if (targetCapabilityId) {
        const found = res.capabilities.find((c: CapabilityDefinition) => c.id === targetCapabilityId);
        if (found) {
          setActiveCap(found);
          openSubmitDrawer(found);
        }
      }
    } catch (err) {
      console.error('Lỗi tải danh mục năng lực:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCapabilities();
  }, [selectedCategory, selectedReadiness]);

  const openSubmitDrawer = (cap: CapabilityDefinition) => {
    setActiveCap(cap);
    setInputPayload(cap.samplePayload || {});
    setDryRunEstimate(null);
    setLatestJob(null);
    setIsSubmitOpen(true);
  };

  const handleDryRun = async () => {
    if (!activeCap) return;
    try {
      setEstimating(true);
      const estimate = await hubClient.estimateJob(activeCap.id, inputPayload);
      setDryRunEstimate(estimate);
    } catch (err: any) {
      alert(`Lỗi ước lượng chi phí: ${err.message}`);
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmitJob = async () => {
    if (!activeCap) return;
    try {
      setSubmitting(true);
      const response = await hubClient.submitJob(activeCap.id, inputPayload, { requiresApproval });
      setLatestJob(response.job || response);
      if (onJobSubmitted && response.job) {
        onJobSubmitted(response.job);
      }
    } catch (err: any) {
      alert(`Lỗi khởi chạy tác vụ: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    { id: 'all', label: 'Tất cả Danh mục' },
    { id: 'marketing', label: 'Tiếp thị & Copywriting' },
    { id: 'video_processing', label: 'Xử lý Video & B-Roll' },
    { id: 'code_qa', label: 'Kiểm thử & QA API' },
  ];

  const getReadinessBadge = (status: string) => {
    if (status === 'verified_ready') {
      return (
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
          Sẵn sàng hoạt động
        </span>
      );
    }
    if (status === 'adapter_configured') {
      return (
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-800">
          Đã cấu hình Adapter
        </span>
      );
    }
    if (status === 'pending_test') {
      return (
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
          Chờ kiểm định
        </span>
      );
    }
    if (status === 'not_configured') {
      return (
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          <span>Chưa cấu hình Worker</span>
        </span>
      );
    }
    return (
      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
        Tạm dừng
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Danh mục Năng lực AI (Capability Registry)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Khám phá, mô phỏng chi phí và kích hoạt các năng lực AI chuẩn hóa cho toàn hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => activeCap && openSubmitDrawer(activeCap)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors whitespace-nowrap shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Thực thi Năng lực Đang chọn</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Tìm theo tên, ID, thẻ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadCapabilities()}
            className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Category Tabs */}
          <div className="flex items-center p-0.5 bg-slate-950 rounded border border-slate-800">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  selectedCategory === c.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Readiness Selector */}
          <select
            value={selectedReadiness}
            onChange={(e) => setSelectedReadiness(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded px-2.5 py-1 focus:outline-none font-mono"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="verified_ready">Sẵn sàng (Verified Ready)</option>
            <option value="adapter_configured">Đã cấu hình Adapter</option>
            <option value="pending_test">Chờ kiểm thử</option>
            <option value="disabled">Đã vô hiệu hóa</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Capabilities List + Deep Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Capability Cards */}
        <div className="lg:col-span-5 space-y-3">
          {capabilities.map((cap) => {
            const isSelected = activeCap?.id === cap.id;
            return (
              <div
                key={cap.id}
                onClick={() => setActiveCap(cap)}
                className={`p-4 rounded border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-800/95 border-indigo-500 shadow-md ring-1 ring-indigo-500/20'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-mono text-indigo-400">{cap.id}</span>
                    <h3 className="text-sm font-semibold text-white leading-snug">{cap.name}</h3>
                  </div>
                  {getReadinessBadge(cap.readinessStatus)}
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed font-sans">
                  {cap.description}
                </p>

                <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                  <span>Adapter: {cap.adapterType}</span>
                  <span className="text-slate-600">·</span>
                  <span className="tabular-nums">Độ trễ: {cap.benchmark?.avgLatencyMs || 1200}ms</span>
                  <span className="text-slate-600">·</span>
                  <span className="tabular-nums text-slate-300">Gốc: ${cap.costStructure.baseCostUsd}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Capability Inspector */}
        <div className="lg:col-span-7">
          {activeCap ? (
            <div className="p-5 rounded border border-slate-800 bg-slate-900 space-y-5">
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <span className="text-indigo-400">{activeCap.id}</span>
                    <span>·</span>
                    <span>Phiên bản v{activeCap.version}</span>
                    <span>·</span>
                    <span className="text-emerald-400 font-semibold">{activeCap.healthStatus.toUpperCase()}</span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1">{activeCap.name}</h2>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed font-sans">{activeCap.description}</p>
                </div>
                <button
                  onClick={() => openSubmitDrawer(activeCap)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors whitespace-nowrap shrink-0 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Kích hoạt</span>
                </button>
              </div>

              {/* Technical Specifications Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded bg-slate-950 border border-slate-800 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block">Kiểu Adapter</span>
                  <span className="text-white font-medium">{activeCap.adapterType}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Sandbox Cách ly</span>
                  <span className="text-white font-medium truncate block">
                    {activeCap.runtimeRequirements.containerImage || `${activeCap.runtimeRequirements.cpuCores} Core CPU / ${activeCap.runtimeRequirements.memoryMb}MB`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Biểu phí</span>
                  <span className="text-white font-medium tabular-nums">
                    ${activeCap.costStructure.baseCostUsd} + token
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Độ tin cậy</span>
                  <span className="text-emerald-400 font-medium tabular-nums">
                    {activeCap.benchmark?.successRatePct}% ({activeCap.benchmark?.measuredSamples} lượt)
                  </span>
                </div>
              </div>

              {/* Supported Media Formats & Dependencies */}
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-300 uppercase tracking-wider block text-[11px]">
                  Định dạng Dữ liệu & Phụ thuộc Môi trường
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeCap.supportedMediaFormats.map((fmt, i) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                      {fmt}
                    </span>
                  ))}
                  {activeCap.runtimeRequirements.dependencies.map((dep, i) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 font-mono text-[11px]">
                      gói: {dep}
                    </span>
                  ))}
                </div>
              </div>

              {/* Input Schema Inspector */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block text-[11px]">
                  Cấu trúc JSON Schema Đầu vào (Input Schema)
                </span>
                <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-48 leading-relaxed">
                  {JSON.stringify(activeCap.inputSchema, null, 2)}
                </pre>
              </div>

              {/* Verification & Benchmark Note */}
              <div className="p-3.5 rounded bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                <span className="font-semibold text-slate-200 block">Chứng cứ Kiểm toán & Độ sẵn sàng</span>
                <p className="text-slate-400 font-sans text-xs leading-relaxed">
                  {activeCap.benchmark?.verificationEvidence}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-800 rounded text-slate-500 text-sm">
              Chọn một năng lực ở bên trái để xem schema, cấu hình adapter và khởi chạy.
            </div>
          )}
        </div>
      </div>

      {/* Job Submission Drawer Modal */}
      {isSubmitOpen && activeCap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono text-indigo-400">Khởi chạy Năng lực</span>
                <h3 className="text-base font-bold text-white">{activeCap.name}</h3>
              </div>
              <button
                onClick={() => setIsSubmitOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Toggle form vs json mode */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center p-0.5 bg-slate-950 rounded border border-slate-800">
                <button
                  type="button"
                  onClick={() => setInputMode('form')}
                  className={`px-3 py-1 rounded transition-colors font-medium ${
                    inputMode === 'form' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Biểu mẫu Trực quan
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('json')}
                  className={`px-3 py-1 rounded transition-colors font-medium ${
                    inputMode === 'json' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Chỉnh sửa JSON
                </button>
              </div>

              <button
                type="button"
                onClick={() => setInputPayload(activeCap.samplePayload || {})}
                className="text-indigo-400 hover:text-indigo-300 font-mono text-[11px]"
              >
                Khôi phục Mẫu Mặc định
              </button>
            </div>

            {/* Form Mode Inputs */}
            {inputMode === 'form' ? (
              <div className="space-y-3 p-3 rounded bg-slate-950 border border-slate-800 text-xs">
                {Object.keys(activeCap.inputSchema.properties || {}).map((key) => {
                  const prop = activeCap.inputSchema.properties[key];
                  const isEnum = Array.isArray(prop.enum);

                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="font-mono text-slate-300 font-semibold">{key}</label>
                        {prop.description && (
                          <span className="text-[11px] text-slate-500 font-sans">{prop.description}</span>
                        )}
                      </div>

                      {isEnum ? (
                        <select
                          value={inputPayload[key] || prop.default || ''}
                          onChange={(e) => setInputPayload({ ...inputPayload, [key]: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                        >
                          {prop.enum.map((opt: string) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : prop.type === 'boolean' ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="checkbox"
                            checked={inputPayload[key] !== false}
                            onChange={(e) => setInputPayload({ ...inputPayload, [key]: e.target.checked })}
                            className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
                          />
                          <span className="text-slate-300">Kích hoạt ({key})</span>
                        </div>
                      ) : (
                        <input
                          type={prop.type === 'number' ? 'number' : 'text'}
                          value={inputPayload[key] ?? ''}
                          onChange={(e) =>
                            setInputPayload({
                              ...inputPayload,
                              [key]: prop.type === 'number' ? Number(e.target.value) : e.target.value,
                            })
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* JSON Editor Mode */
              <div className="space-y-1">
                <textarea
                  rows={8}
                  value={JSON.stringify(inputPayload, null, 2)}
                  onChange={(e) => {
                    try {
                      setInputPayload(JSON.parse(e.target.value));
                    } catch {
                      // allow fluid typing
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-xs font-mono text-slate-200 focus:border-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>
            )}

            {/* Security Checkpoint Toggle */}
            <div className="flex items-center justify-between p-3 rounded bg-slate-950 border border-slate-800 text-xs">
              <div>
                <span className="font-semibold text-white block">Kích hoạt Cổng Phê duyệt Con người</span>
                <span className="text-slate-400 text-[11px]">
                  Tác vụ sẽ tạm dừng ở trạng thái chờ duyệt trước khi thực thi lệnh trong container.
                </span>
              </div>
              <input
                type="checkbox"
                checked={requiresApproval}
                onChange={(e) => setRequiresApproval(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700 focus:ring-0"
              />
            </div>

            {/* Worker Warning if Not Configured */}
            {activeCap.readinessStatus === 'not_configured' && (
              <div className="p-3.5 rounded bg-rose-950/40 border border-rose-800/80 text-xs space-y-1.5 font-sans">
                <div className="flex items-center gap-2 text-rose-400 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Năng lực Chưa Cấu hình Worker Node (NOT_CONFIGURED)</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Năng lực này yêu cầu node worker container OCI chuyên dụng (với docker/podman, whisper, edge-tts). Máy chủ hiện tại chưa kết nối node này; hệ thống tuân thủ chính sách Zero False Claims và từ chối chạy mô phỏng giả mạo.
                </p>
              </div>
            )}

            {/* Dry Run Estimate Box */}
            {dryRunEstimate && (
              <div className="p-3.5 rounded bg-indigo-950/40 border border-indigo-800/80 text-xs space-y-1 font-mono">
                <span className="font-semibold text-indigo-300 block">Ước tính Trước Thực thi (Dry-Run):</span>
                <div className="text-slate-200">
                  Chi phí dự tính:{' '}
                  <span className="text-white font-bold">${dryRunEstimate.estimatedCostUsd} USD</span> ·
                  Thời gian ước tính:{' '}
                  <span className="text-white font-bold">{dryRunEstimate.estimatedComputeSeconds}s</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans pt-1">{dryRunEstimate.breakdown}</p>
              </div>
            )}

            {/* Execution Result Display */}
            {latestJob && (
              <div className="p-4 rounded bg-slate-950 border border-slate-800 text-xs space-y-3 font-sans">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-mono">
                  <span className="font-semibold text-emerald-400">
                    Kết quả Thực thi: {latestJob.status.toUpperCase()}
                  </span>
                  <span className="text-slate-400">
                    Mã Tác vụ: {latestJob.id}
                  </span>
                </div>

                {/* If MoneyPrinterTurbo, show rich video preview */}
                {activeCap.id === 'cap_moneyprinter_video' && latestJob.output?.success && (
                  <VideoPlayerPreview
                    subject={inputPayload.video_subject || 'AI Video'}
                    aspectRatio={inputPayload.video_aspect || '9:16'}
                    durationSeconds={Number(inputPayload.clip_duration_target_seconds || 30)}
                    videoUrl={latestJob.artifacts?.find((a) => a.type === 'video')?.url}
                  />
                )}

                <pre className="p-2.5 rounded bg-slate-900 text-slate-300 text-[11px] font-mono overflow-x-auto max-h-44 leading-relaxed">
                  {JSON.stringify(latestJob.output, null, 2)}
                </pre>

                {latestJob.artifacts?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="font-semibold text-slate-300 block mb-1.5">
                      Tệp Đầu ra Đã Tạo ({latestJob.artifacts.length}):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {latestJob.artifacts.map((a, i) => (
                        <a
                          key={i}
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded font-mono text-[11px] underline flex items-center gap-1"
                        >
                          {a.type === 'video' ? <Video className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                          <span>{a.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleDryRun}
                disabled={estimating}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
              >
                {estimating ? 'Đang tính toán...' : 'Ước tính Chi phí (Dry-Run)'}
              </button>
              <button
                type="button"
                onClick={handleSubmitJob}
                disabled={submitting || activeCap.readinessStatus === 'not_configured'}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 rounded transition-colors flex items-center gap-1.5 shadow-sm"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang thực thi tác vụ...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Thực thi Năng lực</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
