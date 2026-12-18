import React from 'react';
import { FolderTree, X } from 'lucide-react';

export default function PreviewModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF7F2] border-4 border-[#4A151B] rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#4A151B] text-[#FBF7F2] px-6 py-4 flex items-center justify-between border-b-2 border-[#D9232E]">
          <div className="flex items-center gap-2 text-sm font-bold">
            <FolderTree className="w-4 h-4 text-[#D4B483]" />
            <span>React Folder Structure</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-[#D9232E] text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-4 text-[#4A151B]">
          <h3 className="text-lg font-extrabold font-serif">
            Modular React Component & Folder Architecture
          </h3>
          <p className="text-sm text-[#4A151B]/80">
            This application is organized into clean, decoupled modules for state management,
            procedural Web Audio API sound effects, canvas artwork generation, and UI
            components:
          </p>
          <pre className="bg-[#2B0D10] text-[#FBF7F2] p-4 rounded-2xl text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed border-2 border-[#D4B483]">
{`src/
├── App.jsx                         # Main game loop, board state, timer & placement logic
├── utils/
│   ├── soundEffects.js             # Web Audio API click, harmonic snap, shuffle & win chimes
│   ├── jigsawGeometry.js           # Interlocking Bezier tab/socket SVG path generator
│   └── coffeeImageGenerator.js     # 1600x900 HTML5 Canvas renderer of Cothas Coffee scene
└── components/
    ├── OpeningWindow.jsx           # Treasure hunt final-step intro screen with 10s countdown timer
    ├── ReferencePopup.jsx          # Timed 4-second reference image popup every 1 minute
    ├── HeaderControls.jsx          # Brand header, 3x2 / 6x4 / 8x6 selector, shuffle & hint
    ├── StatsBar.jsx                # Live stopwatch timer, move counter & locked progress bar
    ├── PuzzleBoard.jsx             # Empty jigsaw box + outside pieces tray with pointer drag-drop
    ├── PuzzlePiece.jsx             # SVG-clipped interlocking jigsaw piece (no box border)
    ├── PreviewModal.jsx            # Project folder & component explorer
    └── VictoryCelebration.jsx      # Animated confetti & final score summary modal`}
          </pre>
        </div>
      </div>
    </div>
  );
}
