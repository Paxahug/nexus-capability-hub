import React, { useState } from 'react';
import { hubClient } from '../../api/client';
import { Search, ShieldCheck, AlertTriangle, ArrowRight, Sparkles, Clock } from 'lucide-react';

interface VideoResearchTabProps {
  references: any[];
  onReferenceCreated: () => void;
  onPromoteToBrief: (refItem: any) => void;
}

export const VideoResearchTab: React.FC<VideoResearchTabProps> = ({
  references,
  onReferenceCreated,
  onPromoteToBrief,
}) => {
  const [projectId, setProjectId] = useState('lam_house_spa');
  const [title, setTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [platform, setPlatform] = useState('youtube');
  const [authorHandle, setAuthorHandle] = useState('');
  const [licenseOrRights, setLicenseOrRights] = useState('reference_only_no_copy');
  const [transcript, setTranscript] = useState('');
  const [audienceComments, setAudienceComments] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRefId, setSelectedRefId] = useState<string>(references[0]?.id || '');

  const activeRef = references.find((r) => r.id === selectedRefId) || references[0];

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAnalyzing(true);
    try {
      const created = await hubClient.analyzeResearchReference({
        projectId,
        title,
        sourceUrl,
        platform,
        authorHandle: authorHandle || undefined,
        licenseOrRights,
        transcript: transcript || undefined,
        audienceComments: audienceComments || undefined,
      });
      setTitle('');
      setSourceUrl('');
      setTranscript('');
      setAudienceComments('');
      setSelectedRefId(created.id);
      onReferenceCreated();
    } catch (err: any) {
      setError(err.message || 'Không thể phân tích video reference.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Column: Intake Form + Reference List */}
      <div className="lg:col-span-5 space-y-5">
        <form onSubmit={handleAnalyze} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Thu thập & Phân tích Video Reference</h3>
            <span className="text-[11px] font-mono text-emerald-400">Không sao chép tài sản</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Dự án mục tiêu</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="lam_house_spa">Lam House Spa</option>
                <option value="faceless_video">Faceless / Affiliate</option>
                <option value="content_studio">Content Studio Đa Kênh</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Quyền sử dụng & Bản quyền</label>
              <select
                value={licenseOrRights}
                onChange={(e) => setLicenseOrRights(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="reference_only_no_copy">Chỉ học cấu trúc (No Copy)</option>
                <option value="mit_prompt">Mã nguồn mở MIT / CC-BY</option>
                <option value="restricted_no_ref">Hạn chế bản quyền (Cảnh báo)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Tiêu đề Reference *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Video 30s giải mã sai lầm rửa mặt cho da dầu"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">URL Video / Kênh YouTube *</label>
              <input
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nền tảng</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok / Reels</option>
                <option value="github_showcase">GitHub / OSS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Tác giả / Kênh nguồn</label>
            <input
              value={authorHandle}
              onChange={(e) => setAuthorHandle(e.target.value)}
              placeholder="@kenh_tham_khao"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Transcript / Mô tả cảnh quay (tùy chọn)</label>
            <textarea
              rows={2}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="[00:00-00:03] Hook câu hỏi... [00:03-00:20] Quy trình thực tế..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Bình luận khán giả (mỗi dòng 1 ý)</label>
            <textarea
              rows={2}
              value={audienceComments}
              onChange={(e) => setAudienceComments(e.target.value)}
              placeholder="Da nhạy cảm có làm được không?&#10;Chi phí buổi đầu thế nào?"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{analyzing ? 'Đang phân tích cảnh quay & nhịp...' : 'Phân tích & Lưu Evidence'}</span>
          </button>
        </form>

        {/* Reference List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Kho Reference đã lưu</span>
            <span className="font-mono tabular-nums">{references.length} mục</span>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {references.map((item) => {
              const selected = activeRef?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRefId(item.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selected
                      ? 'bg-indigo-950/40 border-indigo-600'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-white line-clamp-1">{item.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 font-mono">
                    <span>{item.projectId}</span>
                    <span>·</span>
                    <span>{item.platform}</span>
                    <span>·</span>
                    <span className={item.analysisMode === 'VERIFIED_LIVE' ? 'text-emerald-400' : 'text-amber-400'}>
                      {item.analysisMode}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Detailed Analysis Breakdown */}
      <div className="lg:col-span-7">
        {activeRef ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <span>{activeRef.id}</span>
                  <span>·</span>
                  <span>{activeRef.authorHandle}</span>
                  <span>·</span>
                  <span className={activeRef.usageRightsStatus === 'restricted_copyright' ? 'text-rose-400' : 'text-emerald-400'}>
                    {activeRef.licenseOrRights}
                  </span>
                </div>
                <h2 className="text-base font-bold text-white">{activeRef.title}</h2>
                <a
                  href={activeRef.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline break-all"
                >
                  {activeRef.sourceUrl}
                </a>
              </div>
              <button
                type="button"
                onClick={() => onPromoteToBrief(activeRef)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tạo Production Brief</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Key Rhythm & Evidence Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Thời lượng</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-white">
                  {activeRef.analysis?.durationSeconds || 30}s
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Nhịp dựng (BPM)</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-indigo-400">
                  {activeRef.analysis?.editingRhythmBpm || 115} BPM
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Nhịp cắt TB</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-white">
                  {activeRef.analysis?.avgCutIntervalSec || 2.5}s/cảnh
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Evidence Hash</div>
                <div className="mt-1 text-xs font-mono text-emerald-400 truncate" title={activeRef.evidenceHash}>
                  {activeRef.evidenceHash}
                </div>
              </div>
            </div>

            {/* Scene & Timestamp Breakdown */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Phân tách Scene · Timestamp · Camera Movement</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Chế độ: {activeRef.analysisMode}
                </span>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-800 bg-slate-950">
                {(activeRef.analysis?.scenes || []).map((scene: any, idx: number) => (
                  <div key={idx} className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                    <div className="sm:col-span-3 font-mono tabular-nums text-indigo-400 font-semibold">
                      {scene.timestamp}
                    </div>
                    <div className="sm:col-span-5 space-y-0.5">
                      <div className="font-semibold text-white">{scene.beat}</div>
                      <div className="text-[11px] text-slate-400">Text: {scene.textOverlay}</div>
                    </div>
                    <div className="sm:col-span-4 space-y-0.5 text-[11px] text-slate-400">
                      <div>Camera: <span className="text-slate-200">{scene.cameraMovement}</span></div>
                      <div>Nhịp: <span className="text-slate-300">{scene.rhythmNote}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audience Insights & Copyright Rule */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-semibold text-white">Phản hồi Khán giả & Câu hỏi phổ biến</div>
                <p className="text-xs text-slate-300">{activeRef.audienceInsights?.sentiment}</p>
                <ul className="space-y-1 text-[11px] text-slate-400 list-disc pl-4">
                  {(activeRef.audienceInsights?.topQuestions || []).map((q: string, i: number) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  {activeRef.usageRightsStatus === 'restricted_copyright' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>Chính sách Bản quyền & Hook Pattern</span>
                </div>
                <p className="text-xs text-slate-300">
                  Pattern thắng lợi: {activeRef.audienceInsights?.winningHookPattern}
                </p>
                <p className="text-[11px] text-emerald-400/90 font-mono">
                  {activeRef.analysis?.copyrightRule || 'CHỈ THAM KHẢO CẤU TRÚC — Không sao chép tài sản gốc.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
            Chưa có video reference nào. Hãy nhập URL ở cột bên trái để bắt đầu phân tích.
          </div>
        )}
      </div>
    </div>
  );
};
