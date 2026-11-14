import React, { useState, useEffect } from 'react';
import { AuditRecord, WorkerNode, JobExecution } from '../types';
import { hubClient } from '../api/client';
import { DollarSign, ShieldCheck, Cpu, Clock, CheckCircle2, AlertTriangle, Play, RefreshCw, XCircle } from 'lucide-react';

interface CostAndAuditViewProps {
  onApprovalDone?: () => void;
}

export const CostAndAuditView: React.FC<CostAndAuditViewProps> = ({ onApprovalDone }) => {
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [workers, setWorkers] = useState<WorkerNode[]>([]);
  const [pendingJobs, setPendingJobs] = useState<JobExecution[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [auditRes, workerRes, jobsRes, analyticsRes] = await Promise.all([
        hubClient.getAuditLogs(),
        hubClient.getWorkers(),
        hubClient.getJobs(100),
        hubClient.getAnalytics(),
      ]);

      setAuditLogs(auditRes.logs || []);
      setWorkers(workerRes.workers || []);
      setAnalytics(analyticsRes);

      const waiting = (jobsRes.jobs || []).filter((j: JobExecution) => j.status === 'pending_approval');
      setPendingJobs(waiting);
    } catch (err) {
      console.error('Lỗi tải dữ liệu kiểm toán & chi phí:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveJob = async (jobId: string) => {
    try {
      setApprovingId(jobId);
      await hubClient.approveJob(jobId, 'Phê duyệt bởi Quản trị viên Bảo mật');
      await loadData();
      if (onApprovalDone) onApprovalDone();
    } catch (err: any) {
      alert(`Phê duyệt thất bại: ${err.message}`);
    } finally {
      setApprovingId(null);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    try {
      await hubClient.cancelJob(jobId);
      await loadData();
    } catch (err: any) {
      alert(`Hủy tác vụ thất bại: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Quản lý Chi phí, Hạ tầng & Bảo mật</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Nhật ký kiểm toán bất biến, hàng đợi phê duyệt con người cho sandbox container và giám sát cụm worker.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="p-1.5 text-slate-400 hover:text-slate-200 border border-slate-800 bg-slate-900 rounded transition-colors self-start sm:self-auto"
          title="Làm mới Giám sát"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Top Cost & Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Tổng Chi tiêu Tích lũy</span>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">
            ${(analytics?.totalSpendUsd || 0).toFixed(4)} USD
          </div>
          <span className="text-[11px] text-slate-500 font-sans">Hạch toán trên toàn bộ tenant</span>
        </div>

        <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Token Đã Xử lý</span>
          <div className="text-2xl font-bold text-indigo-400 font-mono tabular-nums">
            {(analytics?.totalTokens || 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-500 font-sans">Prompt & candidate tokens</span>
        </div>

        <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Tổng Lượt Thực thi</span>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">
            {analytics?.totalJobsCount || 0}
          </div>
          <span className="text-[11px] text-slate-500 font-sans">Tác vụ có thể tái lập</span>
        </div>

        <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">Hàng đợi Chờ Duyệt</span>
          <div className={`text-2xl font-bold font-mono tabular-nums ${pendingJobs.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {pendingJobs.length}
          </div>
          <span className="text-[11px] text-slate-500 font-sans">Yêu cầu xác nhận con người</span>
        </div>
      </div>

      {/* Security Human Approvals Queue */}
      {pendingJobs.length > 0 && (
        <div className="p-4 rounded border border-amber-600/70 bg-amber-950/30 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Cổng Phê duyệt Con người Đang Chờ Xác nhận ({pendingJobs.length} tác vụ)</span>
          </div>
          <p className="text-xs text-amber-200/80 font-sans">
            Những tác vụ này nhắm đến môi trường container sandbox hoặc khả năng có rủi ro cao, theo chính sách an toàn bắt buộc phải có xác nhận của người vận hành trước khi thực thi.
          </p>

          <div className="space-y-2">
            {pendingJobs.map((job) => (
              <div
                key={job.id}
                className="p-3.5 rounded bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-amber-400 font-semibold">{job.id}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-indigo-400">{job.capabilityId}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">Ứng dụng: {job.clientAppId}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-sans">
                    Lý do: {job.approval?.reason || 'Thực thi container sandbox có kiểm soát'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleCancelJob(job.id)}
                    className="px-3 py-1.5 text-slate-400 hover:text-white border border-slate-700 rounded transition-colors"
                  >
                    Từ chối & Hủy
                  </button>
                  <button
                    onClick={() => handleApproveJob(job.id)}
                    disabled={approvingId === job.id}
                    className="px-3.5 py-1.5 font-semibold text-white bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 rounded transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    {approvingId === job.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>Phê duyệt & Thực thi</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Worker Nodes & Infrastructure Grid */}
      <div className="border border-slate-800 rounded bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white">Các Node Thực thi & Môi trường Cách ly (Worker Nodes)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Trạng thái hoạt động thời gian thực của worker in-process, container OCI gVisor và cụm GPU A100.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase">
              <tr>
                <th className="py-2.5 px-4 font-medium">Tên Worker Node</th>
                <th className="py-2.5 px-4 font-medium">Phân loại</th>
                <th className="py-2.5 px-4 font-medium">Thông số Phần cứng</th>
                <th className="py-2.5 px-4 font-medium">Môi trường Cách ly</th>
                <th className="py-2.5 px-4 font-medium">Tải Công việc</th>
                <th className="py-2.5 px-4 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {workers.map((w) => (
                <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-sans font-semibold text-white whitespace-nowrap">{w.name}</td>
                  <td className="py-3 px-4 text-indigo-400">{w.type}</td>
                  <td className="py-3 px-4 text-slate-400">{w.specs.cpu} / {w.specs.ram} {w.specs.gpu ? `· ${w.specs.gpu}` : ''}</td>
                  <td className="py-3 px-4 text-slate-300">{w.specs.sandbox}</td>
                  <td className="py-3 px-4 tabular-nums">{w.activeJobs} / {w.maxConcurrentJobs} tác vụ</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        w.status === 'online'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : w.status === 'busy'
                          ? 'bg-indigo-950 text-indigo-400 border border-indigo-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {w.status === 'online' ? 'TRỰC TUYẾN' : w.status === 'draining' ? 'CHỜ KẾT NỐI' : w.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable Audit Logs Stream */}
      <div className="border border-slate-800 rounded bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Nhật ký Kiểm toán Bất biến (Security Audit Trail)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Lưu vết bất biến có gắn dấu thời gian cho mọi hoạt động đăng ký kho, gọi năng lực và quyết định phê duyệt.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">{auditLogs.length} sự kiện đã ghi nhận</span>
        </div>

        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase sticky top-0">
              <tr>
                <th className="py-2.5 px-4 font-medium">Thời gian</th>
                <th className="py-2.5 px-4 font-medium">Chủ thể (Actor)</th>
                <th className="py-2.5 px-4 font-medium">Hành động</th>
                <th className="py-2.5 px-4 font-medium">Tài nguyên Mục tiêu</th>
                <th className="py-2.5 px-4 font-medium">Chi tiết Ghi nhận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap tabular-nums">
                    {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
                  </td>
                  <td className="py-2.5 px-4 text-white whitespace-nowrap">{log.actor}</td>
                  <td className="py-2.5 px-4 text-indigo-400 font-semibold whitespace-nowrap">{log.action}</td>
                  <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">{log.resourceType}: {log.resourceId}</td>
                  <td className="py-2.5 px-4 text-slate-300 font-sans text-xs">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
