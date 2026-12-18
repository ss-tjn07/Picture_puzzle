import React from 'react';
import {
  Shuffle,
  Eye,
  Volume2,
  VolumeX
} from 'lucide-react';

export default function HeaderControls({
  difficulty,
  difficulties,
  onSelectDifficulty,
  onShuffle,
  onToggleHint,
  showHint,
  isMuted,
  onToggleMute
}) {

  return (
    <header className="w-full bg-[#4A151B] text-[#FBF7F2] shadow-xl border-b-4 border-[#D9232E] px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#D9232E] flex items-center justify-center shadow-inner border-2 border-[#FBF7F2]/30 shrink-0">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-current">
              <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight font-serif">
                Cothas Coffee
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-[#D9232E] text-white px-2 py-0.5 rounded-full">
                ESTD. 1949
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#D4B483] italic">
              Complete the Puzzle — Piece by Piece...
            </p>
          </div>
        </div>

        {/* Difficulty & Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {/* Grid Difficulty Selector */}
          <div className="flex items-center bg-[#320C10] p-1 rounded-xl border border-[#D4B483]/30">
            <span className="text-xs font-semibold text-[#D4B483] px-2 hidden sm:inline">
              Grid:
            </span>
            {Object.entries(difficulties).map(([key, cfg]) => {
              const active = difficulty === key;
              return (
                <button
                  key={key}
                  onClick={() => onSelectDifficulty(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D9232E] text-white shadow-md scale-105'
                      : 'text-[#FBF7F2]/80 hover:text-white hover:bg-white/10'
                  }`}
                  title={`${cfg.label} (${cfg.cols * cfg.rows} pieces)`}
                >
                  {cfg.cols}×{cfg.rows}
                </button>
              );
            })}
          </div>

          {/* Shuffle Button */}
          <button
            onClick={onShuffle}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D4B483] text-[#4A151B] font-bold text-xs sm:text-sm hover:bg-[#e2c699] active:scale-95 transition-all shadow-md cursor-pointer"
            title="Shuffle Puzzle Pieces"
          >
            <Shuffle className="w-4 h-4" />
            <span>Shuffle</span>
          </button>

          {/* Ghost Hint Overlay Toggle */}
          <button
            onClick={onToggleHint}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer border ${
              showHint
                ? 'bg-[#D9232E] text-white border-white/40'
                : 'bg-[#5E1C24] text-[#FBF7F2] border-[#D4B483]/30 hover:bg-[#70222B]'
            }`}
            title="Toggle faint background guide"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">{showHint ? 'Hint On' : 'Hint'}</span>
          </button>

          {/* Mute/Unmute Sound FX */}
          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-[#320C10] text-[#D4B483] hover:text-white border border-[#D4B483]/30 transition-all cursor-pointer"
            title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
