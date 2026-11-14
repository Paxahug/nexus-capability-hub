import React, { useState, useEffect } from 'react';
import {
  FlaskConical, Play, CheckCircle2, AlertTriangle, ShieldAlert,
  Clock, Plus, RefreshCw, Terminal, Check, Info, FileText, X
} from 'lucide-react';
import { hubClient } from '../api/client';

interface DemoTestLabViewProps {
  initialToolId?: string | null;
}

export const DemoTestLabView: React.FC<DemoTestLabViewProps> = ({ initialToolId }) => {
  const [testRuns, setTestRuns] = useState<any[]>([]);
  const [tools, setTools] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [selectedRun, setSelectedRun] = useState<any | null>(null);

  // New Test Modal State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [formToolId, setFormToolId] = useState(initialToolId || '');
  const [formMethod, setFormMethod] = useState('hosted_api');
  const [formPlan, setFormPlan] = useState('');
  const [formTester, setFormTester] = useState('Platform Engineer');

  const loadTestLabData = async () => {
    setIsLoading(true);
    try {
      const [runsRes, toolsRes] = await Promise.all([
        hubClient.getTestRuns(),
        hubClient.getTools({ limit: 50 }),
      ]);
      setTestRuns(runsRes.testRuns || []);
      setTools(toolsRes.tools || []);
      if (initialToolId && !formToolId) {
        setFormToolId(initialToolId);
        setIsPlanModalOpen(true);
      }
    } catch (err) {
      console.error('Error loading test lab:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTestLabData();
  }, [initialToolId]);

  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formToolId) return;

    try {
      await hubClient.planTest({
        toolId: formToolId,
        testMethod: formMethod,
        testPlan: formPlan.trim() || 'Kế hoạch kiểm thử tính năng tiêu chuẩn trong sandbox',
        tester: formTester.trim() || 'QA Engineer',
      });
      setIsPlanModalOpen(false);
      setFormPlan('');
      loadTestLabData();
    } catch (err: any) {
      alert(err.message || 'Lỗi khi lập kế hoạch thử nghiệm.');
    }
  };

  const handleRunExecution = async (testId: string) => {
    setIsRunningTest(true);
    try {
      const res = await hubClient.runTest(testId);
      loadTestLabData();
      if (selectedRun && selectedRun.id === testId) {
        setSelectedRun((prev: any) => ({ ...prev, status: res.status, results: res.results }));
      }
    } catch (err: any) {
      alert(err.message || 'Lỗi khi thực thi kiểm thử.');
    } finally {
      setIsRunningTest(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Đã vượt qua (Passed)</span>
          </span>
        );
      case 'blocked':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-red-950 text-red-300 border border-red-800">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>Bị chặn (Blocked)</span>
          </span>
        );
      case 'failed':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-amber-950 text-amber-300 border border-amber-800">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Thất bại (Failed)</span>
          </span>
        );
      case 'running':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>Đang chạy</span>
          </span>
        );
      case 'test_planned':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-blue-950 text-blue-300 border border-blue-800">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>Đã lập kế hoạch</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-400">
            Chưa thử nghiệm
          </span>
        );
    }
  };

  const getMethodLabel = (m: string) => {
    switch (m) {
      case 'hosted_api': return 'Hosted API';
      case 'local_sandbox': return 'Local Sandbox';
      case 'official_demo': return 'Official Demo';
      case 'manual_guide': return 'Manual Guide';
      default: return m;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-xl text-white shadow-md">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Phòng Thử nghiệm An toàn (Demo & Test Lab)</h2>
            <p className="text-xs text-slate-400">
              Quy trình kiểm định khép kín: Chưa thử nghiệm → Lập kế hoạch → Phê duyệt → Chạy sandbox → Báo cáo trung thực
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsPlanModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Lập Kế hoạch Kiểm thử Mới</span>
        </button>
      </div>

      {/* Grid: Test Runs List & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Test Runs List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-medium">
            <span>Danh sách Đợt kiểm thử ({testRuns.length})</span>
            <span>Trạng thái & Phương thức</span>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-500">Đang tải lịch sử thử nghiệm...</div>
          ) : testRuns.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400">
              Chưa có đợt kiểm thử nào. Bấm "Lập Kế hoạch Kiểm thử Mới" để bắt đầu.
            </div>
          ) : (
            <div className="space-y-2.5">
              {testRuns.map((run) => {
                const isSelected = selectedRun?.id === run.id;
                return (
                  <div
                    key={run.id}
                    onClick={() => setSelectedRun(run)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800/90 border-indigo-500 ring-1 ring-indigo-500'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm truncate">{run.toolName || run.toolId}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 text-[10px] font-mono border border-slate-800">
                          {getMethodLabel(run.testMethod)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">{run.testPlan}</p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span>Người kiểm thử: <strong className="text-slate-400">{run.tester}</strong></span>
                        {run.startedAt && <span>Bắt đầu: {new Date(run.startedAt).toLocaleDateString('vi-VN')}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      {getStatusBadge(run.status)}

                      {run.status === 'test_planned' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRunExecution(run.id);
                          }}
                          disabled={isRunningTest}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Chạy ngay</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Selected Run Detail & Evidence Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Chi tiết & Nhật ký Kiểm thử</span>
            </h3>
            {selectedRun && getStatusBadge(selectedRun.status)}
          </div>

          {selectedRun ? (
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400">Công cụ mục tiêu:</span>
                <div className="font-semibold text-white text-sm mt-0.5">{selectedRun.toolName || selectedRun.toolId}</div>
              </div>

              <div>
                <span className="text-slate-400">Kế hoạch kiểm thử:</span>
                <p className="text-slate-200 mt-1 leading-relaxed bg-slate-950 p-2.5 rounded border border-slate-800">
                  {selectedRun.testPlan}
                </p>
              </div>

              {/* Execution Results / Blocker Evidence */}
              {selectedRun.results && (
                <div className="space-y-2">
                  <span className="text-slate-400">Kết quả xác thực:</span>
                  <div className={`p-3 rounded-lg border font-mono text-[11px] space-y-1.5 ${
                    selectedRun.status === 'passed'
                      ? 'bg-emerald-950/30 border-emerald-900 text-emerald-200'
                      : selectedRun.status === 'blocked'
                      ? 'bg-red-950/30 border-red-900 text-red-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    {selectedRun.results.blocker && (
                      <div className="text-red-400 font-bold flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>Rào cản: {selectedRun.results.blocker}</span>
                      </div>
                    )}
                    {selectedRun.results.summary && (
                      <div className="text-emerald-400 font-semibold">{selectedRun.results.summary}</div>
                    )}
                    {selectedRun.results.verificationEvidence && (
                      <div className="text-slate-400">Bằng chứng: {selectedRun.results.verificationEvidence}</div>
                    )}
                    {selectedRun.results.recommendation && (
                      <div className="text-amber-300">Khuyến nghị: {selectedRun.results.recommendation}</div>
                    )}
                    {selectedRun.results.latency_ms && (
                      <div className="text-slate-400">Độ trễ đo được: {selectedRun.results.latency_ms} ms</div>
                    )}
                  </div>
                </div>
              )}

              {/* Step Logs */}
              {selectedRun.logs && selectedRun.logs.length > 0 && (
                <div className="space-y-2">
                  <span className="text-slate-400">Nhật ký từng bước:</span>
                  <div className="bg-slate-950 rounded border border-slate-800 p-2.5 font-mono text-[10px] space-y-1 max-h-48 overflow-y-auto">
                    {selectedRun.logs.map((log: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-slate-300">
                        <span>{log.step}</span>
                        <span className={log.status === 'PASSED' || log.status === 'OK' ? 'text-emerald-400' : 'text-amber-400 font-bold'}>
                          [{log.status}]
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedRun.status === 'test_planned' && (
                <button
                  onClick={() => handleRunExecution(selectedRun.id)}
                  disabled={isRunningTest}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chạy kiểm thử ngay</span>
                </button>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-500">
              Chọn một đợt kiểm thử từ danh sách bên trái để kiểm tra nhật ký và bằng chứng thực tế.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Plan New Test */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-400" />
                <span>Lập Kế hoạch Kiểm thử Công cụ</span>
              </h3>
              <button onClick={() => setIsPlanModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePlanSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Chọn công cụ cần kiểm thử <span className="text-red-400">*</span></label>
                <select
                  value={formToolId}
                  onChange={(e) => setFormToolId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                  required
                >
                  <option value="">-- Chọn công cụ --</option>
                  {tools.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Phương thức kiểm thử</label>
                <select
                  value={formMethod}
                  onChange={(e) => setFormMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                >
                  <option value="hosted_api">Hosted API (Gọi qua endpoint an toàn)</option>
                  <option value="local_sandbox">Local Sandbox (Hộp cát Docker cục bộ)</option>
                  <option value="official_demo">Official Demo (Môi trường nhà phát triển)</option>
                  <option value="manual_guide">Manual Guide (Kiểm tra theo quy trình thủ công)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Mục tiêu & Kế hoạch kiểm thử</label>
                <textarea
                  value={formPlan}
                  onChange={(e) => setFormPlan(e.target.value)}
                  placeholder="VD: Kiểm tra tính liên tục của khung hình video và đo độ trễ sinh nội dung..."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Kỹ sư kiểm thử</label>
                <input
                  type="text"
                  value={formTester}
                  onChange={(e) => setFormTester(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!formToolId}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-lg shadow-sm"
                >
                  Tạo kế hoạch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
