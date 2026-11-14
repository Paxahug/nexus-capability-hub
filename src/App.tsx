/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ToolLibraryView } from './components/ToolLibraryView';
import { AiToolAdvisorView } from './components/AiToolAdvisorView';
import { DemoTestLabView } from './components/DemoTestLabView';
import { CapabilityExplorer } from './components/CapabilityExplorer';
import { RepositoryLibrary } from './components/RepositoryLibrary';
import { SkillEngineView } from './components/SkillEngineView';
import { WorkflowBuilder } from './components/WorkflowBuilder';
import { MultiAppIntegration } from './components/MultiAppIntegration';
import { CostAndAuditView } from './components/CostAndAuditView';
import { SettingsView } from './components/SettingsView';
import { VideoStudioWorkspace } from './components/VideoStudioWorkspace';
import { hubClient } from './api/client';
import { JobExecution } from './types';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState<number>(0);
  const [targetCapId, setTargetCapId] = useState<string | null>(null);
  const [testLabToolId, setTestLabToolId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warn' } | null>(null);

  const checkPendingApprovals = async () => {
    try {
      const res = await hubClient.getJobs(50);
      const waiting = (res.jobs || []).filter((j: JobExecution) => j.status === 'pending_approval');
      setPendingApprovalsCount(waiting.length);
    } catch {
      // quiet fallback
    }
  };

  useEffect(() => {
    checkPendingApprovals();
    const interval = setInterval(checkPendingApprovals, 10000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message: string, type: 'success' | 'warn' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleOpenQuickRun = () => {
    setActiveTab('capabilities');
    setTargetCapId('cap_marketing_copywriting');
  };

  const handleNavigateTab = (tab: string, extra?: any) => {
    if (tab === 'test_lab' && extra?.toolId) {
      setTestLabToolId(extra.toolId);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-slate-950 text-slate-100 flex flex-col font-sans overflow-x-hidden">
      {/* Top Bar strictly complying with 3-zone contract */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingApprovalsCount={pendingApprovalsCount}
        onOpenQuickRun={handleOpenQuickRun}
      />

      {/* Main Viewport Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden">
        {activeTab === 'overview' && (
          <OverviewDashboard onNavigateTab={handleNavigateTab} />
        )}
        {activeTab === 'video_studio' && <VideoStudioWorkspace />}
        {activeTab === 'tools' && (
          <ToolLibraryView
            onOpenTestLab={(toolId) => {
              setTestLabToolId(toolId);
              setActiveTab('test_lab');
            }}
            onNavigateToCapability={(capId) => {
              setTargetCapId(capId);
              setActiveTab('capabilities');
            }}
          />
        )}
        {activeTab === 'advisor' && (
          <AiToolAdvisorView
            onOpenToolDetail={(toolId) => {
              setActiveTab('tools');
            }}
            onOpenTestLab={(toolId) => {
              setTestLabToolId(toolId);
              setActiveTab('test_lab');
            }}
          />
        )}
        {activeTab === 'test_lab' && (
          <DemoTestLabView initialToolId={testLabToolId} />
        )}
        {activeTab === 'capabilities' && (
          <CapabilityExplorer
            targetCapabilityId={targetCapId}
            onJobSubmitted={(job) => {
              showToast(`Tác vụ ${job.id} đã khởi chạy thành công (${job.status})`);
              checkPendingApprovals();
            }}
          />
        )}
        {activeTab === 'repositories' && <RepositoryLibrary />}
        {activeTab === 'skills' && <SkillEngineView />}
        {activeTab === 'workflows' && <WorkflowBuilder />}
        {activeTab === 'apps' && <MultiAppIntegration />}
        {activeTab === 'audit' && (
          <CostAndAuditView
            onApprovalDone={() => {
              showToast('Đã xác nhận phê duyệt bảo mật thành công.');
              checkPendingApprovals();
            }}
          />
        )}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Floating Status Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-3.5 rounded bg-slate-900 border border-slate-700 shadow-xl text-xs font-medium text-white animate-in fade-in slide-in-from-bottom-2">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quiet Technical Footer adhering to anti-slop rules */}
      <footer className="w-full border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Shared AI Capability Hub v1.0.0 · Nền tảng Năng lực AI Dùng chung</span>
          <span className="font-mono text-[11px] text-slate-400">
            Node.js / Express · Gemini 3.8 Flash · OCI Containers · Không Phụ thuộc Nhà cung cấp
          </span>
        </div>
      </footer>
    </div>
  );
}
