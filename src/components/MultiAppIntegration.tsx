import React, { useState, useEffect } from 'react';
import { ClientApplication } from '../types';
import { hubClient } from '../api/client';
import { Terminal, Key, Copy, Check, Play, RefreshCw, Code2, Download, Layers } from 'lucide-react';

export const MultiAppIntegration: React.FC = () => {
  const [apps, setApps] = useState<ClientApplication[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedSdk, setCopiedSdk] = useState(false);
  const [sdkCode, setSdkCode] = useState('');

  // Live Consumer Simulator States
  const [app1Submitting, setApp1Submitting] = useState(false);
  const [app1Result, setApp1Result] = useState<any | null>(null);

  const [app2Submitting, setApp2Submitting] = useState(false);
  const [app2Result, setApp2Result] = useState<any | null>(null);

  useEffect(() => {
    hubClient.getClientApps().then((res) => setApps(res.apps || []));
    fetch('/api/v1/sdk/typescript')
      .then((r) => r.text())
      .then((txt) => setSdkCode(txt))
      .catch(() => {});
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopySdk = () => {
    navigator.clipboard.writeText(sdkCode);
    setCopiedSdk(true);
    setTimeout(() => setCopiedSdk(false), 2000);
  };

  // Simulate call from App 1 (ContentStudio AI)
  const invokeFromApp1 = async () => {
    try {
      setApp1Submitting(true);
      const res = await fetch('/api/v1/capabilities/cap_marketing_copywriting/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'ais_live_key_content_studio_99x',
        },
        body: JSON.stringify({
          input: {
            product_name: 'ContentStudio MagicCut',
            target_audience: 'Nhà sáng tạo YouTube Shorts & TikTok',
            value_proposition: 'Tự động biến podcast 1 tiếng thành 10 video ngắn triệu view kèm phụ đề tự động',
          },
        }),
      });
      const data = await res.json();
      setApp1Result(data);
      hubClient.getClientApps().then((r) => setApps(r.apps || []));
    } catch (err: any) {
      alert(`Lỗi ứng dụng 1: ${err.message}`);
    } finally {
      setApp1Submitting(false);
    }
  };

  // Simulate call from App 2 (GrowthCampaign Bot)
  const invokeFromApp2 = async () => {
    try {
      setApp2Submitting(true);
      const res = await fetch('/api/v1/capabilities/cap_marketing_copywriting/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'ais_live_key_growth_campaign_77y',
        },
        body: JSON.stringify({
          input: {
            product_name: 'LeadFlow Automator',
            target_audience: 'Giám đốc Kinh doanh B2B & Growth Leader',
            value_proposition: 'Tiếp cận khách hàng lạnh cá nhân hóa tự động với tỉ lệ vào Inbox 99%',
          },
        }),
      });
      const data = await res.json();
      setApp2Result(data);
      hubClient.getClientApps().then((r) => setApps(r.apps || []));
    } catch (err: any) {
      alert(`Lỗi ứng dụng 2: ${err.message}`);
    } finally {
      setApp2Submitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Tích hợp Đa Ứng dụng & Bộ SDK TypeScript</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Sử dụng chung năng lực từ Google AI Studio, Codex, Claude Code hoặc bất kỳ ứng dụng web/backend nào.
          </p>
        </div>
        <button
          onClick={handleCopySdk}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors whitespace-nowrap self-start sm:self-auto shadow-sm"
        >
          {copiedSdk ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedSdk ? 'Đã sao chép SDK' : 'Sao chép TypeScript SDK'}</span>
        </button>
      </div>

      {/* Side-by-side Live Multi-App Consumer Demonstration */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            Mô phỏng Hai Ứng dụng Riêng biệt cùng Tiêu thụ Năng lực
          </span>
          <span className="text-xs text-slate-500 font-mono">
            Chung Năng lực · Khóa API Độc lập · Hạch toán Chi phí Tách biệt
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* App 1 Container */}
          <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-3 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-800 font-semibold">
                  Ứng dụng Tiêu thụ 1
                </span>
                <h3 className="text-sm font-bold text-white mt-1.5">ContentStudio AI App</h3>
                <span className="text-slate-500 font-mono text-[11px] block">
                  Khóa API: ais_live_key_content_studio_99x
                </span>
              </div>
              <button
                onClick={invokeFromApp1}
                disabled={app1Submitting}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 rounded transition-colors shrink-0 shadow-sm"
              >
                {app1Submitting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                <span>Gửi Yêu cầu API</span>
              </button>
            </div>

            <p className="text-slate-400 text-xs font-sans">
              Payload đầu vào: <span className="text-slate-200">"Biến podcast 1 tiếng thành 10 video ngắn kèm phụ đề"</span>
            </p>

            {app1Result && (
              <div className="p-3 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Mã Job: {app1Result.jobId}</span>
                  <span className="tabular-nums font-bold">${app1Result.cost?.totalCostUsd} USD</span>
                </div>
                <div className="text-slate-300 font-sans text-xs pt-1">
                  <span className="text-slate-500 font-mono block text-[10px]">Tiêu đề do Model sinh ra:</span>
                  {app1Result.output?.headline_options?.[0]}
                </div>
              </div>
            )}
          </div>

          {/* App 2 Container */}
          <div className="p-4 rounded border border-slate-800 bg-slate-900 space-y-3 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800 font-semibold">
                  Ứng dụng Tiêu thụ 2
                </span>
                <h3 className="text-sm font-bold text-white mt-1.5">GrowthCampaign Autonomous Bot</h3>
                <span className="text-slate-500 font-mono text-[11px] block">
                  Khóa API: ais_live_key_growth_campaign_77y
                </span>
              </div>
              <button
                onClick={invokeFromApp2}
                disabled={app2Submitting}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 rounded transition-colors shrink-0 shadow-sm"
              >
                {app2Submitting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                <span>Gửi Yêu cầu API</span>
              </button>
            </div>

            <p className="text-slate-400 text-xs font-sans">
              Payload đầu vào: <span className="text-slate-200">"Tiếp cận khách hàng lạnh cá nhân hóa B2B"</span>
            </p>

            {app2Result && (
              <div className="p-3 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Mã Job: {app2Result.jobId}</span>
                  <span className="tabular-nums font-bold">${app2Result.cost?.totalCostUsd} USD</span>
                </div>
                <div className="text-slate-300 font-sans text-xs pt-1">
                  <span className="text-slate-500 font-mono block text-[10px]">Tiêu đề do Model sinh ra:</span>
                  {app2Result.output?.headline_options?.[0]}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Registered Client Applications Table */}
      <div className="border border-slate-800 rounded bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white">Danh sách Khóa API Tenant & Hạn mức Tốc độ (Rate Limits)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Quản lý hạn ngạch độc lập, phân quyền năng lực và theo dõi tổng chi tiêu theo từng ứng dụng.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase">
              <tr>
                <th className="py-2.5 px-4 font-medium">Tên Ứng dụng</th>
                <th className="py-2.5 px-4 font-medium">Khóa API Xác thực</th>
                <th className="py-2.5 px-4 font-medium">Hạn ngạch Tốc độ</th>
                <th className="py-2.5 px-4 font-medium">Tổng Lượt Chạy</th>
                <th className="py-2.5 px-4 font-medium">Chi tiêu Tích lũy</th>
                <th className="py-2.5 px-4 font-medium">Sao chép</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-sans font-semibold text-white whitespace-nowrap">{app.name}</td>
                  <td className="py-3 px-4 text-indigo-400">{app.apiKey}</td>
                  <td className="py-3 px-4 tabular-nums">{app.rateLimitPerMin} req/phút</td>
                  <td className="py-3 px-4 tabular-nums">{app.totalJobs}</td>
                  <td className="py-3 px-4 tabular-nums text-emerald-400 font-semibold">${app.totalSpendUsd.toFixed(4)} USD</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleCopy(app.apiKey, app.id)}
                      className="p-1 text-slate-400 hover:text-white transition-colors"
                      title="Sao chép khóa"
                    >
                      {copiedKey === app.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TypeScript SDK & cURL Playground */}
      <div className="p-5 rounded border border-slate-800 bg-slate-900 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono text-indigo-400">Tích hợp Mã nguồn</span>
            <h3 className="text-sm font-bold text-white">Ví dụ Gọi API qua cURL & TypeScript SDK</h3>
          </div>
          <button
            onClick={handleCopySdk}
            className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-mono"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Sao chép File SDK</span>
          </button>
        </div>

        <div className="space-y-2 text-xs font-mono">
          <span className="text-slate-400 block font-semibold font-sans">1. Gọi Trực tiếp bằng lệnh cURL:</span>
          <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300 overflow-x-auto leading-relaxed">
{`curl -X POST "${window.location.origin}/api/v1/capabilities/cap_marketing_copywriting/jobs" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ais_live_key_content_studio_99x" \\
  -d '{
    "input": {
      "product_name": "Tác tử Tự hành AI",
      "target_audience": "Lập trình viên & Kiến trúc sư",
      "value_proposition": "Thực thi chuẩn hóa qua các adapter đã kiểm định"
    }
  }'`}
          </pre>

          <span className="text-slate-400 block font-semibold pt-2 font-sans">2. Sử dụng TypeScript Client SDK:</span>
          <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-indigo-300 overflow-x-auto max-h-56 leading-relaxed">
{`import { CapabilityHubClient } from './CapabilityHubClient';

const client = new CapabilityHubClient({
  baseUrl: '${window.location.origin}',
  apiKey: 'ais_live_key_content_studio_99x',
});

// 1. Khám phá danh mục năng lực
const { capabilities } = await client.listCapabilities({ category: 'marketing' });

// 2. Gửi yêu cầu thực thi tác vụ
const job = await client.submitJob('cap_marketing_copywriting', {
  product_name: 'NexusFlow AI',
  target_audience: 'Kỹ sư SRE',
  value_proposition: 'Tự động hóa khắc phục sự cố hệ thống'
});

// 3. Polling trạng thái đến khi hoàn tất
const result = await client.pollJobUntilComplete(job.jobId);
console.log('Tệp Artifacts tạo ra:', result.artifacts);`}
          </pre>
        </div>
      </div>
    </div>
  );
};
