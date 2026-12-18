import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HelpCircle, Sparkles, Puzzle } from 'lucide-react';
import PuzzlePiece from './PuzzlePiece';
import { generatePuzzleLayout, buildBoardGridOutlinePath } from '../utils/jigsawGeometry';
import soundFX from '../utils/soundEffects';

export default function PuzzleBoard({
  trayPieces,
  placedIds,
  cols,
  rows,
  puzzleSeed,
  imageUrl,
  showHint,
  isSolved,
  snappedPieceId,
  onAttemptPlace
}) {
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [dragState, setDragState] = useState(null); // { piece, x, y, startX, startY, active }
  const [hoverSlot, setHoverSlot] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);
  const [boardSize, setBoardSize] = useState({ width: 560, height: 560 });

  const boardRef = useRef(null);
  const dragRef = useRef(null);

  // Build deterministic jigsaw geometry for current grid & seed
  const layout = useMemo(
    () => generatePuzzleLayout(cols, rows, puzzleSeed),
    [cols, rows, puzzleSeed]
  );

  const gridOutlinePath = useMemo(() => buildBoardGridOutlinePath(layout), [layout]);

  // Keep track of board pixel dimensions so dragged pieces match board scale
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoardSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset UI states when difficulty/game resets
  useEffect(() => {
    setSelectedPieceId(null);
    setDragState(null);
    dragRef.current = null;
    setHoverSlot(null);
    setWrongSlot(null);
  }, [cols, rows, puzzleSeed]);

  const visibleTrayPieces = useMemo(
    () => trayPieces.map((id) => layout.pieces[id]).filter(Boolean),
    [trayPieces, layout]
  );

  // Compute which board slot (0..total-1) a client (x, y) point targets, with magnetic assist for home slot
  const resolveSlotAtPoint = (clientX, clientY, pieceId) => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (
      clientX < rect.left - 16 ||
      clientX > rect.right + 16 ||
      clientY < rect.top - 16 ||
      clientY > rect.bottom + 16
    ) {
      return null;
    }

    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const relY = Math.max(0, Math.min(rect.height - 1, clientY - rect.top));
    const cellPxW = rect.width / cols;
    const cellPxH = rect.height / rows;

    // Gentle magnetic snap if cursor is close to this piece's true home slot center
    if (pieceId !== null && pieceId !== undefined) {
      const homePiece = layout.pieces[pieceId];
      if (homePiece) {
        const homeCx = (homePiece.col + 0.5) * cellPxW;
        const homeCy = (homePiece.row + 0.5) * cellPxH;
        const dist = Math.hypot(relX - homeCx, relY - homeCy);
        if (dist <= Math.min(cellPxW, cellPxH) * 0.42 && !placedIds.has(pieceId)) {
          return pieceId;
        }
      }
    }

    const c = Math.min(cols - 1, Math.max(0, Math.floor(relX / cellPxW)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor(relY / cellPxH)));
    return r * cols + c;
  };

  // Global pointer move / up listeners for smooth dragging across tray -> box
  useEffect(() => {
    const handlePointerMove = (e) => {
      const current = dragRef.current;
      if (!current) return;

      const movedDist = Math.hypot(e.clientX - current.startX, e.clientY - current.startY);
      const active = current.active || movedDist >= 5;

      const updated = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active
      };
      dragRef.current = updated;
      setDragState(updated);

      if (active) {
        const slot = resolveSlotAtPoint(e.clientX, e.clientY, current.piece.id);
        setHoverSlot(slot !== null && !placedIds.has(slot) ? slot : null);
      }
    };

    const handlePointerUp = (e) => {
      const current = dragRef.current;
      if (!current) return;

      dragRef.current = null;
      setDragState(null);
      setHoverSlot(null);

      if (!current.active) {
        // Click/Tap selection behavior
        soundFX.playClick();
        setSelectedPieceId((prev) => (prev === current.piece.id ? null : current.piece.id));
        return;
      }

      const targetSlot = resolveSlotAtPoint(e.clientX, e.clientY, current.piece.id);
      if (targetSlot !== null && !placedIds.has(targetSlot)) {
        const didFit = onAttemptPlace(current.piece.id, targetSlot);
        if (didFit) {
          setSelectedPieceId(null);
        } else {
          setWrongSlot(targetSlot);
          setTimeout(() => setWrongSlot(null), 420);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [cols, rows, layout, placedIds, onAttemptPlace]);

  const handleTrayPiecePointerDown = (e, piece) => {
    if (isSolved || (e.button !== 0 && e.pointerType === 'mouse')) return;
    e.preventDefault();
    const next = {
      piece,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      active: false
    };
    dragRef.current = next;
    setDragState(next);
  };

  const handleBoardClick = (e) => {
    if (isSolved || selectedPieceId === null) return;
    const slot = resolveSlotAtPoint(e.clientX, e.clientY, selectedPieceId);
    if (slot === null || placedIds.has(slot)) return;

    const didFit = onAttemptPlace(selectedPieceId, slot);
    if (didFit) {
      setSelectedPieceId(null);
    } else {
      setWrongSlot(slot);
      setTimeout(() => setWrongSlot(null), 420);
    }
  };

  // Dragged piece SVG size matched to current puzzle board scale
  const dragPieceWidthPx = (layout.viewBoxW / layout.boardW) * boardSize.width;
  const dragPieceHeightPx = (layout.viewBoxH / layout.boardH) * boardSize.height;

  // Compute tray piece aspect so each piece renders cleanly with room for protruding tabs
  const trayAspect = layout.viewBoxW / layout.viewBoxH;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,1fr)] gap-5 items-start">
        {/* LEFT / MAIN: THE PUZZLE BOX (Starts empty; pieces snap inside) */}
        <div className="relative w-full max-w-[580px] mx-auto bg-[#4A151B] p-2.5 sm:p-4 rounded-2xl shadow-2xl border-4 border-[#D4B483]">
          <div className="flex items-center justify-between text-xs text-[#FBF7F2]/90 mb-2 px-1">
            <span className="font-bold uppercase tracking-wider text-[#D4B483]">
              Puzzle Box ({placedIds.size} / {cols * rows} Placed)
            </span>
            {selectedPieceId !== null && (
              <span className="text-amber-300 font-bold animate-pulse">
                Click the matching slot inside the box!
              </span>
            )}
          </div>

          {/* 1:1 Square Recessed Board Canvas */}
          <div
            ref={boardRef}
            onClick={handleBoardClick}
            className={`relative w-full aspect-square rounded-xl overflow-hidden bg-[#26090C] shadow-inner ${
              selectedPieceId !== null ? 'cursor-crosshair' : ''
            }`}
          >
            {/* Optional Ghost Guide Overlay */}
            {showHint && !isSolved && (
              <div
                className="absolute inset-0 pointer-events-none opacity-25 transition-opacity duration-300"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: '100% 100%'
                }}
              />
            )}

            {/* Interlocking Jigsaw Guide Lines Inside the Puzzle Box */}
            {!isSolved && (
              <svg
                viewBox={`0 0 ${layout.boardW} ${layout.boardH}`}
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d={gridOutlinePath}
                  fill="none"
                  stroke="rgba(212, 180, 131, 0.38)"
                  strokeWidth="2.4"
                />

                {/* Hover target slot highlight */}
                {hoverSlot !== null && layout.pieces[hoverSlot] && (
                  <g
                    transform={`translate(${
                      layout.pieces[hoverSlot].col * layout.cellW - layout.pad
                    }, ${layout.pieces[hoverSlot].row * layout.cellH - layout.pad})`}
                  >
                    <path
                      d={layout.pieces[hoverSlot].path}
                      fill="rgba(251, 191, 36, 0.22)"
                      stroke="#FBBF24"
                      strokeWidth="4"
                    />
                  </g>
                )}

                {/* Wrong drop feedback highlight */}
                {wrongSlot !== null && layout.pieces[wrongSlot] && (
                  <g
                    transform={`translate(${
                      layout.pieces[wrongSlot].col * layout.cellW - layout.pad
                    }, ${layout.pieces[wrongSlot].row * layout.cellH - layout.pad})`}
                  >
                    <path
                      d={layout.pieces[wrongSlot].path}
                      fill="rgba(217, 35, 46, 0.30)"
                      stroke="#D9232E"
                      strokeWidth="4"
                    />
                  </g>
                )}
              </svg>
            )}

            {/* Placed & Locked Jigsaw Pieces Inside the Box */}
            {layout.pieces.map((piece) => {
              if (!placedIds.has(piece.id)) return null;
              const leftPct = ((piece.col * layout.cellW - layout.pad) / layout.boardW) * 100;
              const topPct = ((piece.row * layout.cellH - layout.pad) / layout.boardH) * 100;
              const widthPct = (layout.viewBoxW / layout.boardW) * 100;
              const heightPct = (layout.viewBoxH / layout.boardH) * 100;
              const justSnapped = snappedPieceId === piece.id;

              return (
                <div
                  key={`placed-${piece.id}`}
                  className={`absolute pointer-events-none transition-transform duration-200 ${
                    justSnapped ? 'z-20 scale-[1.03]' : 'z-10'
                  }`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`
                  }}
                >
                  <PuzzlePiece
                    piece={piece}
                    layout={layout}
                    imageUrl={imageUrl}
                    context="board"
                    isJustSnapped={justSnapped}
                    isSolved={isSolved}
                    className="w-full h-full"
                  />
                </div>
              );
            })}
          </div>

          {/* Interaction Helper Caption */}
          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#FBF7F2]/85 px-1">
            <HelpCircle className="w-4 h-4 text-[#D4B483] shrink-0" />
            <span>
              <strong>Drag & Drop</strong> shaped pieces from outside the box into their matching
              jigsaw slots (or <strong>Click</strong> a piece outside, then click its spot inside).
            </span>
          </div>
        </div>

        {/* RIGHT / OUTSIDE: SHUFFLED JIGSAW PIECES OUTSIDE THE BOX */}
        <div className="bg-[#EFE6D8]/90 border-2 border-dashed border-[#D4B483] rounded-2xl p-3 sm:p-4 shadow-lg">
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#D4B483]/60">
            <div className="flex items-center gap-2">
              <Puzzle className="w-4 h-4 text-[#D9232E]" />
              <h2 className="text-sm font-extrabold text-[#4A151B]">
                Pieces Outside Box
              </h2>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#4A151B] text-[#FBF7F2]">
              {trayPieces.length} left
            </span>
          </div>

          {trayPieces.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center text-[#4A151B]/75">
              <Sparkles className="w-8 h-8 text-[#D9232E] mb-2" />
              <p className="font-bold text-sm">All pieces placed inside the box!</p>
            </div>
          ) : (
            <div
              className={`grid gap-1.5 sm:gap-2 max-h-[340px] lg:max-h-[540px] overflow-y-auto pr-1 py-1 ${
                cols <= 3
                  ? 'grid-cols-3'
                  : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5'
              }`}
            >
              {visibleTrayPieces.map((piece) => {
                const isBeingDragged = dragState?.active && dragState.piece.id === piece.id;
                const isSelected = selectedPieceId === piece.id;

                return (
                  <div
                    key={`tray-${piece.id}`}
                    className={`relative flex items-center justify-center transition-transform duration-150 ${
                      isBeingDragged ? 'opacity-25 scale-90' : 'hover:scale-105 hover:z-10'
                    }`}
                    style={{ aspectRatio: `${trayAspect}` }}
                    title={`Piece #${piece.id + 1} — Drag into the box or click to select`}
                  >
                    <PuzzlePiece
                      piece={piece}
                      layout={layout}
                      imageUrl={imageUrl}
                      context="tray"
                      isSelected={isSelected}
                      onPointerDown={(e) => handleTrayPiecePointerDown(e, piece)}
                      className="w-full h-full touch-none drop-shadow-[0_4px_5px_rgba(43,13,16,0.35)]"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Active Drag Piece Overlay (True Jigsaw Silhouette at Board Scale) */}
      {dragState?.active && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: dragState.x - dragPieceWidthPx / 2,
            top: dragState.y - dragPieceHeightPx / 2,
            width: dragPieceWidthPx,
            height: dragPieceHeightPx,
            transform: 'scale(1.04)',
            filter: 'drop-shadow(0 14px 18px rgba(43, 13, 16, 0.45))'
          }}
        >
          <PuzzlePiece
            piece={dragState.piece}
            layout={layout}
            imageUrl={imageUrl}
            context="drag"
            className="w-full h-full"
          />
        </div>
      )}
    </div>
  );
}
