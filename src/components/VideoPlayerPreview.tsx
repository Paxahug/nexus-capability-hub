import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Download, FileText, CheckCircle2 } from 'lucide-react';

interface Scene {
  id: number;
  duration: number;
  visual_prompt: string;
  transition: string;
}

interface VideoPlayerPreviewProps {
  subject: string;
  scenes?: Scene[];
  aspectRatio?: '9:16' | '16:9' | '1:1';
  durationSeconds?: number;
  subtitles?: string;
  videoUrl?: string;
}

export const VideoPlayerPreview: React.FC<VideoPlayerPreviewProps> = ({
  subject,
  scenes = [
    { id: 1, duration: 3.5, visual_prompt: 'Trung tâm điều hành công nghệ cao với các node mạng phát sáng', transition: 'crossfade' },
    { id: 2, duration: 4.3, visual_prompt: 'Dòng dữ liệu tự động luân chuyển qua đường ống siêu tốc', transition: 'zoom_in' },
    { id: 3, duration: 4.35, visual_prompt: 'Bảng điều khiển máy chủ độ tin cậy cao hiển thị 99.99%', transition: 'pan_right' },
    { id: 4, duration: 5.25, visual_prompt: 'Đội ngũ kỹ sư triển khai năng lực AI tức thì', transition: 'fade_to_black' },
  ],
  aspectRatio = '9:16',
  durationSeconds = 17.4,
  subtitles,
  videoUrl,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const requestRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Subtitle cue lines
  const subtitleCues = [
    { start: 0, end: 3.5, text: `Khám phá cách ${subject} cách mạng hóa quy trình sản xuất nội dung.` },
    { start: 3.5, end: 7.8, text: 'Tự động hóa mọi bước từ ý tưởng thô đến video hoàn chỉnh.' },
    { start: 7.8, end: 12.2, text: 'Adapter đã kiểm định loại bỏ nút thắt cổ chai, giảm độ trễ 50%.' },
    { start: 12.2, end: 17.4, text: 'Xây dựng trên chuẩn mở không phụ thuộc nhà cung cấp (No Vendor Lock-in).' },
  ];

  const currentCue = subtitleCues.find((c) => currentTime >= c.start && currentTime <= c.end)?.text || '';

  // Determine active scene based on time
  let accumulated = 0;
  let activeSceneIdx = 0;
  for (let i = 0; i < scenes.length; i++) {
    accumulated += scenes[i].duration;
    if (currentTime <= accumulated) {
      activeSceneIdx = i;
      break;
    }
  }
  const currentScene = scenes[activeSceneIdx] || scenes[0];

  const animate = (timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp - currentTime * 1000;
    const progress = (timestamp - startTimeRef.current) / 1000;

    if (progress >= durationSeconds) {
      setCurrentTime(durationSeconds);
      setIsPlaying(false);
      startTimeRef.current = null;
    } else {
      setCurrentTime(progress);
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      startTimeRef.current = null;
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (currentTime >= durationSeconds) {
      setCurrentTime(0);
      startTimeRef.current = null;
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    startTimeRef.current = null;
  };

  // Color themes for simulated footage scenes
  const sceneGradients = [
    'from-indigo-900 via-slate-900 to-purple-950',
    'from-cyan-950 via-slate-900 to-blue-900',
    'from-emerald-950 via-slate-900 to-teal-900',
    'from-purple-950 via-slate-900 to-indigo-900',
  ];

  return (
    <div className="rounded border border-slate-800 bg-slate-950 p-4 space-y-4 text-xs font-sans">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">Xem trước Kết quả Video Render</span>
          <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> FFmpeg MP4 / Whisper SRT
          </span>
        </div>
        <span className="text-slate-400 font-mono text-[11px]">
          Tỉ lệ: {aspectRatio} · Độ phân giải: {aspectRatio === '9:16' ? '1080x1920' : '1920x1080'}
        </span>
      </div>

      {/* Screen Container */}
      <div className="flex justify-center bg-slate-900/80 p-3 rounded border border-slate-800/80">
        <div
          className={`relative overflow-hidden rounded bg-gradient-to-br ${
            sceneGradients[activeSceneIdx % sceneGradients.length]
          } border border-slate-700/60 shadow-2xl transition-all duration-700 flex flex-col justify-between p-4 ${
            aspectRatio === '9:16' ? 'w-56 h-80 sm:w-64 sm:h-96' : 'w-full max-w-md h-56'
          }`}
        >
          {/* Top HUD overlay */}
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 bg-black/40 px-2 py-1 rounded backdrop-blur">
            <span>SCENE {activeSceneIdx + 1}/{scenes.length}</span>
            <span>{currentTime.toFixed(1)}s / {durationSeconds.toFixed(1)}s</span>
          </div>

          {/* Central Visual Description */}
          <div className="text-center px-2 py-3 bg-black/30 rounded backdrop-blur border border-white/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-indigo-300 block tracking-wider">
              Khung hình tổng hợp ({currentScene.transition})
            </span>
            <p className="text-white text-xs font-medium leading-relaxed drop-shadow">
              {currentScene.visual_prompt}
            </p>
          </div>

          {/* Bottom Timed Subtitle Overlay (Karaoke / Whisper synced) */}
          <div className="min-h-12 flex items-center justify-center text-center p-2 rounded bg-black/60 backdrop-blur border border-amber-400/20">
            <span className="text-yellow-300 font-bold text-xs drop-shadow leading-snug">
              {currentCue || '...'}
            </span>
          </div>
        </div>
      </div>

      {/* Media Controls Strip */}
      <div className="space-y-2">
        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-indigo-500 h-full transition-all duration-100"
            style={{ width: `${(currentTime / durationSeconds) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <button
              onClick={handleTogglePlay}
              className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              title={isPlaying ? 'Tạm dừng' : 'Phát'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Phát lại từ đầu"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs text-slate-400 ml-1 tabular-nums">
              {currentTime.toFixed(1)}s / {durationSeconds.toFixed(1)}s
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title={isMuted ? 'Bật âm' : 'Tắt âm'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            {videoUrl && (
              <a
                href={videoUrl}
                download
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-mono text-slate-300 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải MP4</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
