import React, { useState, useEffect, useRef } from 'react';
import { Clock, Compass, Sparkles, LockKeyhole, Image as ImageIcon } from 'lucide-react';

const COUNTDOWN_SECONDS = 10;

export default function OpeningWindow({ totalPieces, imageUrl, onOpenBox }) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const onOpenBoxRef = useRef(onOpenBox);
  onOpenBoxRef.current = onOpenBox;

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => onOpenBoxRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const progressPct = ((COUNTDOWN_SECONDS - secondsLeft) / COUNTDOWN_SECONDS) * 100;

  return (
    <div className="min-h-screen bg-[#26090C] text-[#FBF7F2] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Decorative Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(212, 180, 131, 0.18), rgba(74, 21, 27, 0.55) 45%, rgba(38, 9, 12, 0.95) 85%)'
        }}
      />

      <div className="relative z-10 max-w-lg w-full bg-[#4A151B] border-4 border-[#D4B483] rounded-3xl p-5 sm:p-8 text-center shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
        {/* Treasure Hunt Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#320C10] border border-[#D4B483]/50 text-[#D4B483] text-xs font-extrabold uppercase tracking-widest mb-4">
          <Compass className="w-4 h-4 text-[#D9232E]" />
          <span>Treasure Hunt</span>
        </div>

        {/* Locked Box Visual */}
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#D4B483] to-[#9E763B] p-1 shadow-xl">
          <div className="w-full h-full rounded-xl bg-[#2E0B0F] flex items-center justify-center relative">
            <LockKeyhole className="w-9 h-9 text-[#D4B483]" />
            <Sparkles className="w-4 h-4 text-[#D9232E] absolute top-2 right-2 animate-pulse" />
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight text-[#FBF7F2]">
          This Is Your Final Step
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#D4B483] leading-relaxed">
          You&apos;ve made it to the end of the treasure hunt! Get ready to assemble all{' '}
          <strong className="text-white">{totalPieces} jigsaw pieces</strong> from outside into
          their matching spots to reveal the prize.
        </p>

        {/* 10-Second Auto-Start Countdown Timer */}
        <div className="mt-5 bg-[#320C10] border-2 border-[#D4B483]/50 rounded-2xl p-4">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4B483] mb-1.5">
            <Clock className="w-4 h-4 text-[#D9232E]" />
            <span>Opening Puzzle In</span>
          </div>
          <div className="text-4xl font-black tabular-nums text-white leading-none">
            {secondsLeft}
            <span className="text-lg font-bold text-[#D4B483] ml-1">s</span>
          </div>
          <div className="w-full h-2 bg-[#26090C] rounded-full overflow-hidden mt-3 border border-[#D4B483]/30">
            <div
              className="h-full bg-gradient-to-r from-[#D4B483] to-[#D9232E] transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Reference Image */}
        <div className="mt-5 bg-[#320C10] border-2 border-[#D4B483]/50 rounded-2xl p-3 text-left">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#D4B483]">
              <ImageIcon className="w-3.5 h-3.5 text-[#D9232E]" />
              <span>Presented By</span>
            </div>

          </div>
          <div className="rounded-xl overflow-hidden border border-[#D4B483]/60 max-w-[260px] mx-auto">
            <img
              src={imageUrl}
              alt="Puzzle Reference"
              className="w-full h-auto block"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
