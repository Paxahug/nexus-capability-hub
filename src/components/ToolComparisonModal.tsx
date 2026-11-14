import React from 'react';
import { X, Award, Check, AlertTriangle, Layers, ShieldCheck, DollarSign, Monitor, Cpu } from 'lucide-react';

interface ToolComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  comparisonData: {
    tools: any[];
    recommendation: {
      winnerId: string;
      winnerName: string;
      score: number;
      reasoning: string;
      overlapSummary: string;
    };
    overlapDetected: boolean;
  } | null;
  onSelectWinner?: (toolId: string) => void;
}

export const ToolComparisonModal: React.FC<ToolComparisonModalProps> = ({
  isOpen,
  onClose,
  comparisonData,
  onSelectWinner,
}) => {
  if (!isOpen || !comparisonData) return null;

  const { tools, recommendation, overlapDetected } = comparisonData;

  const formatCostBadge = (cost: string) => {
    switch (cost) {
      case 'free_oss':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950 text-emerald-400 border border-emerald-800">Miễn phí OSS</span>;
      case 'freemium':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-cyan-950 text-cyan-400 border border-cyan-800">Freemium</span>;
      case 'paid_api_required':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-950 text-indigo-400 border border-indigo-800">Cần API trả phí</span>;
      case 'gpu_intensive':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-purple-950 text-purple-400 border border-purple-800">Cần GPU cao cấp</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300">{cost}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">So sánh Đối chiếu Công cụ</h3>
              <p className="text-xs text-slate-400">
                Phân tích {tools.length} công cụ song song · Phát hiện trùng lặp chức năng
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Winner Recommendation Banner */}
        <div className="p-4 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-indigo-950/60 border-b border-indigo-900/40 shrink-0">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg mt-0.5">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex-1 text-xs space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white">Đề xuất Tối ưu:</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                  {recommendation.winnerName} ({recommendation.score}/100)
                </span>
                {overlapDetected && (
                  <span className="flex items-center gap-1 text-[11px] text-amber-300/90 ml-auto">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Phát hiện trùng lặp năng lực</span>
                  </span>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed">{recommendation.reasoning}</p>
              {recommendation.overlapSummary && (
                <p className="text-slate-400 text-[11px]">{recommendation.overlapSummary}</p>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((t) => {
              const isWinner = t.id === recommendation.winnerId;
              return (
                <div
                  key={t.id}
                  className={`flex flex-col rounded-xl border p-4 transition-all ${
                    isWinner
                      ? 'bg-indigo-950/20 border-indigo-500 shadow-md ring-1 ring-indigo-500/50'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  {/* Top card */}
                  <div className="flex items-start gap-3 mb-3">
                    <img
                      src={t.thumbnailUrl}
                      alt={t.name}
                      className="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-semibold text-white truncate">{t.name}</h4>
                        {isWinner && (
                          <span className="p-0.5 bg-amber-500 text-slate-950 rounded-full" title="Đề xuất tốt nhất">
                            <Award className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">{t.category}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-xs font-bold text-indigo-400">{t.overallFitScore}/100</span>
                        <span className="text-[10px] text-slate-500">phù hợp</span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 mb-4 line-clamp-2 leading-relaxed">
                    {t.shortDescription}
                  </p>

                  {/* Attributes Matrix */}
                  <div className="space-y-2.5 text-xs flex-1 border-t border-slate-800/80 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Phân loại chi phí:</span>
                      {formatCostBadge(t.costClassification)}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Trạng thái:</span>
                      <span className="capitalize font-medium text-slate-200">{t.adoptionStatus}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Bản quyền:</span>
                      <span className="font-mono text-slate-300">{t.license}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Windows PC:</span>
                      <span className={t.windowsCompatible ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                        {t.windowsCompatible ? 'Tương thích tốt' : 'Cần WSL / VM'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Docker:</span>
                      <span className={t.dockerSupported ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                        {t.dockerSupported ? 'Hỗ trợ' : 'Không có sẵn'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Yêu cầu GPU:</span>
                      <span className={t.gpuRequired ? 'text-amber-400 font-medium' : 'text-slate-300'}>
                        {t.gpuRequired ? 'Bắt buộc GPU' : 'Không cần'}
                      </span>
                    </div>

                    {/* Breakdown radar values */}
                    {t.fitScoreBreakdown && (
                      <div className="pt-2 border-t border-slate-800/60 space-y-1.5 text-[11px]">
                        <div className="flex justify-between text-slate-400">
                          <span>Phù hợp dự án:</span>
                          <span className="text-slate-200 font-mono">{t.fitScoreBreakdown.projectRelevance}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Hiệu quả thực tế:</span>
                          <span className="text-slate-200 font-mono">{t.fitScoreBreakdown.practicalEffectiveness}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Tối ưu chi phí:</span>
                          <span className="text-slate-200 font-mono">{t.fitScoreBreakdown.costEfficiency}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Dễ cài đặt:</span>
                          <span className="text-slate-200 font-mono">{t.fitScoreBreakdown.easeOfInstallation}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action */}
                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={() => onSelectWinner && onSelectWinner(t.id)}
                      className={`w-full py-1.5 px-3 rounded text-xs font-semibold transition-colors ${
                        isWinner
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {isWinner ? 'Chọn công cụ chiến thắng' : 'Xem chi tiết'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-500">
          <span>Công thức tính điểm minh bạch theo cấu hình trọng số hệ thống.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
