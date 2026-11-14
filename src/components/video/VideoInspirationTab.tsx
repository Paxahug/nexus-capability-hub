import React, { useState } from 'react';
import { hubClient } from '../../api/client';
import { CanvasFramePreview } from '../CanvasFramePreview';
import { Plus, Film, Sparkles, CheckCircle2, Clock } from 'lucide-react';

interface VideoInspirationTabProps {
  inspirations: any[];
  engines: any[];
  onInspirationCreated: () => void;
  onUseTemplateForBrief: (insp: any) => void;
}

export const VideoInspirationTab: React.FC<VideoInspirationTabProps> = ({
  inspirations,
  engines,
  onInspirationCreated,
  onUseTemplateForBrief,
}) => {
  const [projectFilter, setProjectFilter] = useState('all');
  const [engineFilter, setEngineFilter] = useState('all');
  const [testedOnly, setTestedOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('lam_house_spa');
  const [engineId, setEngineId] = useState('engine_givemotion');
  const [style, setStyle] = useState('Minimalist Motion Card');
  const [prompt, setPrompt] = useState('');
  const [tagsText, setTagsText] = useState('lam_house_spa, motion, 9:16');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = inspirations.filter((i) => {
    if (projectFilter !== 'all' && i.projectId !== projectFilter) return false;
    if (engineFilter !== 'all' && i.engineId !== engineFilter) return false;
    if (testedOnly && !i.testedFlag) return false;
    return true;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await hubClient.createVideoInspiration({
        projectId,
        engineId,
        title,
        style,
        prompt,
        tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        techniqueCategory: 'code_to_video_canvas',
      });
      setTitle('');
      setPrompt('');
      setShowForm(false);
      onInspirationCreated();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi lưu mẫu Video Inspiration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Tất cả dự án</option>
            <option value="lam_house_spa">Lam House Spa</option>
            <option value="faceless_video">Faceless / Affiliate</option>
            <option value="content_studio">Content Studio</option>
          </select>

          <select
            value={engineFilter}
            onChange={(e) => setEngineFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Tất cả Engine</option>
            {engines.map((eng) => (
              <option key={eng.id} value={eng.id}>
                {eng.name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={testedOnly}
              onChange={(e) => setTestedOnly(e.target.checked)}
              className="accent-indigo-500"
            />
            <span>Chỉ hiện mẫu đã thử nghiệm</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shrink-0 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Đóng form thêm mẫu' : 'Thêm Video Inspiration'}</span>
        </button>
      </div>

      {/* Optional Add Inspiration Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-white">Lưu mẫu Video Inspiration mới</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tiêu đề mẫu *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Spa Review Trước/Sau 15s"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Dự án</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="lam_house_spa">Lam House Spa</option>
                <option value="faceless_video">Faceless / Affiliate</option>
                <option value="content_studio">Content Studio</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Engine gắn kết</label>
              <select
                value={engineId}
                onChange={(e) => setEngineId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {engines.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Phong cách (Style) *</label>
              <input
                required
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tags (phân tách bằng dấu phẩy)</label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Prompt / Mô tả kỹ thuật *</label>
            <textarea
              required
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Mô tả chi tiết cảnh quay, bố cục chữ và chuyển động mong muốn..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && <div className="text-xs text-rose-400">{error}</div>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              {saving ? 'Đang lưu...' : 'Lưu mẫu Inspiration'}
            </button>
          </div>
        </form>
      )}

      {/* Inspiration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const engName = engines.find((e) => e.id === item.engineId)?.name || item.engineId;
          return (
            <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3.5">
              <div className="space-y-3">
                {/* Interactive Canvas Frame(t) or Real MP4 Preview */}
                {item.previewType === 'mp4_file' && item.previewUrl ? (
                  <video
                    controls
                    src={item.previewUrl}
                    className="w-full h-44 rounded-lg bg-slate-950 border border-slate-800 object-contain"
                  />
                ) : (
                  <CanvasFramePreview payload={item.codePayload} title={item.title} />
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-indigo-400 truncate">{item.projectId}</span>
                    <span className={`flex items-center gap-1 shrink-0 ${item.testedFlag ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {item.testedFlag ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {item.testedFlag ? 'Đã kiểm thử' : 'Chưa benchmark'}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.prompt}</p>
                </div>

                {/* Unboxed inline metadata separated cleanly by middot */}
                <div className="text-[11px] text-slate-400 font-mono leading-relaxed">
                  <span>{item.style}</span>
                  <span className="mx-1.5">·</span>
                  <span className="text-slate-300">{engName}</span>
                  <span className="mx-1.5">·</span>
                  <span>{(item.tags || []).join(', ')}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-500">
                  {item.techniqueCategory}
                </span>
                <button
                  type="button"
                  onClick={() => onUseTemplateForBrief(item)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs font-medium text-slate-200 hover:text-white transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Dựng Brief từ mẫu</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400">
          <Film className="w-6 h-6 mx-auto mb-2 text-slate-500" />
          Không có mẫu Video Inspiration nào khớp bộ lọc hiện tại.
        </div>
      )}
    </div>
  );
};
