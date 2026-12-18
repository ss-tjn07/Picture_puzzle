import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle2, FolderTree, Trophy } from 'lucide-react';
import soundFX from './utils/soundEffects';
import santaPuzzleImg from './assets/santa-puzzle.jpg';
import HeaderControls from './components/HeaderControls';
import StatsBar from './components/StatsBar';
import PuzzleBoard from './components/PuzzleBoard';
import PreviewModal from './components/PreviewModal';
import VictoryCelebration from './components/VictoryCelebration';
import OpeningWindow from './components/OpeningWindow';
import ReferencePopup from './components/ReferencePopup';

const DIFFICULTIES = {
  easy: { label: '3×2 Easy', cols: 3, rows: 2 },
  medium: { label: '6×4 Classic', cols: 6, rows: 4 },
  authentic: { label: '8×6 Master', cols: 8, rows: 6 }
};

export default function App() {
  const [isBoxOpened, setIsBoxOpened] = useState(false);
  const isBoxOpenedRef = useRef(false);
  const [difficulty, setDifficulty] = useState('authentic'); // Default 8x6 matching the image grid!
  const activeImageUrl = santaPuzzleImg;
  const [trayPieces, setTrayPieces] = useState([]);
  const [placedIds, setPlacedIds] = useState(() => new Set());
  const [puzzleSeed, setPuzzleSeed] = useState(1949);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [snappedPieceId, setSnappedPieceId] = useState(null);
  const [showRefPopup, setShowRefPopup] = useState(false);
  const [refPopupSeconds, setRefPopupSeconds] = useState(4);

  const { cols, rows, label: difficultyLabel } = DIFFICULTIES[difficulty];
  const totalPieces = cols * rows;

  // Fisher-Yates shuffle for unplaced pieces outside the box
  const createShuffledIds = useCallback((count) => {
    const arr = Array.from({ length: count }, (_, i) => i);
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

  const startNewGame = useCallback(
    (diffKey = difficulty, playSound = false) => {
      const cfg = DIFFICULTIES[diffKey];
      const count = cfg.cols * cfg.rows;
      setTrayPieces(createShuffledIds(count));
      setPlacedIds(new Set());
      setPuzzleSeed(Math.floor(Math.random() * 100000) + 1);
      setMoves(0);
      setSeconds(0);
      setIsActive(isBoxOpenedRef.current);
      setIsSolved(false);
      setShowVictory(false);
      setShowRefPopup(false);
      setSnappedPieceId(null);
      if (playSound) soundFX.playShuffle();
    },
    [difficulty, createShuffledIds]
  );

  // Initialize board when difficulty changes
  useEffect(() => {
    startNewGame(difficulty, false);
  }, [difficulty, startNewGame]);

  const handleOpenBox = () => {
    isBoxOpenedRef.current = true;
    setIsBoxOpened(true);
    setSeconds(0);
    setIsActive(true);
    soundFX.playShuffle();
  };

  // Pop in the reference image every 1 minute (60s) during active play
  useEffect(() => {
    if (!isBoxOpened || isSolved) return;
    const interval = setInterval(() => {
      setRefPopupSeconds(4);
      setShowRefPopup(true);
    }, 60000);
    return () => clearInterval(interval);
  }, [isBoxOpened, isSolved, puzzleSeed]);

  // Auto-close the reference popup after 4 seconds
  useEffect(() => {
    if (!showRefPopup) return;
    const timer = setInterval(() => {
      setRefPopupSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowRefPopup(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [showRefPopup]);

  // Game stopwatch timer
  useEffect(() => {
    if (!isActive || isSolved) return;
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, isSolved]);

  // Attempt to place an outside piece into a target slot inside the puzzle box
  const handleAttemptPlace = useCallback(
    (pieceId, targetSlot) => {
      if (isSolved || placedIds.has(pieceId)) return false;

      setMoves((m) => m + 1);

      if (pieceId === targetSlot) {
        const nextPlaced = new Set(placedIds);
        nextPlaced.add(pieceId);
        setPlacedIds(nextPlaced);
        setTrayPieces((prev) => prev.filter((id) => id !== pieceId));

        if (nextPlaced.size === totalPieces) {
          setIsSolved(true);
          setIsActive(false);
          setShowRefPopup(false);
          soundFX.playVictory();
          setTimeout(() => setShowVictory(true), 450);
        } else {
          soundFX.playSnap();
          setSnappedPieceId(pieceId);
          setTimeout(() => setSnappedPieceId(null), 500);
        }
        return true;
      }

      soundFX.playClick();
      return false;
    },
    [isSolved, placedIds, totalPieces]
  );

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    soundFX.setMuted(nextMute);
  };

  const correctCount = placedIds.size;

  if (!isBoxOpened) {
    return (
      <OpeningWindow
        totalPieces={totalPieces}
        imageUrl={activeImageUrl}
        onOpenBox={handleOpenBox}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF7F2] text-[#4A151B] flex flex-col justify-between selection:bg-[#D9232E] selection:text-white">
      <div>
        {/* Top Brand Header & Controls */}
        <HeaderControls
          difficulty={difficulty}
          difficulties={DIFFICULTIES}
          onSelectDifficulty={(key) => {
            soundFX.playClick();
            setDifficulty(key);
          }}
          onShuffle={() => startNewGame(difficulty, true)}
          onToggleHint={() => {
            soundFX.playClick();
            setShowHint((h) => !h);
          }}
          showHint={showHint}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />

        {/* Timer, Moves & Progress Tracker */}
        <StatsBar
          seconds={seconds}
          moves={moves}
          correctCount={correctCount}
          totalPieces={totalPieces}
          difficultyLabel={difficultyLabel}
        />

        {/* Completed Treasure Banner when viewing the solved puzzle */}
        {isSolved && !showVictory && (
          <div className="w-full max-w-7xl mx-auto px-4 pt-3">
            <div className="bg-gradient-to-r from-[#4A151B] via-[#5E1C24] to-[#4A151B] text-[#FBF7F2] border-2 border-[#D4B483] rounded-2xl px-4 py-3 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-center sm:text-left">
                <Trophy className="w-5 h-5 text-[#D4B483] shrink-0" />
                <span>
                  Congratulations! You completed the game — go to the shop, show this puzzle, and
                  take your treasure!
                </span>
              </div>
              <button
                onClick={() => setShowVictory(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#D9232E] hover:bg-[#b81b25] text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Show Celebration
              </button>
            </div>
          </div>
        )}

        {/* Interactive Jigsaw Game Board + Outside Pieces Tray */}
        {activeImageUrl && (
          <PuzzleBoard
            trayPieces={trayPieces}
            placedIds={placedIds}
            cols={cols}
            rows={rows}
            puzzleSeed={puzzleSeed}
            imageUrl={activeImageUrl}
            showHint={showHint}
            isSolved={isSolved}
            snappedPieceId={snappedPieceId}
            onAttemptPlace={handleAttemptPlace}
          />
        )}
      </div>

      {/* Modular Architecture & Quick Folder Footer */}
      <footer className="w-full bg-[#4A151B]/5 border-t border-[#D4B483]/50 py-3 px-4 mt-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4A151B]/75">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D9232E]" />
            <span>
              <strong>Cothas Coffee Interactive Jigsaw</strong> — Styled in Espresso Brown, Warm
              Cream & Golden Burlap
            </span>
          </div>
          <button
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 font-bold text-[#4A151B] hover:text-[#D9232E] underline underline-offset-2 cursor-pointer"
          >
            <FolderTree className="w-3.5 h-3.5" />
            <span>View Full Folder & Component Structure</span>
          </button>
        </div>
      </footer>

      {/* Timed Reference Image Popup (every 1 min for 4s) */}
      <ReferencePopup
        isOpen={showRefPopup && !isSolved}
        imageUrl={activeImageUrl}
        secondsLeft={refPopupSeconds}
        totalSeconds={4}
      />

      {/* React Folder Structure Modal */}
      <PreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />

      {/* Victory Celebration Modal */}
      <VictoryCelebration
        isOpen={showVictory}
        seconds={seconds}
        moves={moves}
        difficultyLabel={difficultyLabel}
        onPlayAgain={() => startNewGame(difficulty, true)}
        onClose={() => setShowVictory(false)}
      />
    </div>
  );
}
