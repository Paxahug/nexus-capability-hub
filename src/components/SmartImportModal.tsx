import React, { useState } from 'react';
import { X, Globe, GitBranch, AlertCircle, CheckCircle2, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { hubClient } from '../api/client';

interface SmartImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (tool: any) => void;
}

export const SmartImportModal: React.FC<SmartImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [url, setUrl] = useState('');
  const [userNotes, setUserNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ tool: any; isDuplicate: boolean } | null>(null);

  if (!isOpen) return null;

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await hubClient.importTool(url.trim(), userNotes.trim());
      setResult(res);
      onImportSuccess(res.tool);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi nhập tài nguyên.');
    } finally {
      setIsLoading(false);
    }
  };

  const sampleUrls = [
    { label: 'GitHub Repo', url: 'https://github.com/obra/superpowers' },
    { label: 'Website Tool', url: 'https://v0.dev' },
    { label: 'X (Twitter)', url: 'https://x.com/levelsio/status/1750000000' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Thu thập & Nhập Thông minh</h3>
              <p className="text-xs text-slate-400">Hỗ trợ GitHub, Website công cụ, bài đăng X/Threads</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleImport} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className={`p-3.5 rounded-lg border text-xs ${
              result.isDuplicate
                ? 'bg-amber-950/40 border-amber-800 text-amber-200'
                : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
            }`}>
              <div className="flex items-center gap-2 font-medium mb-1">
                {result.isDuplicate ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    <span>Tài nguyên đã tồn tại trong Thư viện (Phát hiện trùng lặp)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Đã phân tích và thêm vào Thư viện thành công!</span>
                  </>
                )}
              </div>
              <p className="text-slate-300">
                <strong>{result.tool.name}</strong> · Điểm tương thích dự án:{' '}
                <span className="font-semibold text-indigo-300">{result.tool.overallFitScore}/100</span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Đường dẫn URL tài nguyên <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/owner/repo hoặc https://tool.ai"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                required
              />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] text-slate-500">Mẫu gợi ý:</span>
              {sampleUrls.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setUrl(s.url)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-mono"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Ghi chú cá nhân hoặc mục đích sử dụng (tùy chọn)
            </label>
            <textarea
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="VD: Cân nhắc áp dụng cho chuỗi video chăm sóc da Lam House Spa..."
              rows={3}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={isLoading || !url.trim()}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang phân tích URL...</span>
                </>
              ) : (
                <>
                  <span>Nhập vào Thư viện</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
