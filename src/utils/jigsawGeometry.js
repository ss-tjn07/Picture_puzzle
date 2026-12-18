/**
 * Generates deterministic interlocking jigsaw edge configurations and SVG paths
 * for a cols x rows grid so every piece has authentic curved tabs and sockets
 * (with flat straight edges along the outer puzzle perimeter).
 */

export const BOARD_WIDTH = 1200;
export const BOARD_HEIGHT = 1200;

/**
 * Deterministic pseudo-random helper in [0, 1) from integer coordinates + seed.
 */
function seededHash(a, b, c, seed) {
  let n = Math.imul(a + 11, 374761393) ^ Math.imul(b + 23, 668265263) ^ Math.imul(c + 37, 2147483647) ^ Math.imul(seed + 1, 1597334677);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Generates edge polarity (+1 = tab outward, -1 = socket inward, 0 = flat border)
 * and slight organic variation for every piece in the grid.
 */
export function generatePuzzleLayout(cols, rows, seed = 1949) {
  // Horizontal internal edges: (rows - 1) x cols
  // Value is from the perspective of the piece ABOVE (bottom edge): +1 sticks down, -1 goes up.
  const hEdges = Array.from({ length: Math.max(0, rows - 1) }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const h = seededHash(r, c, 1, seed);
      const dir = h > 0.5 ? 1 : -1;
      const offset = (seededHash(r, c, 2, seed) - 0.5) * 0.06; // subtle organic center shift
      return { dir, offset };
    })
  );

  // Vertical internal edges: rows x (cols - 1)
  // Value is from the perspective of the piece to the LEFT (right edge): +1 sticks right, -1 goes left.
  const vEdges = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: Math.max(0, cols - 1) }, (_, c) => {
      const h = seededHash(r, c, 3, seed);
      const dir = h > 0.5 ? 1 : -1;
      const offset = (seededHash(r, c, 4, seed) - 0.5) * 0.06;
      return { dir, offset };
    })
  );

  const cellW = BOARD_WIDTH / cols;
  const cellH = BOARD_HEIGHT / rows;
  const tabDepth = Math.min(cellW, cellH) * 0.23;
  const pad = Math.ceil(tabDepth * 1.25);

  const pieces = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const top = r === 0 ? { dir: 0, offset: 0 } : { dir: -hEdges[r - 1][c].dir, offset: hEdges[r - 1][c].offset };
      const right = c === cols - 1 ? { dir: 0, offset: 0 } : { dir: vEdges[r][c].dir, offset: vEdges[r][c].offset };
      const bottom = r === rows - 1 ? { dir: 0, offset: 0 } : { dir: hEdges[r][c].dir, offset: hEdges[r][c].offset };
      const left = c === 0 ? { dir: 0, offset: 0 } : { dir: -vEdges[r][c - 1].dir, offset: vEdges[r][c - 1].offset };

      const path = buildPiecePath(cellW, cellH, pad, tabDepth, { top, right, bottom, left });

      pieces.push({
        id: r * cols + c,
        row: r,
        col: c,
        edges: { top, right, bottom, left },
        path
      });
    }
  }

  return {
    cols,
    rows,
    boardW: BOARD_WIDTH,
    boardH: BOARD_HEIGHT,
    cellW,
    cellH,
    tabDepth,
    pad,
    viewBoxW: cellW + pad * 2,
    viewBoxH: cellH + pad * 2,
    pieces
  };
}

/**
 * Generates cubic Bezier segments along a straight edge from (x0, y0) to (x1, y1),
 * with outward unit normal (nx, ny) and tab height signed by dir (+1 out, -1 in, 0 flat).
 * Each segment is [cp1x, cp1y, cp2x, cp2y, ex, ey].
 */
function createEdgeSegments(x0, y0, x1, y1, nx, ny, edge, tabDepth) {
  if (edge.dir === 0) {
    return null; // Straight line
  }

  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const tx = dx / len;
  const ty = dy / len;

  const h = edge.dir * tabDepth;
  // Keep tab width proportional to tabDepth so horizontal & vertical knobs look equally round
  const tabHalfSpan = Math.min(len * 0.24, tabDepth * 0.72);
  const neckHalf = tabHalfSpan * 0.44;
  const bulbHalf = tabHalfSpan * 0.78;
  const center = len * (0.5 + edge.offset);

  const pt = (along, perp) => [
    x0 + tx * along + nx * perp,
    y0 + ty * along + ny * perp
  ];

  // Classic jigsaw silhouette: flat shoulder -> slight inward pinch -> narrow neck -> round bulbous head -> mirror back
  const neckY = h * 0.20;
  const shoulderDip = -h * 0.08;

  const pNeckL = pt(center - neckHalf, neckY);
  const pApex = pt(center, h);
  const pNeckR = pt(center + neckHalf, neckY);
  const pEnd = [x1, y1];

  // Segment 1: start -> left neck (pinches slightly before curving into neck)
  const s1c1 = pt(center - tabHalfSpan * 1.45, h * 0.01);
  const s1c2 = pt(center - neckHalf * 0.72, shoulderDip);

  // Segment 2: left neck -> apex (G1 smooth flare into bulbous head)
  const s2c1 = pt(center - bulbHalf * 1.05, h * 0.62);
  const s2c2 = pt(center - bulbHalf * 0.92, h);

  // Segment 3: apex -> right neck (symmetric mirror of segment 2)
  const s3c1 = pt(center + bulbHalf * 0.92, h);
  const s3c2 = pt(center + bulbHalf * 1.05, h * 0.62);

  // Segment 4: right neck -> end (symmetric mirror of segment 1)
  const s4c1 = pt(center + neckHalf * 0.72, shoulderDip);
  const s4c2 = pt(center + tabHalfSpan * 1.45, h * 0.01);

  return [
    [...s1c1, ...s1c2, ...pNeckL],
    [...s2c1, ...s2c2, ...pApex],
    [...s3c1, ...s3c2, ...pNeckR],
    [...s4c1, ...s4c2, ...pEnd]
  ];
}

