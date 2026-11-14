import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, ArrowRight, Play, ExternalLink, RefreshCw, MessageSquare, CheckCircle2 } from 'lucide-react';
import { hubClient } from '../api/client';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  recommendedTools?: any[];
  reasoning?: string;
  nextSteps?: string[];
  timestamp: string;
}

interface AiToolAdvisorViewProps {
  onOpenToolDetail?: (toolId: string) => void;
  onOpenTestLab?: (toolId: string) => void;
}

export const AiToolAdvisorView: React.FC<AiToolAdvisorViewProps> = ({
  onOpenToolDetail,
  onOpenTestLab,
}) => {
  const [projectId, setProjectId] = useState('lam_house_spa');
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'assistant',
      text: 'Xin chào! Tôi là Cố vấn AI của Nexus Hub. Tôi sẽ giúp bạn lựa chọn và đối chiếu các công cụ AI phù hợp nhất với dự án của bạn (Lam House Spa, Faceless Video Factory, v.v.) dựa trên thư viện 12+ công cụ nội bộ đã được kiểm định.\n\nBạn có thể hỏi tôi bất kỳ câu hỏi nào về chi phí, tương thích Windows/Docker, hoặc yêu cầu giải pháp cho một mục tiêu cụ thể!',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const quickPrompts = [
    'Tìm công cụ làm video chi phí thấp nhất cho Faceless Video Factory?',
    'Công cụ nào tốt nhất để tự động hóa viết bài cho Lam House Spa?',
    'Tôi muốn chuyển đổi Ebook PDF thành chuỗi bài viết thì nên dùng công cụ nào?',
    'Công cụ nào chạy được trực tiếp trên Windows PC không cần card màn hình rời?',
    'Làm thế nào để kiểm thử tự động hợp đồng API của các AI Agent?',
  ];

  const handleSendMessage = async (queryText?: string) => {
    const q = (queryText || inputQuery).trim();
    if (!q || isLoading) return;

    const userMsg: Message = {
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await hubClient.consultAdvisor(q, projectId);
      const assistantMsg: Message = {
        sender: 'assistant',
        text: res.answerVi,
        recommendedTools: res.recommendedTools,
        reasoning: res.reasoning,
        nextSteps: res.nextSteps,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: `Rất tiếc, đã xảy ra lỗi trong quá trình tư vấn: ${err.message}`,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl text-white shadow-md">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Cố vấn AI Thông minh (Tool Advisor)</h2>
            <p className="text-xs text-slate-400">
              Tra cứu kho công cụ hiện có trước, phân tích tính khả thi và đề xuất giải pháp có thể thực thi ngay
            </p>
          </div>
        </div>

        {/* Project Context Selector */}
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <span className="text-slate-400">Dự án ngữ cảnh:</span>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="bg-transparent text-indigo-400 font-semibold focus:outline-none cursor-pointer"
          >
            <option value="lam_house_spa" className="bg-slate-900 text-white">Lam House Spa</option>
            <option value="faceless_video" className="bg-slate-900 text-white">Faceless Video Factory</option>
            <option value="content_studio" className="bg-slate-900 text-white">Content Studio Đa Kênh</option>
            <option value="ebook_to_content" className="bg-slate-900 text-white">Ebook to Content</option>
            <option value="agent_orchestration" className="bg-slate-900 text-white">Autonomous Agent System</option>
          </select>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 sm:p-6 min-h-[420px] flex flex-col justify-between space-y-4 shadow-sm">
        <div className="space-y-5 overflow-y-auto max-h-[520px] pr-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-indigo-400 border border-slate-700'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed space-y-3 ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-950 text-slate-200 border border-slate-800/80 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>

                {/* Recommended Tool Cards */}
                {m.recommendedTools && m.recommendedTools.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/60 space-y-2">
                    <div className="font-semibold text-[11px] text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Công cụ phù hợp nhất trong thư viện:</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {m.recommendedTools.map((t) => (
                        <div
                          key={t.id}
                          className="p-3 bg-slate-900 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="font-semibold text-white truncate text-xs">{t.name}</span>
                              <span className="text-[10px] font-bold text-amber-400 font-mono shrink-0">
                                {t.overallFitScore}/100
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2">{t.shortDescription}</p>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 font-mono capitalize">
                              {t.costClassification}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => onOpenTestLab && onOpenTestLab(t.id)}
                                className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-medium"
                              >
                                Thử nghiệm
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next Steps Guidance */}
                {m.nextSteps && m.nextSteps.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/60 space-y-1">
                    <div className="font-semibold text-[11px] text-slate-400">Các bước tiếp theo khuyến nghị:</div>
                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {m.nextSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className={`text-[10px] ${m.sender === 'user' ? 'text-indigo-200' : 'text-slate-500'}`}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-indigo-400 p-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Cố vấn đang phân tích thư viện và tính toán điểm tương thích...</span>
            </div>
          )}
        </div>

        {/* Input Box & Quick Prompts */}
        <div className="pt-3 border-t border-slate-800 space-y-3">
          {/* Quick Prompts Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[11px]">
            <span className="text-slate-500 shrink-0 font-medium">Gợi ý:</span>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-800 shrink-0 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Nhập câu hỏi hoặc bài toán cần tư vấn (ví dụ: 'Cách làm video tự động với chi phí dưới $50')..."
              className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <span>Gửi</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
