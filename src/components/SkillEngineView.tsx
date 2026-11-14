import React, { useState, useEffect } from 'react';
import { SkillDefinition } from '../types';
import { hubClient } from '../api/client';
import { BookOpen, Sparkles, Cpu, Play, CheckCircle2, DollarSign, FileText, RefreshCw } from 'lucide-react';

export const SkillEngineView: React.FC = () => {
  const [skills, setSkills] = useState<SkillDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillDefinition | null>(null);
  const [testInput, setTestInput] = useState<Record<string, any>>({});
  const [executing, setExecuting] = useState(false);
  const [testOutput, setTestOutput] = useState<any | null>(null);

  const loadSkills = async () => {
    try {
      setLoading(true);
      const res = await hubClient.getSkills();
      setSkills(res.skills || []);
      if (!selectedSkill && res.skills?.length > 0) {
        setSelectedSkill(res.skills[0]);
        setTestInput(res.skills[0].sampleInput || {});
      }
    } catch (err) {
      console.error('Lỗi tải danh mục kỹ năng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const handleSelectSkill = (skill: SkillDefinition) => {
    setSelectedSkill(skill);
    setTestInput(skill.sampleInput || {});
    setTestOutput(null);
  };

  const handleExecuteSkill = async () => {
    if (!selectedSkill) return;
    try {
      setExecuting(true);
      const capId = selectedSkill.id === 'skill_marketingskills_copy' ? 'cap_marketing_copywriting' : 'cap_marketing_copywriting';
      const res = await hubClient.submitJob(capId, testInput);
      setTestOutput(res.output || res);
    } catch (err: any) {
      alert(`Thực thi kỹ năng thất bại: ${err.message}`);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Thư viện Kỹ năng & Chỉ mục SKILL.md</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Các khối chỉ dẫn SKILL.md độc lập, hỗ trợ tiêm tham số động và theo dõi hiệu suất tiêu thụ token.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Skills Catalog */}
        <div className="lg:col-span-5 space-y-3">
          {skills.map((skill) => {
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <div
                key={skill.id}
                onClick={() => handleSelectSkill(skill)}
                className={`p-4 rounded border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-800/95 border-indigo-500 shadow-md ring-1 ring-indigo-500/20'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-indigo-400">{skill.path}</span>
                    <h3 className="text-sm font-semibold text-white mt-0.5">{skill.name}</h3>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    {skill.effectivenessScore}% hiệu quả
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed font-sans">
                  {skill.description}
                </p>

                <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                  <span>Tác giả: {skill.author}</span>
                  <span className="text-slate-600">·</span>
                  <span>{skill.totalExecutions} lượt chạy</span>
                  <span className="text-slate-600">·</span>
                  <span>Token: {skill.totalTokensConsumed.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Skill Inspector & Interactive Runner */}
        <div className="lg:col-span-7">
          {selectedSkill ? (
            <div className="p-5 rounded border border-slate-800 bg-slate-900 space-y-5">
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono text-indigo-400">{selectedSkill.path}</span>
                  <h2 className="text-base font-bold text-white mt-0.5">{selectedSkill.name}</h2>
                  <p className="text-xs text-slate-300 mt-1 font-sans">{selectedSkill.description}</p>
                </div>
                <div className="text-right text-xs font-mono">
                  <span className="text-slate-500 block">Ước tính / Lượt</span>
                  <span className="text-white font-bold tabular-nums">${selectedSkill.estimatedCostPerRun.toFixed(5)} USD</span>
                </div>
              </div>

              {/* System Instruction / Prompt Manifest */}
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-300 uppercase tracking-wider block text-[11px]">
                  Cấu hình Chỉ dẫn Hệ thống (System Instruction trong SKILL.md)
                </span>
                <pre className="p-3 rounded bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-40 leading-relaxed whitespace-pre-wrap">
                  {selectedSkill.systemInstruction}
                </pre>
              </div>

              {/* Dynamic Parameter Execution */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                    Thực thi Thử nghiệm Kỹ năng
                  </span>
                  <button
                    onClick={() => setTestInput(selectedSkill.sampleInput || {})}
                    className="text-indigo-400 hover:text-indigo-300 text-xs font-mono"
                  >
                    Tải lại tham số mẫu
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.keys(selectedSkill.inputSchema.properties || {}).map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="font-mono text-slate-400 block text-[11px] capitalize">
                        {field.replace(/_/g, ' ')}
                      </label>
                      <input
                        type="text"
                        value={testInput[field] || ''}
                        onChange={(e) => setTestInput({ ...testInput, [field]: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end pt-2">
                  <button
                    onClick={handleExecuteSkill}
                    disabled={executing}
                    className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 rounded transition-colors shadow-sm"
                  >
                    {executing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang thực thi mô hình...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Chạy Thử Kỹ năng</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Execution Output */}
                {testOutput && (
                  <div className="p-3.5 rounded bg-slate-950 border border-slate-800 text-xs space-y-2 font-mono">
                    <div className="flex items-center justify-between text-emerald-400 font-semibold">
                      <span>Dữ liệu Phản hồi Thời gian thực:</span>
                      <span className="text-slate-400 text-[10px]">Model: gemini-3.8-flash</span>
                    </div>
                    <pre className="p-2 rounded bg-slate-900 text-slate-200 text-[11px] overflow-x-auto max-h-48 leading-relaxed">
                      {JSON.stringify(testOutput, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-800 rounded text-slate-500 text-sm">
              Chọn một kỹ năng để kiểm tra cấu trúc prompt và chạy thử với Gemini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