function appendSegments(parts, x0, y0, x1, y1, nx, ny, edge, tabDepth, reverse = false) {
  const segs = createEdgeSegments(x0, y0, x1, y1, nx, ny, edge, tabDepth);
  if (!segs) {
    parts.push(`L ${fmt(reverse ? x0 : x1)} ${fmt(reverse ? y0 : y1)}`);
    return;
  }

  if (!reverse) {
    for (const [c1x, c1y, c2x, c2y, ex, ey] of segs) {
      parts.push(`C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(ex)} ${fmt(ey)}`);
    }
  } else {
    // Reverse segments exactly so adjacent pieces share identical geometric contours
    for (let i = segs.length - 1; i >= 0; i--) {
      const [c1x, c1y, c2x, c2y] = segs[i];
      const prevEnd = i === 0 ? [x0, y0] : [segs[i - 1][4], segs[i - 1][5]];
      parts.push(
        `C ${fmt(c2x)} ${fmt(c2y)}, ${fmt(c1x)} ${fmt(c1y)}, ${fmt(prevEnd[0])} ${fmt(prevEnd[1])}`
      );
    }
  }
}

function fmt(v) {
  return Number(v.toFixed(2));
}

/**
 * Builds the closed SVG path for one piece inside its padded local viewBox:
 * [0 .. cellW + 2*pad] x [0 .. cellH + 2*pad].
 * Canonical edges:
 * - Horizontal edges are always generated left -> right with outward normal (0, 1) (downward)
 *   and flipped when needed, ensuring top/bottom neighbors match identically.
 * - Vertical edges are always generated top -> bottom with outward normal (1, 0) (rightward)
 *   and reversed when traced bottom -> top.
 */
function buildPiecePath(cellW, cellH, pad, tabDepth, edges) {
  const xL = pad;
  const xR = pad + cellW;
  const yT = pad;
  const yB = pad + cellH;

  const parts = [`M ${fmt(xL)} ${fmt(yT)}`];

  // 1. Top edge: left -> right. Inward-down normal is (0, 1); outward-up is -top.dir along (0, 1).
  appendSegments(
    parts,
    xL,
    yT,
    xR,
    yT,
    0,
    1,
    { dir: -edges.top.dir, offset: edges.top.offset },
    tabDepth,
    false
  );

  // 2. Right edge: top -> bottom. Outward-right normal is (1, 0).
  appendSegments(
    parts,
    xR,
    yT,
    xR,
    yB,
    1,
    0,
    edges.right,
    tabDepth,
    false
  );

  // 3. Bottom edge: right -> left (reverse of canonical left -> right with outward-down normal (0, 1))
  appendSegments(
    parts,
    xL,
    yB,
    xR,
    yB,
    0,
    1,
    edges.bottom,
    tabDepth,
    true
  );

  // 4. Left edge: bottom -> top (reverse of canonical top -> bottom with normal (1, 0); outward-left is -left.dir)
  appendSegments(
    parts,
    xL,
    yT,
    xL,
    yB,
    1,
    0,
    { dir: -edges.left.dir, offset: edges.left.offset },
    tabDepth,
    true
  );

  parts.push('Z');
  return parts.join(' ');
}

/**
 * Builds an SVG path of all internal jigsaw cut lines across the full board (1200x1200)
 * so the empty puzzle box displays authentic interlocking slot outlines.
 */
export function buildBoardGridOutlinePath(layout) {
  const { cols, rows, cellW, cellH, tabDepth, boardW, boardH } = layout;
  const parts = [];

  // Build horizontal cut lines row by row
  for (let r = 1; r < rows; r++) {
    const y = r * cellH;
    parts.push(`M 0 ${fmt(y)}`);
    for (let c = 0; c < cols; c++) {
      const pieceAbove = layout.pieces[(r - 1) * cols + c];
      const x0 = c * cellW;
      const x1 = (c + 1) * cellW;
      appendSegments(parts, x0, y, x1, y, 0, 1, pieceAbove.edges.bottom, tabDepth, false);
    }
  }

  // Build vertical cut lines column by column
  for (let c = 1; c < cols; c++) {
    const x = c * cellW;
    parts.push(`M ${fmt(x)} 0`);
    for (let r = 0; r < rows; r++) {
      const pieceLeft = layout.pieces[r * cols + (c - 1)];
      const y0 = r * cellH;
      const y1 = (r + 1) * cellH;
      appendSegments(parts, x, y0, x, y1, 1, 0, pieceLeft.edges.right, tabDepth, false);
    }
  }

  // Outer perimeter box
  parts.push(`M 0 0 L ${boardW} 0 L ${boardW} ${boardH} L 0 ${boardH} Z`);
  return parts.join(' ');
}
