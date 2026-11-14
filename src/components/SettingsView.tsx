import React, { useState, useEffect } from 'react';
import { Sliders, Save, RotateCcw, CheckCircle2, Shield, Key, Cpu, Globe, AlertCircle } from 'lucide-react';
import { hubClient } from '../api/client';

export const SettingsView: React.FC = () => {
  const [weights, setWeights] = useState({
    projectRelevance: 0.30,
    practicalEffectiveness: 0.25,
    costEfficiency: 0.20,
    easeOfInstallation: 0.15,
    reliabilityAndMaintenance: 0.10,
  });
  const [defaultProject, setDefaultProject] = useState('lam_house_spa');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const s = await hubClient.getSettings();
        if (s.scoring_weights) {
          setWeights(s.scoring_weights);
        }
        if (s.default_project) {
          setDefaultProject(s.default_project);
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  const handleSave = async () => {
    try {
      await hubClient.updateSettings({
        scoring_weights: weights,
        default_project: defaultProject,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Lỗi lưu cấu hình.');
    }
  };

  const handleReset = () => {
    setWeights({
      projectRelevance: 0.30,
      practicalEffectiveness: 0.25,
      costEfficiency: 0.20,
      easeOfInstallation: 0.15,
      reliabilityAndMaintenance: 0.10,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Cài đặt Hệ thống & Trọng số Điểm số</h2>
            <p className="text-xs text-slate-400">
              Tùy biến công thức tính điểm cá nhân hóa và quản lý kết nối môi trường hạ tầng
            </p>
          </div>
        </div>

        {isSaved && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 rounded text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Đã lưu thành công!</span>
          </div>
        )}
      </div>

      {/* Scoring Weights Sliders Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Trọng số Đánh giá Cá nhân hóa (Personal Fit Weights)</h3>
            <p className="text-xs text-slate-400">
              Tổng các trọng số phải bằng 100% để đảm bảo tính chính xác của điểm số 0-100.
            </p>
          </div>
          <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded ${
            Math.abs(totalWeight - 1.0) < 0.01
              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              : 'bg-amber-950 text-amber-400 border border-amber-800'
          }`}>
            Tổng: {(totalWeight * 100).toFixed(0)}%
          </span>
        </div>

        <div className="space-y-4 text-xs">
          {/* Dimension 1 */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-200">1. Độ phù hợp mục tiêu dự án (Project Relevance)</span>
              <span className="text-indigo-400 font-mono font-bold">{(weights.projectRelevance * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={weights.projectRelevance}
              onChange={(e) => setWeights({ ...weights, projectRelevance: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">Mức độ tương thích với kịch bản cụ thể của Lam House Spa, Faceless Video, v.v.</p>
          </div>

          {/* Dimension 2 */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-200">2. Hiệu quả thực tế & Bằng chứng xác thực (Practical Effectiveness)</span>
              <span className="text-indigo-400 font-mono font-bold">{(weights.practicalEffectiveness * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.05"
              value={weights.practicalEffectiveness}
              onChange={(e) => setWeights({ ...weights, practicalEffectiveness: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">Dựa trên các sự thật đã xác thực và khả năng chạy thực tế không phụ thuộc ảo tưởng.</p>
          </div>

          {/* Dimension 3 */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-200">3. Tối ưu chi phí vận hành (Cost Efficiency)</span>
              <span className="text-indigo-400 font-mono font-bold">{(weights.costEfficiency * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.05"
              value={weights.costEfficiency}
              onChange={(e) => setWeights({ ...weights, costEfficiency: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">Ưu tiên các công cụ miễn phí mã nguồn mở (OSS) hoặc chi phí token cực thấp.</p>
          </div>

          {/* Dimension 4 */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-200">4. Độ dễ dàng cài đặt & Môi trường (Ease of Installation)</span>
              <span className="text-indigo-400 font-mono font-bold">{(weights.easeOfInstallation * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              value={weights.easeOfInstallation}
              onChange={(e) => setWeights({ ...weights, easeOfInstallation: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">Khả năng chạy mượt trên Windows PC hoặc có sẵn Docker Compose.</p>
          </div>

          {/* Dimension 5 */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-medium">
              <span className="text-slate-200">5. Độ tin cậy & Bản quyền giấy phép (Reliability & Maintenance)</span>
              <span className="text-indigo-400 font-mono font-bold">{(weights.reliabilityAndMaintenance * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.30"
              step="0.05"
              value={weights.reliabilityAndMaintenance}
              onChange={(e) => setWeights({ ...weights, reliabilityAndMaintenance: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">Giấy phép chuẩn MIT / Apache-2.0 và lịch sử cập nhật mã nguồn ổn định.</p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại mặc định</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu Trọng số Cấu hình</span>
          </button>
        </div>
      </div>

      {/* System Infrastructure Status */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <span>Trạng thái Hạ tầng & Môi trường Kết nối</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Google Gemini API</div>
              <div className="text-[11px] text-slate-400">gemini-3.8-flash (Mô hình tạo văn bản & kỹ năng)</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold">
              Sẵn sàng
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Primary In-Process Worker</div>
              <div className="text-[11px] text-slate-400">Node-A1 (Thực thi Prompt Skills & E2E)</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold">
              Online
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Docker Sandbox Worker</div>
              <div className="text-[11px] text-slate-400">Node-B2 (EdgeTTS, FFmpeg cho MoneyPrinter)</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700 font-semibold">
              Chưa cắm (Offline)
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Cloud GPU A100 Cluster</div>
              <div className="text-[11px] text-slate-400">GPU-Node-C1 (LongCat Video Diffusion)</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700 font-semibold">
              Cần Token Ngoại vi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
