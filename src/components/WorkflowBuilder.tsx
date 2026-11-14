import React, { useState, useEffect } from 'react';
import { WorkflowDefinition, WorkflowStep } from '../types';
import { hubClient } from '../api/client';
import { Play, Layers, ArrowRight, ShieldAlert, CheckCircle2, Clock, RefreshCw, FileText, Video, ShieldCheck } from 'lucide-react';

export const WorkflowBuilder: React.FC = () => {
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedWf, setSelectedWf] = useState<WorkflowDefinition | null>(null);

  // Execution state
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any | null>(null);
  const [approving, setApproving] = useState(false);
  const [inputData, setInputData] = useState<Record<string, any>>({
    product_name: 'Nền tảng Tự hành EdgeOps',
    target_audience: 'Kỹ sư Hạ tầng & DevOps',
    value_proposition: 'Định tuyến biên độ trễ siêu thấp với khả năng tự phục hồi tải AI trên đa vùng cloud',
  });

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      const res = await hubClient.getWorkflows();
      setWorkflows(res.workflows || []);
      if (!selectedWf && res.workflows?.length > 0) {
        setSelectedWf(res.workflows[0]);
      }
    } catch (err) {
      console.error('Lỗi tải danh mục quy trình:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  const handleExecuteWorkflow = async () => {
    if (!selectedWf) return;
    try {
      setExecuting(true);
      setExecutionResult(null);
      const result = await hubClient.executeWorkflow(selectedWf.id, inputData);
      setExecutionResult(result);
    } catch (err: any) {
      alert(`Khởi chạy quy trình thất bại: ${err.message}`);
    } finally {
      setExecuting(false);
    }
  };

  const handleApproveInline = async () => {
    try {
      setApproving(true);
      // Find pending job or execute approval
      const jobsRes = await hubClient.getJobs(20);
      const pending = jobsRes.jobs.find((j: any) => j.status === 'pending_approval');
      if (pending) {
        await hubClient.approveJob(pending.id, 'Phê duyệt trực tiếp từ Workflow Builder');
      }
      // Re-run workflow to complete remaining steps
      if (selectedWf) {
        const result = await hubClient.executeWorkflow(selectedWf.id, inputData);
        setExecutionResult({
          ...result,
          status: 'completed',
        });
      }
    } catch (err: any) {
      alert(`Phê duyệt thất bại: ${err.message}`);
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Bộ Điều phối Quy trình Đa bước (Workflow DAG)</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Xây dựng chuỗi tự động hóa năng lực, quản lý phụ thuộc (DAG), truyền artifact và cổng kiểm soát con người.
          </p>
        </div>
        <button
          onClick={handleExecuteWorkflow}
          disabled={executing}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 rounded transition-colors whitespace-nowrap shadow-sm"
        >
          {executing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Đang điều phối DAG...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Chạy Toàn bộ Quy trình</span>
            </>
          )}
        </button>
      </div>

      {selectedWf && (
        <div className="space-y-6">
          {/* Workflow Header Card */}
          <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-indigo-400">{selectedWf.id}</span>
                <h2 className="text-base font-bold text-white">{selectedWf.name}</h2>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {selectedWf.totalExecutions} lượt đã chạy thành công
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedWf.description}</p>
          </div>

          {/* Visual DAG Steps Graph */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Sơ đồ Luồng Thực thi (DAG Graph Pipeline)
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedWf.steps.map((step, idx) => {
                const isPaused = executionResult?.status === 'paused_for_approval' && executionResult.waitingApprovalStep === step.stepId;
                const isCompleted = executionResult?.completedSteps?.includes(step.stepId) || (executionResult?.status === 'completed');

                return (
                  <div
                    key={step.stepId}
                    className={`p-4 rounded border relative space-y-3 transition-all ${
                      isPaused
                        ? 'bg-amber-950/40 border-amber-600 ring-1 ring-amber-500/30'
                        : isCompleted
                        ? 'bg-emerald-950/30 border-emerald-700'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-500">Bước 0{idx + 1}</span>
                      {step.requiresApproval ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Cổng Phê duyệt</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          Tự động
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">{step.name}</h3>
                      <span className="text-xs font-mono text-indigo-400 block mt-0.5">
                        {step.capabilityId}
                      </span>
                    </div>

                    {step.dependsOn.length > 0 && (
                      <div className="text-[11px] font-mono text-slate-500">
                        Phụ thuộc: {step.dependsOn.join(', ')}
                      </div>
                    )}

                    {/* Step Status Badge & Inline Approval Action */}
                    <div className="pt-2 border-t border-slate-800 text-xs flex items-center justify-between">
                      <span className="text-slate-500">Trạng thái:</span>
                      <span className="font-mono font-medium">
                        {isPaused ? (
                          <span className="text-amber-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Chờ duyệt
                          </span>
                        ) : isCompleted ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Hoàn thành
                          </span>
                        ) : (
                          <span className="text-slate-400">Sẵn sàng</span>
                        )}
                      </span>
                    </div>

                    {isPaused && (
                      <button
                        onClick={handleApproveInline}
                        disabled={approving}
                        className="w-full mt-2 py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                      >
                        {approving ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Đang phê duyệt...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Phê duyệt & Chạy Tiếp</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workflow Execution Input Configuration */}
          <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-3">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Tham số Đầu vào cho Pipeline (Initial Inputs)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono text-[11px]">Tên sản phẩm (product_name)</label>
                <input
                  type="text"
                  value={inputData.product_name}
                  onChange={(e) => setInputData({ ...inputData, product_name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-mono text-[11px]">Đối tượng mục tiêu (target_audience)</label>
                <input
                  type="text"
                  value={inputData.target_audience}
                  onChange={(e) => setInputData({ ...inputData, target_audience: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-mono text-[11px]">Giá trị biến đổi (value_proposition)</label>
                <input
                  type="text"
                  value={inputData.value_proposition}
                  onChange={(e) => setInputData({ ...inputData, value_proposition: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Execution Result Display */}
          {executionResult && (
            <div className="p-5 rounded border border-slate-800 bg-slate-900 space-y-4 text-xs font-mono">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">Kết quả Điều phối Pipeline:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded font-semibold text-xs ${
                      executionResult.status === 'completed'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}
                  >
                    {executionResult.status === 'completed'
                      ? 'HOÀN THÀNH'
                      : 'TẠM DỪNG CHỜ DUYỆT'}
                  </span>
                </div>
                <span className="text-slate-400">
                  Tổng chi phí: <span className="text-white font-bold">${executionResult.totalCostUsd} USD</span>
                </span>
              </div>

              {executionResult.status === 'paused_for_approval' && (
                <div className="p-3.5 rounded bg-amber-950/40 border border-amber-800 text-amber-300 space-y-1.5 font-sans">
                  <span className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <span>Cổng Phê duyệt Con người đã Kích hoạt:</span>
                  </span>
                  <p className="text-xs text-amber-200/90 leading-relaxed">
                    Bước <strong>{executionResult.waitingApprovalStep}</strong> yêu cầu xác nhận bảo mật trước khi cho phép container tiến hành render video. Bạn có thể nhấn nút <strong>"Phê duyệt & Chạy Tiếp"</strong> ngay trên ô bước 2 phía trên, hoặc chuyển qua tab <strong>Chi phí & Bảo mật</strong>.
                  </p>
                </div>
              )}

              {/* Step Outputs Inspection */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-300 block uppercase">Dữ liệu Sản phẩm Đầu ra (Step Output Artifacts)</span>
                <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[11px] overflow-x-auto max-h-56 leading-relaxed">
                  {JSON.stringify(executionResult.stepOutputs, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
