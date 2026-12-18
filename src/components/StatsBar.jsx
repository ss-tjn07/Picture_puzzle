import React from 'react';
import { Clock, MousePointerClick, Layers } from 'lucide-react';

export default function StatsBar({
  seconds,
  moves,
  correctCount,
  totalPieces,
  difficultyLabel
}) {
  const formatTime = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progressPct = totalPieces > 0 ? Math.round((correctCount / totalPieces) * 100) : 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pt-4">
      <div className="bg-white/90 backdrop-blur-sm border-2 border-[#D4B483] rounded-2xl p-3 sm:px-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Metrics Group */}
        <div className="flex items-center gap-5 sm:gap-8">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#4A151B]/10 flex items-center justify-center text-[#4A151B]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#4A151B]/60">
                Time
              </p>
              <p className="text-base sm:text-lg font-extrabold text-[#4A151B] tabular-nums">
                {formatTime(seconds)}
              </p>
            </div>
          </div>

          <div className="h-8 w-px bg-[#D4B483]/60" />

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#D9232E]/10 flex items-center justify-center text-[#D9232E]">
              <MousePointerClick className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#4A151B]/60">
                Moves
              </p>
              <p className="text-base sm:text-lg font-extrabold text-[#4A151B] tabular-nums">
                {moves}
              </p>
            </div>
          </div>

          <div className="h-8 w-px bg-[#D4B483]/60 hidden md:block" />

          <div className="hidden md:flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#D4B483]/30 flex items-center justify-center text-[#4A151B]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#4A151B]/60">
                Mode
              </p>
              <p className="text-sm font-extrabold text-[#4A151B]">{difficultyLabel}</p>
            </div>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="w-full sm:w-64 md:w-72">
          <div className="flex justify-between items-center text-xs font-bold text-[#4A151B] mb-1">
            <span>
              Locked Pieces: {correctCount} / {totalPieces}
            </span>
            <span className="text-[#D9232E]">{progressPct}%</span>
          </div>
          <div className="w-full h-3 bg-[#EFE6D8] rounded-full overflow-hidden border border-[#D4B483]">
            <div
              className="h-full bg-gradient-to-r from-[#4A151B] via-[#D9232E] to-[#e65c4f] transition-all duration-300 ease-out rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
