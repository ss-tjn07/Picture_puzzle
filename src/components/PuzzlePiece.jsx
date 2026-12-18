import React, { useId } from 'react';

/**
 * Renders an authentic jigsaw-shaped puzzle piece using SVG clipPath
 * so protruding tabs extend outward and sockets carve inward (no box shape).
 */
export default function PuzzlePiece({
  piece,
  layout,
  imageUrl,
  context = 'tray', // 'tray' | 'board' | 'drag'
  isSelected = false,
  isJustSnapped = false,
  isSolved = false,
  onPointerDown,
  onClick,
  className = '',
  style = {}
}) {
  const uid = useId();
  const clipId = `jigsaw-clip-${context}-${piece.id}-${uid.replace(/:/g, '')}`;
  const { boardW, boardH, cellW, cellH, pad, viewBoxW, viewBoxH } = layout;

  const imgX = pad - piece.col * cellW;
  const imgY = pad - piece.row * cellH;

  let strokeColor = 'rgba(43, 13, 16, 0.72)';
  let strokeWidth = 2.4;

  if (context === 'board') {
    strokeColor = isSolved ? 'rgba(43, 13, 16, 0.22)' : 'rgba(43, 13, 16, 0.65)';
    strokeWidth = isSolved ? 1.4 : 2.2;
  }
  if (isSelected) {
    strokeColor = '#D9232E';
    strokeWidth = 6;
  } else if (isJustSnapped) {
    strokeColor = '#10B981';
    strokeWidth = 5;
  }

  return (
    <svg
      viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
      className={`overflow-visible select-none pointer-events-none ${className}`}
      style={style}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={piece.path} />
        </clipPath>
      </defs>

      {/* Clipped Artwork Slice */}
      <g clipPath={`url(#${clipId})`}>
        <image
          href={imageUrl}
          x={imgX}
          y={imgY}
          width={boardW}
          height={boardH}
          preserveAspectRatio="none"
        />
        {/* Subtle inner bevel edge highlight for tactile cardboard feel */}
        {(!isSolved || context !== 'board') && (
          <path
            d={piece.path}
            fill="none"
            stroke="rgba(255, 255, 255, 0.28)"
            strokeWidth={3.5}
          />
        )}
      </g>

      {/* Interactive Hit Area & Crisp Jigsaw Contour */}
      <path
        d={piece.path}
        fill="transparent"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        className={
          context === 'tray'
            ? 'pointer-events-auto touch-none cursor-grab active:cursor-grabbing'
            : 'pointer-events-none'
        }
        onPointerDown={onPointerDown}
        onClick={onClick}
      />
    </svg>
  );
}
