import React, { useState } from 'react';
import { hubClient } from '../../api/client';
import { HardDrive, Cpu, ShieldAlert, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

interface VideoEnginesTabProps {
  engines: any[];
  hostProbe: any;
  storagePolicy: any;
  onRefresh: () => void;
}

const MATURITY_LABELS: Record<string, { label: string; textClass: string }> = {
  mock: { label: 'MOCK (Chưa cấu hình/Thiếu dep)', textClass: 'text-amber-400' },
  configured: { label: 'CONFIGURED (Đã kiểm tra runtime)', textClass: 'text-sky-400' },
  tested: { label: 'TESTED (Đã render/benchmark thực)', textClass: 'text-emerald-400' },
  production_ready: { label: 'PRODUCTION READY', textClass: 'text-indigo-400' },
};

const ENGINE_TYPE_VI: Record<string, string> = {
  renderer_cli: 'Engine CLI Renderer',
  code_to_video: 'Engine Code-to-Video',
  multi_agent_workflow: 'Workflow Orchestrator',
  gpu_api_adapter: 'API Connector (Trả phí)',
};

export const VideoEnginesTab: React.FC<VideoEnginesTabProps> = ({
  engines,
  hostProbe,
  storagePolicy,
  onRefresh,
}) => {
  const [projectsDir, setProjectsDir] = useState(storagePolicy?.projectsDir || 'D:\\NexusHub\\projects');
  const [cacheDir, setCacheDir] = useState(storagePolicy?.cacheDir || 'D:\\NexusHub\\cache');
  const [outputDir, setOutputDir] = useState(storagePolicy?.outputDir || 'D:\\NexusHub\\output');
  const [storageMsg, setStorageMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savingStorage, setSavingStorage] = useState(false);

  const handleSaveStorage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStorage(true);
    setStorageMsg(null);
    try {
      await hubClient.updateVideoStoragePolicy({
        projectsDir,
        cacheDir,
        outputDir,
        disallowSystemDriveC: true,
      });
      setStorageMsg({ text: 'Đã cập nhật chính sách lưu trữ ổ D:\\ thành công.', ok: true });
      onRefresh();
    } catch (err: any) {
      setStorageMsg({ text: err.message, ok: false });
    } finally {
      setSavingStorage(false);
    }
  };

  const handleTransitionStatus = async (engineId: string, nextStatus: 'mock' | 'configured' | 'tested' | 'production_ready') => {
    setStatusError(null);
    try {
      await hubClient.updateVideoEngineStatus(engineId, nextStatus);
      onRefresh();
    } catch (err: any) {
      setStatusError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Architecture Boundary Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <div className="font-semibold text-white">1. Skill (Hướng dẫn / Prompt)</div>
          <p className="text-slate-400 mt-1">
            Chứa tri thức chuyên môn (`SKILL.md`), quy tắc viết hook và đánh giá. Không tự render file video.
          </p>
        </div>
        <div>
          <div className="font-semibold text-indigo-400">2. Engine (Runtime thực thi)</div>
          <p className="text-slate-400 mt-1">
            FFmpeg CLI, GiveMotion, OpenFilm, Cinematic Skill (Skia) trực tiếp dựng khung hình và xuất `.mp4` cục bộ.
          </p>
        </div>
        <div>
          <div className="font-semibold text-amber-400">3. API Connector (Dịch vụ trả phí)</div>
          <p className="text-slate-400 mt-1">
            Veo / Omni / TTS trả phí tách riêng hoàn toàn; bị khóa mặc định cho đến khi có phê duyệt ngân sách (`budget_approved`).
          </p>
        </div>
      </div>

      {/* Live Host Runtime Probe */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>Kiểm tra Runtime Thực tế trên Máy chủ (Host Probe)</span>
          </h3>
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Quét lại</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {[
            { name: 'FFmpeg CLI', ok: hostProbe?.ffmpeg?.available, detail: hostProbe?.ffmpeg?.available ? '4.4.2 ready' : 'Thiếu binary' },
            { name: 'Python 3', ok: hostProbe?.python3?.available, detail: hostProbe?.python3?.version || 'Chưa có' },
            { name: 'skia-python', ok: hostProbe?.skiaPython?.available, detail: hostProbe?.skiaPython?.available ? 'Đã cài đặt' : 'Thiếu dependency' },
            { name: 'yt-dlp', ok: hostProbe?.ytDlp?.available, detail: hostProbe?.ytDlp?.available ? 'Sẵn sàng' : 'Chưa cài đặt' },
            { name: 'Whisper CLI', ok: hostProbe?.whisper?.available, detail: hostProbe?.whisper?.available ? 'Sẵn sàng' : 'Chưa cài đặt' },
            { name: 'Docker Sandbox', ok: hostProbe?.docker?.available, detail: hostProbe?.docker?.available ? 'Sẵn sàng' : 'Chưa gắn node' },
          ].map((item) => (
            <div key={item.name} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">{item.name}</span>
                {item.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-slate-500" />
                )}
              </div>
              <div className={`mt-1 text-[11px] font-mono ${item.ok ? 'text-emerald-400' : 'text-amber-400'}`}>
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {statusError && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{statusError}</span>
        </div>
      )}

      {/* Engines Registry Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {engines.map((eng) => {
          const mat = MATURITY_LABELS[eng.maturityStatus] || MATURITY_LABELS.mock;
          return (
            <div key={eng.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">
                      <span>{ENGINE_TYPE_VI[eng.engineType] || eng.engineType}</span>
                      <span className="mx-1.5">·</span>
                      <span>{eng.license}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-0.5">{eng.name}</h4>
                  </div>
                  <span className={`text-[11px] font-mono font-semibold shrink-0 ${mat.textClass}`}>
                    {mat.label}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{eng.description}</p>

                <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1 text-[11px]">
                  <div className="text-slate-400">
                    Dependencies: <span className="font-mono text-slate-200">{(eng.dependencies || []).join(', ')}</span>
                  </div>
                  <div className="text-slate-400">
                    Chi phí: <span className="font-mono tabular-nums text-emerald-400">${eng.costModel?.estimatedPerMinuteUsd ?? 0}/phút</span>
                    <span className="mx-1.5">·</span>
                    <span>{eng.requiresBudgetApproval ? 'Bắt buộc duyệt ngân sách' : 'Không cần duyệt phí API'}</span>
                  </div>
                  <div className="text-slate-400">
                    Trùng lặp / Bổ trợ: <span className="text-slate-300">{eng.overlappingWith}</span>
                  </div>
                  <div className="text-slate-400">
                    Bảo mật: <span className="text-amber-300/90">{eng.securityNotes}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-500">ID: {eng.id}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">Trạng thái:</span>
                  <select
                    value={eng.maturityStatus}
                    onChange={(e) => handleTransitionStatus(eng.id, e.target.value as any)}
                    className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="mock">mock</option>
                    <option value="configured">configured</option>
                    <option value="tested">tested</option>
                    <option value="production_ready">production_ready</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Windows Storage Policy Editor (Strict D:\ enforcement) */}
      <form onSubmit={handleSaveStorage} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Chính sách Lưu trữ Windows (Ưu tiên Ổ D:\ — Cấm ghi rác lên Ổ C:\)</h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Linux Mount: {storagePolicy?.linuxWorkspaceMount || './data/video_workspace'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Thư mục Dự án (Projects)</label>
            <input
              value={projectsDir}
              onChange={(e) => setProjectsDir(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Thư mục Cache & Venv</label>
            <input
              value={cacheDir}
              onChange={(e) => setCacheDir(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Thư mục Video Output</label>
            <input
              value={outputDir}
              onChange={(e) => setOutputDir(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {storageMsg && (
          <div className={`text-xs p-2.5 rounded-lg border ${storageMsg.ok ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' : 'bg-rose-950/60 border-rose-800 text-rose-300'}`}>
            {storageMsg.text}
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Thử nhập `C:\temp` và bấm lưu để kiểm tra quy tắc chặn bảo vệ ổ hệ thống.
          </span>
          <button
            type="submit"
            disabled={savingStorage}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            {savingStorage ? 'Đang lưu...' : 'Lưu chính sách Ổ D:\\'}
          </button>
        </div>
      </form>
    </div>
  );
};
