import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

export interface CodePayload {
  preset?: string;
  durationSec?: number;
  fps?: number;
  accentColor?: string;
  bgColor?: string;
  headline?: string;
  subheadline?: string;
  beats?: string[];
  cta?: string;
}

interface CanvasFramePreviewProps {
  payload: CodePayload | null;
  title: string;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const CanvasFramePreview: React.FC<CanvasFramePreviewProps> = ({ payload, title }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const duration = Math.max(4, payload?.durationSec || 10);
  const fps = payload?.fps || 30;
  const [playing, setPlaying] = useState(false);
  const [timeSec, setTimeSec] = useState(1.2);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const drawFrame = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const progress = Math.min(1, Math.max(0, t / duration));
    const accent = payload?.accentColor || '#6366F1';
    const bg = payload?.bgColor || '#0B1220';
    const headline = payload?.headline || title.toUpperCase();
    const subheadline = payload?.subheadline || 'Deterministic frame(t) Preview';
    const beats = payload?.beats || ['Cảnh 1: Hook 3 giây đầu', 'Cảnh 2: Giá trị cốt lõi'];
    const cta = payload?.cta || 'Sẵn sàng chuyển Production Brief';
    const preset = payload?.preset || 'custom_motion_card';

    // Background & subtle grid
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Outer frame border & accent top bar
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.9)';
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = accent;
    ctx.fillRect(12, 12, (w - 24) * progress, 4);

    // Header badge text
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 10px monospace';
    ctx.fillText(`FRAME(t=${t.toFixed(2)}s) · ${fps} FPS · ${preset.toUpperCase()}`, 24, 34);

    // Animated entrance slide for headline
    const enterAlpha = Math.min(1, t / 0.8);
    const enterY = (1 - enterAlpha) * 10;
    ctx.save();
    ctx.globalAlpha = enterAlpha;
    ctx.fillStyle = accent;
    ctx.font = '700 11px sans-serif';
    ctx.fillText(headline, 24, 56 + enterY);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 15px sans-serif';
    const subLines = wrapLines(ctx, subheadline, w - 48);
    subLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, 24, 76 + idx * 18 + enterY);
    });
    ctx.restore();

    if (preset === 'metric_comparison_chart') {
      // Animated horizontal bars comparing costs
      const items = [
        { label: beats[0] || 'FFmpeg Local ($0.00)', ratio: 0.14, color: '#10B981' },
        { label: beats[1] || 'GiveMotion Canvas ($0.00)', ratio: 0.22, color: '#38BDF8' },
        { label: beats[2] || 'Cloud Paid Video API ($1.20/p)', ratio: 0.92, color: '#F59E0B' },
      ];
      const anim = Math.min(1, Math.max(0.15, t / (duration * 0.45)));
      items.forEach((item, idx) => {
        const y = 116 + idx * 34;
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '500 11px sans-serif';
        ctx.fillText(item.label, 24, y);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(24, y + 6, w - 48, 10);
        ctx.fillStyle = item.color;
        ctx.fillRect(24, y + 6, (w - 48) * item.ratio * anim, 10);
      });
    } else {
      // Sequential beat timeline cards
      const perBeat = duration / Math.max(1, beats.length);
      beats.slice(0, 3).forEach((beat, idx) => {
        const active = t >= idx * perBeat;
        const isCurrent = t >= idx * perBeat && t < (idx + 1) * perBeat;
        const y = 114 + idx * 34;
        ctx.fillStyle = isCurrent ? 'rgba(99, 102, 241, 0.18)' : active ? 'rgba(15, 23, 42, 0.9)' : 'rgba(15, 23, 42, 0.4)';
        ctx.fillRect(24, y, w - 48, 26);
        ctx.strokeStyle = isCurrent ? accent : 'rgba(51, 65, 85, 0.7)';
        ctx.strokeRect(24, y, w - 48, 26);

        ctx.fillStyle = active ? '#F8FAFC' : '#64748B';
        ctx.font = isCurrent ? '600 11px sans-serif' : '500 11px sans-serif';
        ctx.fillText(beat.slice(0, 48), 32, y + 17);
      });
    }

    // Bottom CTA bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(24, h - 42, w - 48, 20);
    ctx.fillStyle = accent;
    ctx.font = '600 10px sans-serif';
    ctx.fillText(`CTA: ${cta.slice(0, 52)}`, 30, h - 28);
  };

  useEffect(() => {
    drawFrame(timeSec);
  }, [timeSec, payload, title]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastTickRef.current = performance.now();
    const loop = (now: number) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      setTimeSec((prev) => {
        const next = prev + dt;
        return next >= duration ? 0 : next;
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, duration]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        width={420}
        height={248}
        className="w-full h-44 object-contain bg-slate-950 block"
      />
      <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          title={playing ? 'Tạm dừng' : 'Phát preview frame(t)'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setTimeSec(0);
          }}
          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Đặt lại t=0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.05}
          value={timeSec}
          onChange={(e) => {
            setPlaying(false);
            setTimeSec(Number(e.target.value));
          }}
          className="flex-1 accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded"
        />
        <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
          {timeSec.toFixed(1)}s / {duration}s
        </span>
      </div>
    </div>
  );
};
