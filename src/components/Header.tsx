import React, { useState, useRef, useEffect } from 'react';
import { Play, ChevronDown, Sparkles, Layers, Bot, FlaskConical, Cpu, GitBranch, Terminal, Shield, Sliders, Film } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingApprovalsCount: number;
  onOpenQuickRun: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  pendingApprovalsCount,
  onOpenQuickRun,
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const primaryTabs = [
    { id: 'overview', label: 'Tổng quan', icon: Sparkles },
    { id: 'video_studio', label: 'Video Studio', icon: Film },
    { id: 'tools', label: 'Thư viện Công cụ', icon: Layers },
    { id: 'advisor', label: 'Cố vấn AI', icon: Bot },
    { id: 'test_lab', label: 'Thử nghiệm Lab', icon: FlaskConical },
    { id: 'capabilities', label: 'Năng lực', icon: Cpu },
  ];

  const moreTabs = [
    { id: 'workflows', label: 'Quy trình DAG', icon: Terminal },
    { id: 'repositories', label: 'Kho Mã nguồn (Git)', icon: GitBranch },
    { id: 'skills', label: 'Kỹ năng (Skills)', icon: Sparkles },
    { id: 'apps', label: 'Tích hợp & SDK', icon: Terminal },
    { id: 'audit', label: 'Chi phí & Bảo mật', icon: Shield, badge: pendingApprovalsCount },
    { id: 'settings', label: 'Cài đặt & Trọng số', icon: Sliders },
  ];

  const isMoreTabActive = moreTabs.some((t) => t.id === activeTab);
  const activeMoreTab = moreTabs.find((t) => t.id === activeTab);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <div
          onClick={() => setActiveTab('overview')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-mono text-xs font-bold shadow-sm group-hover:scale-105 transition-transform">
            AI
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
              Nexus Hub
            </span>
            <span className="hidden xl:inline text-[10px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
              v1.0
            </span>
          </div>
        </div>

        {/* Zone 2: Primary Responsive Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-medium overflow-x-auto no-scrollbar">
          {primaryTabs.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* More Dropdown for Secondary Tools */}
          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                isMoreTabActive
                  ? 'bg-indigo-950 text-indigo-300 border border-indigo-700 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <span>{isMoreTabActive && activeMoreTab ? activeMoreTab.label : 'Mở rộng'}</span>
              {pendingApprovalsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
              <ChevronDown className="w-3 h-3 ml-0.5 shrink-0" />
            </button>

            {isMoreOpen && (
              <div className="absolute right-0 mt-1.5 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1">
                {moreTabs.map((item) => {
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMoreOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Tenant Role Switcher & 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono">
            <span className="text-slate-500 text-[11px]">Quyền:</span>
            <select
              value={typeof window !== 'undefined' ? localStorage.getItem('nexus_hub_api_key') || 'ais_admin_key_sec_ops_master' : 'ais_admin_key_sec_ops_master'}
              onChange={(e) => {
                const key = e.target.value;
                if (typeof window !== 'undefined') {
                  localStorage.setItem('nexus_hub_api_key', key);
                  window.location.reload();
                }
              }}
              className="bg-transparent text-indigo-400 font-semibold focus:outline-none cursor-pointer text-xs"
            >
              <option value="ais_admin_key_sec_ops_master" className="bg-slate-900 text-white">Quản trị viên (Master)</option>
              <option value="ais_live_key_content_studio_99x" className="bg-slate-900 text-white">Tenant: ContentStudio</option>
              <option value="ais_live_key_growth_campaign_77y" className="bg-slate-900 text-white">Tenant: GrowthBot</option>
            </select>
          </div>

          <button
            onClick={onOpenQuickRun}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Play className="w-3 h-3 fill-current" />
            <span className="hidden xs:inline">Khởi chạy Năng lực</span>
            <span className="xs:hidden">Chạy</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation horizontal strip */}
      <div className="md:hidden flex items-center gap-1.5 px-3 py-1.5 border-t border-slate-800/80 overflow-x-auto no-scrollbar text-xs">
        {[...primaryTabs, ...moreTabs].map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-950/60'
              }`}
            >
              {item.label}
              {item.id === 'audit' && pendingApprovalsCount > 0 && (
                <span className="ml-1 text-amber-400 font-mono">({pendingApprovalsCount})</span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
