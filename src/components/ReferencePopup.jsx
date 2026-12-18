import React from 'react';
import { Image as ImageIcon, Clock } from 'lucide-react';

export default function ReferencePopup({ isOpen, imageUrl, secondsLeft, totalSeconds = 4 }) {
  if (!isOpen) return null;

  const progressPct = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#4A151B] border-4 border-[#D4B483] rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl text-[#FBF7F2]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#D4B483]">
            <ImageIcon className="w-4 h-4 text-[#D9232E]" />
            <span>Reference Peek</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#320C10] border border-[#D4B483]/40 text-xs font-bold tabular-nums text-white">
            <Clock className="w-3.5 h-3.5 text-[#D9232E]" />
            <span>{secondsLeft}s</span>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden border-2 border-[#D4B483]/70 shadow-lg">
          <img
            src={imageUrl}
            alt="Puzzle Reference"
            className="w-full h-auto block"
          />
        </div>

        <div className="w-full h-2 bg-[#26090C] rounded-full overflow-hidden mt-3 border border-[#D4B483]/30">
          <div
            className="h-full bg-gradient-to-r from-[#D4B483] to-[#D9232E] transition-all duration-1000 ease-linear rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
