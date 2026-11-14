import React, { useEffect, useState } from 'react';
import { hubClient } from '../api/client';
import { VideoResearchTab } from './video/VideoResearchTab';
import { VideoInspirationTab } from './video/VideoInspirationTab';
import { VideoEnginesTab } from './video/VideoEnginesTab';
import { VideoOrchestratorTab } from './video/VideoOrchestratorTab';
import { Search, Film, Cpu, Play, FileCode2, ShieldCheck, AlertTriangle } from 'lucide-react';

export const VideoStudioWorkspace: React.FC = () => {
  const [subTab, setSubTab] = useState<'research' | 'inspirations' | 'engines' | 'orchestrator' | 'audit'>('research');
  const [loading, setLoading] = useState(true);
  const [auditData, setAuditData] = useState<any>(null);
  const [engines, setEngines] = useState<any[]>([]);
  const [references, setReferences] = useState<any[]>([]);
  const [inspirations, setInspirations] = useState<any[]>([]);
  const [briefs, setBriefs] = useState<any[]>([]);
  const [benchmarks, setBenchmarks] = useState<any[]>([]);
  const [repos, setRepos] = useState<any[]>([]);
  const [prefillBrief, setPrefillBrief] = useState<any>(null);

  const loadAll = async () => {
    try {
      const [auditRes, engRes, refRes, inspRes, briefRes, benchRes, repoRes] = await Promise.all([
        hubClient.getVideoAuditContracts(),
        hubClient.getVideoEngines(),
        hubClient.getResearchReferences(),
        hubClient.getVideoInspirations(),
        hubClient.getProductionBriefs(),
        hubClient.getEngineBenchmarks(),
        hubClient.getRepositories(),
      ]);
      setAuditData(auditRes);
      setEngines(engRes.engines || []);
      setReferences(refRes.references || []);
      setInspirations(inspRes.inspirations || []);
      setBriefs(briefRes.briefs || []);
      setBenchmarks(benchRes.benchmarks || []);
      setRepos(repoRes.repositories || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu Video & Research Expansion:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const videoSourceRepos = repos.filter((r) =>
    [
      'repo_reelmimic',
      'repo_openfilm',
      'repo_givemotion',
      'repo_claude_video',
      'repo_cinematic_skill',
      'repo_awesome_opus55',
      'pack_skillstore_youtube_research',
      'pack_skillstore_ai_content_toolkit',
      'pack_skillstore_ai_media_production',
    ].includes(r.id)
  );

  const tabs = [
    { id: 'research', label: '1. Research Intelligence', icon: Search, count: references.length },
    { id: 'inspirations', label: '2. Video Inspiration Library', icon: Film, count: inspirations.length },
    { id: 'orchestrator', label: '3. Production & Benchmark Lab', icon: Play, count: briefs.length },
    { id: 'engines', label: '4. Engine Registry & Ổ D:\\', icon: Cpu, count: engines.length },
    { id: 'audit', label: '5. Kiến trúc, Gap Audit & Contracts', icon: FileCode2 },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="text-[11px] font-mono text-indigo-400">
            NEXUS VIDEO & RESEARCH EXPANSION · LAM HOUSE SPA & FACELESS HUB
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Trung tâm Nghiên cứu, Sản xuất & Kiểm thử Video Dùng chung
          </h1>
          <p className="text-xs text-slate-400 max-w-3xl">
            Tách biệt rõ Skill, Engine và API Connector trả phí. Chạy thử thật FFmpeg CLI trên ổ workspace, không bịa kết quả thực thi, bảo vệ ổ C:\ trên Windows.
          </p>
        </div>

        {auditData?.hostProbe && (
          <div className="bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs font-mono space-y-0.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className={auditData.hostProbe.ffmpeg?.available ? 'text-emerald-400' : 'text-rose-400'}>
                FFmpeg: {auditData.hostProbe.ffmpeg?.available ? 'AVAILABLE' : 'MISSING'}
              </span>
              <span className="text-slate-600">·</span>
              <span className={auditData.hostProbe.skiaPython?.available ? 'text-emerald-400' : 'text-amber-400'}>
                skia-python: {auditData.hostProbe.skiaPython?.available ? 'AVAILABLE' : 'NOT_INSTALLED'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Windows Policy: {auditData.storagePolicy?.outputDir || 'D:\\NexusHub\\output'}
            </div>
          </div>
        )}
      </div>

      {/* Sub-navigation Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-indigo-600 border-indigo-500 text-white font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {'count' in t && (
                <span className={`font-mono tabular-nums text-[11px] ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                  ({t.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-xs text-slate-400">
          Đang tải hệ sinh thái Video & Research...
        </div>
      ) : (
        <>
          {subTab === 'research' && (
            <VideoResearchTab
              references={references}
              onReferenceCreated={loadAll}
              onPromoteToBrief={(refItem) => {
                setPrefillBrief({
                  projectId: refItem.projectId,
                  referenceId: refItem.id,
                  title: `Draft từ Reference: ${refItem.title.slice(0, 40)}`,
                  goal: refItem.audienceInsights?.winningHookPattern || 'Chuyển đổi khách hàng theo nhịp hook đã phân tích.',
                  videoCategory: refItem.projectId === 'faceless_video' ? 'explainer_motion' : 'short_promo',
                });
                setSubTab('orchestrator');
              }}
            />
          )}

          {subTab === 'inspirations' && (
            <VideoInspirationTab
              inspirations={inspirations}
              engines={engines}
              onInspirationCreated={loadAll}
              onUseTemplateForBrief={(insp) => {
                setPrefillBrief({
                  projectId: insp.projectId,
                  referenceId: insp.referenceId || '',
                  title: `Brief từ mẫu: ${insp.title.slice(0, 40)}`,
                  goal: insp.prompt,
                  selectedEngineId: insp.engineId === 'engine_givemotion' ? 'engine_ffmpeg' : insp.engineId,
                  videoCategory: insp.projectId === 'faceless_video' ? 'explainer_motion' : 'short_promo',
                });
                setSubTab('orchestrator');
              }}
            />
          )}

          {subTab === 'orchestrator' && (
            <VideoOrchestratorTab
              briefs={briefs}
              engines={engines}
              references={references}
              benchmarks={benchmarks}
              prefillBrief={prefillBrief}
              onRefresh={loadAll}
            />
          )}

          {subTab === 'engines' && (
            <VideoEnginesTab
              engines={engines}
              hostProbe={auditData?.hostProbe}
              storagePolicy={auditData?.storagePolicy}
              onRefresh={loadAll}
            />
          )}

          {subTab === 'audit' && (
            <div className="space-y-5">
              {/* Gap Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Hạ tầng Nexus Hub Hiện có (Đã bảo toàn 100%)</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {(auditData?.auditSummary?.workingBeforeExpansion || []).map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-indigo-400" />
                    <span>Gap Đã Lấp Đầy Trong Bản Mở Rộng Này</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {(auditData?.auditSummary?.gapsClosedByExpansion || []).map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 6 GitHub Repos + 3 Skillstore Packs Audit Matrix */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Kiểm định 6 GitHub Repositories & 3 Skillstore Packs (Không cài đặt tự động)
                </h3>
                <div className="overflow-x-auto border border-slate-800 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3">Nguồn tham khảo</th>
                        <th className="py-2.5 px-3">License</th>
                        <th className="py-2.5 px-3">Trạng thái duyệt</th>
                        <th className="py-2.5 px-3">Đánh giá Dependencies, Bảo mật & Trùng lặp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {videoSourceRepos.map((repo) => (
                        <tr key={repo.id} className="hover:bg-slate-950/60">
                          <td className="py-2.5 px-3">
                            <a href={repo.url} target="_blank" rel="noreferrer" className="font-semibold text-indigo-400 hover:underline">
                              {repo.owner}/{repo.name}
                            </a>
                            <div className="text-[11px] font-mono text-slate-500">{repo.pinnedCommit}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-emerald-400">{repo.license}</td>
                          <td className="py-2.5 px-3 font-mono text-amber-300">{repo.status}</td>
                          <td className="py-2.5 px-3 text-slate-300">{repo.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* JSON Schema & API Contracts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-white">JSON Schema Contracts (App-Agnostic)</h3>
                  <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-72">
                    {JSON.stringify(auditData?.jsonSchemas || {}, null, 2)}
                  </pre>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-white">API Endpoints (/api/v1/video/*)</h3>
                  <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-72">
                    {(auditData?.apiEndpoints || []).join('\n')}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
