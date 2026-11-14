import React, { useState, useEffect } from 'react';
import {
  Layers, Sparkles, Bot, FlaskConical, ShieldCheck, Play, ArrowRight,
  CheckCircle2, AlertTriangle, ExternalLink, Cpu, DollarSign, Database,
  TrendingUp, Compass, FileCode
} from 'lucide-react';
import { hubClient } from '../api/client';

interface OverviewDashboardProps {
  onNavigateTab: (tab: string, extra?: any) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ onNavigateTab }) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('lam_house_spa');
  const [topTools, setTopTools] = useState<any[]>([]);
  const [capabilities, setCapabilities] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [testRuns, setTestRuns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [projRes, toolsRes, capRes, anaRes, testRes] = await Promise.all([
          hubClient.getProjects(),
          hubClient.getTools({ projectId: selectedProjectId, limit: 6 }),
          hubClient.getCapabilities(),
          hubClient.getAnalytics().catch(() => null),
          hubClient.getTestRuns().catch(() => ({ testRuns: [] })),
        ]);
        setProjects(projRes.projects || []);
        setTopTools(toolsRes.tools || []);
        setCapabilities(capRes.capabilities || []);
        setAnalytics(anaRes);
        setTestRuns((testRes.testRuns || []).slice(0, 3));
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedProjectId]);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || {
    name: 'Lam House Spa Content & Automation',
    description: 'Tự động hóa kịch bản video chăm sóc da & liệu trình spa',
    budgetLimitUsd: 50.0,
    currentSpendUsd: 2.45,
  };

  return (
    <div className="space-y-6">
      {/* Hero Welcome & Quick Action Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-indigo-900/40 p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nền tảng Năng lực & Công cụ AI Hợp nhất</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Nexus AI Capability Hub
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            Một nền tảng độc lập, trung thực và trực quan để khám phá, đánh giá, kiểm thử an toàn và kết nối hơn 12 kho mã nguồn, kỹ năng AI chuẩn SKILL.md, mô hình và quy trình tự động hóa cho các dự án thực tế.
          </p>

          {/* Quick Hub Navigation Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigateTab('tools')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <Layers className="w-4 h-4" />
              <span>Khám phá Thư viện Công cụ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onNavigateTab('advisor')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
            >
              <Bot className="w-4 h-4 text-indigo-400" />
              <span>Hỏi Cố vấn AI</span>
            </button>

            <button
              onClick={() => onNavigateTab('test_lab')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
            >
              <FlaskConical className="w-4 h-4 text-emerald-400" />
              <span>Phòng Thử nghiệm (Test Lab)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Công cụ trong Thư viện</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">12+</div>
          <div className="text-[11px] text-slate-500">Đầy đủ hướng dẫn Win/Docker</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Năng lực Sẵn sàng (Live)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {capabilities.filter((c) => c.readinessStatus === 'verified_ready').length}
          </div>
          <div className="text-[11px] text-emerald-400/90">Xác thực bằng chứng thực tế</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Chi phí Đã tiêu thụ</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            ${(analytics?.totalSpendUsd || activeProject.currentSpendUsd || 2.45).toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-500">
            Ngân sách: ${activeProject.budgetLimitUsd?.toFixed(2) || '50.00'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Dự án Hoạt động</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{projects.length || 5}</div>
          <div className="text-[11px] text-slate-500">Lam House Spa & 4 dự án khác</div>
        </div>
      </div>

      {/* Project Switcher Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs text-slate-400">Chọn dự án đang tối ưu:</span>
          <div className="flex items-center gap-2 mt-1">
            <h3 className="text-base font-bold text-white">{activeProject.name}</h3>
            <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800">
              Độ ưu tiên cao
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{activeProject.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {projects.map((p) => {
            const isSelected = p.id === selectedProjectId;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {p.name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Recommended Tools for the Project */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Công cụ Đề xuất Hàng đầu cho Dự án này</h3>
          </div>
          <button
            onClick={() => onNavigateTab('tools')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>Xem tất cả công cụ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topTools.slice(0, 3).map((tool) => (
            <div
              key={tool.id}
              className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-colors shadow-sm"
            >
              <div className="relative h-32 bg-slate-950 overflow-hidden">
                <img src={tool.thumbnailUrl} alt={tool.name} className="w-full h-full object-cover opacity-85" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/20" />
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] text-slate-300 uppercase font-mono">
                    {tool.sourcePlatform}
                  </span>
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-indigo-950/90 border border-indigo-500/50 text-[11px] font-bold text-white font-mono">
                  {tool.overallFitScore}/100
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="text-sm font-semibold text-white truncate">{tool.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {tool.shortDescription}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 capitalize">
                    {tool.costClassification}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onNavigateTab('test_lab', { toolId: tool.id })}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-[11px] font-medium flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Test</span>
                    </button>
                    <button
                      onClick={() => onNavigateTab('tools')}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Chi tiết
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Columns: Recent Test Results & Active Capabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent Test Lab Results */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Kết quả Thử nghiệm Gần đây</h3>
            </div>
            <button
              onClick={() => onNavigateTab('test_lab')}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Mở Test Lab
            </button>
          </div>

          <div className="space-y-2.5">
            {testRuns.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">Chưa có dữ liệu kiểm thử.</div>
            ) : (
              testRuns.map((run) => (
                <div key={run.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{run.toolName || run.toolId}</div>
                    <div className="text-[11px] text-slate-400 truncate">{run.testPlan}</div>
                  </div>
                  <div className="shrink-0">
                    {run.status === 'passed' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                        Passed
                      </span>
                    ) : run.status === 'blocked' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-950 text-red-400 border border-red-800">
                        Blocked
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-950 text-blue-400 border border-blue-800">
                        Planned
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Core Verified Capabilities */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">Năng lực Dùng chung (Shared APIs)</h3>
            </div>
            <button
              onClick={() => onNavigateTab('capabilities')}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Xem tất cả
            </button>
          </div>

          <div className="space-y-2.5">
            {capabilities.slice(0, 3).map((cap) => (
              <div key={cap.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{cap.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{cap.description}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-mono text-slate-500">{cap.adapterType}</span>
                  <button
                    onClick={() => onNavigateTab('capabilities')}
                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-semibold"
                  >
                    Khởi chạy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
