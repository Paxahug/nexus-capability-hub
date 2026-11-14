import React, { useState, useEffect } from 'react';
import {
  Search, Filter, Grid, List, Table, Sparkles, Layers, CheckCircle2,
  AlertTriangle, HelpCircle, ExternalLink, Download, Play, Info, X,
  ShieldCheck, Cpu, DollarSign, Terminal, ChevronRight, ArrowUpDown
} from 'lucide-react';
import { hubClient } from '../api/client';
import { SmartImportModal } from './SmartImportModal';
import { ToolComparisonModal } from './ToolComparisonModal';

interface ToolLibraryViewProps {
  onOpenTestLab?: (toolId: string) => void;
  onNavigateToCapability?: (capId: string) => void;
}

export const ToolLibraryView: React.FC<ToolLibraryViewProps> = ({
  onOpenTestLab,
  onNavigateToCapability,
}) => {
  const [tools, setTools] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [activeProject, setActiveProject] = useState<string>('lam_house_spa');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCost, setSelectedCost] = useState('all');
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>([]);
  const [detailTool, setDetailTool] = useState<any | null>(null);

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [toolsRes, projRes] = await Promise.all([
        hubClient.getTools({
          projectId: activeProject,
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          adoptionStatus: selectedStatus !== 'all' ? selectedStatus : undefined,
          costClassification: selectedCost !== 'all' ? selectedCost : undefined,
          search: searchQuery.trim() || undefined,
        }),
        hubClient.getProjects(),
      ]);
      setTools(toolsRes.tools || []);
      setProjects(projRes.projects || []);
    } catch (err) {
      console.error('Error loading tools:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeProject, selectedCategory, selectedStatus, selectedCost]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const toggleSelectTool = (id: string) => {
    if (selectedToolIds.includes(id)) {
      setSelectedToolIds(selectedToolIds.filter((t) => t !== id));
    } else {
      if (selectedToolIds.length >= 5) {
        alert('Tối đa so sánh đối chiếu 5 công cụ cùng lúc.');
        return;
      }
      setSelectedToolIds([...selectedToolIds, id]);
    }
  };

  const handleCompare = async () => {
    if (selectedToolIds.length < 2) return;
    try {
      const res = await hubClient.compareTools(selectedToolIds, activeProject);
      setComparisonResult(res);
      setIsCompareModalOpen(true);
    } catch (err: any) {
      alert(err.message || 'Lỗi so sánh công cụ.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">Đang hoạt động</span>;
      case 'approved':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-950 text-blue-300 border border-blue-800">Đã phê duyệt</span>;
      case 'testing':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-800">Đang thử nghiệm</span>;
      case 'shortlisted':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">Được chọn lọc</span>;
      case 'analyzing':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-950 text-purple-300 border border-purple-800">Đang phân tích</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">Mới phát hiện</span>;
    }
  };

  const getCostBadge = (cost: string) => {
    switch (cost) {
      case 'free_oss':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/80">Miễn phí OSS</span>;
      case 'freemium':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-cyan-950/60 text-cyan-400 border border-cyan-800/80">Freemium</span>;
      case 'paid_api_required':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-950/60 text-indigo-400 border border-indigo-800/80">API trả phí</span>;
      case 'gpu_intensive':
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-purple-950/60 text-purple-400 border border-purple-800/80">GPU đám mây</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-400">{cost}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Project Context & Smart Actions */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Thư viện Công cụ AI & Mã nguồn</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
              {tools.length} công cụ
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            Tất cả công cụ được đánh giá điểm tương thích minh bạch với 5 dự án thực tế, cung cấp hướng dẫn cài đặt cho Windows/Docker và thông tin xác thực trung thực.
          </p>
        </div>

        {/* Project Selector & Actions */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <span className="text-slate-400">Dự án áp dụng:</span>
            <select
              value={activeProject}
              onChange={(e) => setActiveProject(e.target.value)}
              className="bg-transparent text-indigo-400 font-semibold focus:outline-none cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {selectedToolIds.length >= 2 && (
            <button
              onClick={handleCompare}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Đối chiếu ({selectedToolIds.length})</span>
            </button>
          )}

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Thu thập URL</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên công cụ, mô tả, từ khóa hoặc nhãn..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả danh mục</option>
            <option value="skills">Kỹ năng AI (Skills)</option>
            <option value="video_audio">Video & Âm thanh</option>
            <option value="testing_qa">Kiểm thử QA</option>
            <option value="cli_tools">Công cụ CLI</option>
            <option value="desktop_agent">Tác nhân Desktop</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="approved">Đã phê duyệt</option>
            <option value="testing">Đang thử nghiệm</option>
            <option value="shortlisted">Được chọn lọc</option>
            <option value="analyzing">Đang phân tích</option>
            <option value="discovered">Mới phát hiện</option>
          </select>

          {/* Cost Filter */}
          <select
            value={selectedCost}
            onChange={(e) => setSelectedCost(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả chi phí</option>
            <option value="free_oss">Miễn phí OSS</option>
            <option value="freemium">Freemium</option>
            <option value="paid_api_required">Cần API trả phí</option>
            <option value="gpu_intensive">Cần GPU cao cấp</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center border border-slate-800 rounded bg-slate-950 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Xem dạng Lưới"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Xem dạng Danh sách"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1 rounded ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Xem dạng Bảng"
            >
              <Table className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Grid / List / Table */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Đang tải danh sách công cụ...</div>
      ) : tools.length === 0 ? (
        <div className="py-20 text-center bg-slate-900/50 rounded-xl border border-slate-800 p-8 space-y-3">
          <HelpCircle className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-sm font-semibold text-white">Không tìm thấy công cụ nào</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Thử thay đổi bộ lọc tìm kiếm hoặc sử dụng tính năng "Thu thập URL" để nhập công cụ mới.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map((tool) => {
            const isSelected = selectedToolIds.includes(tool.id);
            return (
              <div
                key={tool.id}
                className={`flex flex-col bg-slate-900/90 rounded-xl border transition-all overflow-hidden hover:border-slate-700 shadow-sm ${
                  isSelected ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-800'
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="relative h-40 bg-slate-950 overflow-hidden group cursor-pointer" onClick={() => setDetailTool(tool)}>
                  <img
                    src={tool.thumbnailUrl}
                    alt={tool.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />

                  {/* Top Bar on Image */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur text-[10px] font-mono text-slate-300 border border-white/10 uppercase">
                      {tool.sourcePlatform}
                    </span>
                    {getStatusBadge(tool.adoptionStatus)}
                  </div>

                  {/* Fit Score Badge */}
                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 backdrop-blur border border-indigo-500/40 shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-bold text-white font-mono">{tool.overallFitScore}</span>
                    <span className="text-[10px] text-indigo-300">/100</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3
                        onClick={() => setDetailTool(tool)}
                        className="text-sm font-semibold text-white hover:text-indigo-400 cursor-pointer transition-colors"
                      >
                        {tool.name}
                      </h3>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectTool(tool.id)}
                        className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-1"
                        title="Chọn để so sánh"
                      />
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {tool.shortDescription}
                    </p>
                  </div>

                  {/* Tags & Environment Specs */}
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      {getCostBadge(tool.costClassification)}
                      <span className="text-slate-400 font-mono text-[10px]">{tool.license}</span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className={tool.windowsCompatible ? 'text-emerald-400' : 'text-slate-600'}>
                        {tool.windowsCompatible ? '✓ Windows' : '✗ Windows'}
                      </span>
                      <span className={tool.dockerSupported ? 'text-emerald-400' : 'text-slate-600'}>
                        {tool.dockerSupported ? '✓ Docker' : '✗ Docker'}
                      </span>
                      {tool.gpuRequired && (
                        <span className="text-amber-400 font-medium">GPU A100</span>
                      )}
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-800/60">
                    <button
                      onClick={() => setDetailTool(tool)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                    >
                      <span>Chi tiết</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {tool.sourceUrl && (
                        <a
                          href={tool.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                          title="Mở nguồn GitHub"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => onOpenTestLab && onOpenTestLab(tool.id)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium rounded transition-colors flex items-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Thử nghiệm</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === 'list' ? (
        /* LIST VIEW */
        <div className="space-y-3">
          {tools.map((tool) => {
            const isSelected = selectedToolIds.includes(tool.id);
            return (
              <div
                key={tool.id}
                className={`p-4 bg-slate-900 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                  isSelected ? 'border-indigo-500 bg-indigo-950/10' : 'border-slate-800'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectTool(tool.id)}
                    className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <img
                    src={tool.thumbnailUrl}
                    alt={tool.name}
                    className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0 cursor-pointer"
                    onClick={() => setDetailTool(tool)}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4
                        onClick={() => setDetailTool(tool)}
                        className="text-sm font-semibold text-white hover:text-indigo-400 cursor-pointer transition-colors truncate"
                      >
                        {tool.name}
                      </h4>
                      {getStatusBadge(tool.adoptionStatus)}
                      {getCostBadge(tool.costClassification)}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{tool.shortDescription}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                      <span>Nền tảng: <strong className="text-slate-400">{tool.sourcePlatform}</strong></span>
                      <span>Bản quyền: <strong className="text-slate-400 font-mono">{tool.license}</strong></span>
                      <span>Windows: <strong className={tool.windowsCompatible ? 'text-emerald-400' : 'text-slate-500'}>{tool.windowsCompatible ? 'Có' : 'Không'}</strong></span>
                      <span>Docker: <strong className={tool.dockerSupported ? 'text-emerald-400' : 'text-slate-500'}>{tool.dockerSupported ? 'Có' : 'Không'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="text-right">
                    <span className="text-sm font-bold text-indigo-400 font-mono">{tool.overallFitScore}</span>
                    <span className="text-[10px] text-slate-500"> /100</span>
                    <div className="text-[10px] text-slate-400">Điểm phù hợp</div>
                  </div>
                  <button
                    onClick={() => setDetailTool(tool)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded"
                  >
                    Xem chi tiết
                  </button>
                  <button
                    onClick={() => onOpenTestLab && onOpenTestLab(tool.id)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded flex items-center gap-1"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Test</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-medium border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3 w-8"></th>
                <th className="p-3">Công cụ</th>
                <th className="p-3">Danh mục</th>
                <th className="p-3">Điểm phù hợp</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Chi phí</th>
                <th className="p-3">Windows / Docker</th>
                <th className="p-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {tools.map((tool) => (
                <tr key={tool.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedToolIds.includes(tool.id)}
                      onChange={() => toggleSelectTool(tool.id)}
                      className="rounded border-slate-700 text-indigo-600"
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <img src={tool.thumbnailUrl} alt="" className="w-7 h-7 rounded object-cover" />
                      <div>
                        <span
                          onClick={() => setDetailTool(tool)}
                          className="font-semibold text-white hover:text-indigo-400 cursor-pointer"
                        >
                          {tool.name}
                        </span>
                        <div className="text-[10px] text-slate-500 truncate max-w-xs">{tool.shortDescription}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-slate-400">{tool.category}</td>
                  <td className="p-3">
                    <span className="font-bold text-indigo-400 font-mono">{tool.overallFitScore}</span>
                    <span className="text-[10px] text-slate-500">/100</span>
                  </td>
                  <td className="p-3">{getStatusBadge(tool.adoptionStatus)}</td>
                  <td className="p-3">{getCostBadge(tool.costClassification)}</td>
                  <td className="p-3 text-slate-400 font-mono text-[11px]">
                    {tool.windowsCompatible ? 'Win ✓' : 'Win ✗'} · {tool.dockerSupported ? 'Doc ✓' : 'Doc ✗'}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setDetailTool(tool)}
                      className="text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Detail Drawer */}
      {detailTool && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 h-full overflow-y-auto flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="relative h-48 bg-slate-950 shrink-0">
              <img
                src={detailTool.thumbnailUrl}
                alt={detailTool.name}
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/40" />
              <button
                onClick={() => setDetailTool(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900/80 text-slate-300 hover:text-white border border-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[10px] font-mono uppercase border border-indigo-800">
                      {detailTool.category}
                    </span>
                    {getStatusBadge(detailTool.adoptionStatus)}
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{detailTool.name}</h2>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-indigo-500/50 text-right">
                  <div className="text-base font-bold text-indigo-400 font-mono">{detailTool.overallFitScore}/100</div>
                  <div className="text-[10px] text-slate-400">Điểm phù hợp</div>
                </div>
              </div>
            </div>

            {/* Drawer Content */}
            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Short & Full Description */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Mô tả Tổng quan</h4>
                <p className="text-slate-200 leading-relaxed">{detailTool.fullDescription || detailTool.shortDescription}</p>
              </div>

              {/* Personal Fit Score Breakdown */}
              {detailTool.fitScoreBreakdown && (
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Chi tiết Điểm số Minh bạch</span>
                    </h4>
                    <span className="text-[11px] text-slate-400 font-mono">Độ tin cậy: {(detailTool.fitScoreBreakdown.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">{detailTool.fitScoreBreakdown.rationale}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/80">
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Phù hợp dự án</div>
                      <div className="text-sm font-bold text-white font-mono">{detailTool.fitScoreBreakdown.projectRelevance}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Hiệu quả thực tế</div>
                      <div className="text-sm font-bold text-white font-mono">{detailTool.fitScoreBreakdown.practicalEffectiveness}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Tối ưu chi phí</div>
                      <div className="text-sm font-bold text-white font-mono">{detailTool.fitScoreBreakdown.costEfficiency}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Dễ cài đặt</div>
                      <div className="text-sm font-bold text-white font-mono">{detailTool.fitScoreBreakdown.easeOfInstallation}</div>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Độ tin cậy</div>
                      <div className="text-sm font-bold text-white font-mono">{detailTool.fitScoreBreakdown.reliabilityAndMaintenance}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Verified Facts vs AI Inferences vs Unknowns */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Đánh giá Thực tế & Bằng chứng Xác thực</h4>
                
                {/* Verified Facts */}
                <div className="p-3.5 bg-emerald-950/20 border border-emerald-900/60 rounded-lg space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sự thật Đã xác thực (Verified Facts)</span>
                  </div>
                  <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                    {detailTool.verifiedFacts?.map((f: string, idx: number) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </div>

                {/* AI Inferences */}
                {detailTool.aiInferences?.length > 0 && (
                  <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/60 rounded-lg space-y-1.5">
                    <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs">
                      <Info className="w-4 h-4" />
                      <span>Suy luận AI (AI Inferences)</span>
                    </div>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                      {detailTool.aiInferences.map((inf: string, idx: number) => (
                        <li key={idx}>{inf}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Unknowns / Risks */}
                {detailTool.unknownFields?.length > 0 && (
                  <div className="p-3.5 bg-amber-950/20 border border-amber-900/60 rounded-lg space-y-1.5">
                    <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Điểm chưa xác thực hoặc Rủi ro (Unknowns & Risks)</span>
                    </div>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 pl-1">
                      {detailTool.unknownFields.map((u: string, idx: number) => (
                        <li key={idx}>{u}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Step-by-Step Installation Guide */}
              {detailTool.installationGuide && (
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Hướng dẫn Cài đặt Từng bước</span>
                  </h4>

                  <div className="space-y-2 text-[11px] text-slate-300">
                    <div>
                      <strong className="text-slate-400">Yêu cầu phần cứng:</strong> {detailTool.installationGuide.hardwareRequirements}
                    </div>
                    <div>
                      <strong className="text-slate-400">Chi phí dự kiến:</strong> {detailTool.installationGuide.expectedCost}
                    </div>
                  </div>

                  {/* Windows Steps */}
                  {detailTool.installationGuide.windowsSteps?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <div className="text-slate-400 font-semibold mb-1">Cài đặt trên Windows PC:</div>
                      <div className="bg-slate-900 p-2.5 rounded font-mono text-[11px] text-slate-200 space-y-1 overflow-x-auto">
                        {detailTool.installationGuide.windowsSteps.map((step: string, i: number) => (
                          <div key={i}>$ {step}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Docker Steps */}
                  {detailTool.installationGuide.dockerSteps?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <div className="text-slate-400 font-semibold mb-1">Cài đặt qua Docker:</div>
                      <div className="bg-slate-900 p-2.5 rounded font-mono text-[11px] text-slate-200 space-y-1 overflow-x-auto">
                        {detailTool.installationGuide.dockerSteps.map((step: string, i: number) => (
                          <div key={i}>$ {step}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
              {detailTool.sourceUrl && (
                <a
                  href={detailTool.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Mở kho nguồn</span>
                </a>
              )}

              <button
                onClick={() => {
                  setDetailTool(null);
                  onOpenTestLab && onOpenTestLab(detailTool.id);
                }}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Chạy Thử nghiệm (Test Lab)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Import Modal */}
      <SmartImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={() => {
          loadData();
        }}
      />

      {/* Tool Comparison Modal */}
      <ToolComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        comparisonData={comparisonResult}
        onSelectWinner={(winnerId) => {
          setIsCompareModalOpen(false);
          const t = tools.find((x) => x.id === winnerId);
          if (t) setDetailTool(t);
        }}
      />
    </div>
  );
};
