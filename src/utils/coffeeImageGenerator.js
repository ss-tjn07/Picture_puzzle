/**
 * Generates a rich, 1600x900 (16:9) high-definition artwork matching
 * 'Complete the Coffee Puzzle.png' (burlap texture, Cothas Coffee branding,
 * latte cup with foam stencil, biscuits, cinnamon stick, wooden scoop & roasted beans).
 */
export function generateCothasCoffeeDataURL() {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  const W = 1600;
  const H = 900;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Warm Woven Burlap Background (#D4B483 base with crosshatch weave)
  const bgGrad = ctx.createRadialGradient(W * 0.45, H * 0.48, 120, W * 0.5, H * 0.5, 980);
  bgGrad.addColorStop(0, '#DFC49B');
  bgGrad.addColorStop(0.55, '#CFA974');
  bgGrad.addColorStop(1, '#B38952');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Burlap weave threads
  ctx.lineWidth = 1;
  for (let y = 0; y < H; y += 5) {
    ctx.strokeStyle = y % 10 === 0 ? 'rgba(92, 60, 28, 0.13)' : 'rgba(255, 245, 225, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 0; x < W; x += 5) {
    ctx.strokeStyle = x % 10 === 0 ? 'rgba(82, 50, 20, 0.12)' : 'rgba(255, 245, 225, 0.1)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Helper: Draw a realistic roasted coffee bean
  const drawCoffeeBean = (bx, by, angle, scale = 1) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Drop shadow
    ctx.fillStyle = 'rgba(30, 12, 4, 0.35)';
    ctx.beginPath();
    ctx.ellipse(3, 5, 19, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bean body gradient
    const beanGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 20);
    beanGrad.addColorStop(0, '#6B3B1E');
    beanGrad.addColorStop(0.55, '#43200D');
    beanGrad.addColorStop(1, '#261005');
    ctx.fillStyle = beanGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Center S-crease
    ctx.strokeStyle = '#1A0902';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.bezierCurveTo(-5, -4, 5, 4, 13, 0);
    ctx.stroke();

    // Subtle specular highlight
    ctx.strokeStyle = 'rgba(255, 220, 185, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-2, -4, 10, 4, -0.15, Math.PI, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  };

  // 2. White Porcelain Saucer (Left-Center)
  const saucerX = 485;
  const saucerY = 490;
  ctx.save();
  ctx.shadowColor = 'rgba(42, 18, 6, 0.45)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 18;
  const saucerGrad = ctx.createRadialGradient(saucerX - 40, saucerY - 30, 40, saucerX, saucerY, 340);
  saucerGrad.addColorStop(0, '#FFFFFF');
  saucerGrad.addColorStop(0.72, '#F3ECE4');
  saucerGrad.addColorStop(0.92, '#DFD3C5');
  saucerGrad.addColorStop(1, '#C7B6A4');
  ctx.fillStyle = saucerGrad;
  ctx.beginPath();
  ctx.ellipse(saucerX, saucerY, 355, 270, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Inner saucer ring
  ctx.strokeStyle = 'rgba(160, 140, 120, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(saucerX, saucerY + 8, 220, 165, -0.06, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Two Golden Biscuits on the right side of the saucer
  const drawBiscuit = (x, y, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.shadowColor = 'rgba(40, 18, 5, 0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 8;

    const bGrad = ctx.createLinearGradient(-110, -70, 110, 70);
    bGrad.addColorStop(0, '#D99343');
    bGrad.addColorStop(0.5, '#C47B2B');
    bGrad.addColorStop(1, '#9E5B18');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.roundRect(-115, -68, 230, 136, 26);
    ctx.fill();

    // Biscuit embossed border & pattern
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#874910';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-100, -54, 200, 108, 18);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 222, 173, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-96, -50, 192, 100, 15);
    ctx.stroke();

    // Decorative biscuit relief swirl
    ctx.fillStyle = 'rgba(135, 73, 16, 0.45)';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('COTHAS', 0, 8);
    ctx.restore();
  };

  drawBiscuit(730, 505, -0.14);
  drawBiscuit(780, 392, 0.08);

  // 4. Cinnamon Stick resting on left side of saucer
  ctx.save();
  ctx.translate(275, 515);
  ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(35, 14, 4, 0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 10;

  const cinGrad = ctx.createLinearGradient(-42, 0, 42, 0);
  cinGrad.addColorStop(0, '#6E3518');
  cinGrad.addColorStop(0.35, '#A65A32');
  cinGrad.addColorStop(0.7, '#8A4420');
  cinGrad.addColorStop(1, '#54240D');
  ctx.fillStyle = cinGrad;
  ctx.beginPath();
  ctx.roundRect(-42, -165, 84, 330, 18);
  ctx.fill();

  // Cinnamon bark vertical grooves
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(48, 18, 5, 0.5)';
  ctx.lineWidth = 2.5;
  for (let gx = -26; gx <= 26; gx += 13) {
    ctx.beginPath();
    ctx.moveTo(gx, -155);
    ctx.lineTo(gx + 2, 155);
    ctx.stroke();
  }
  // Rolled bottom spiral
  ctx.fillStyle = '#4A1F0A';
  ctx.beginPath();
  ctx.ellipse(-18, 152, 18, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(18, 152, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. White Latte Mug & Handle
  const cupX = 468;
  const cupY = 335;

  // Mug Handle (Right)
  ctx.save();
  ctx.strokeStyle = '#EFE9E1';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(40, 18, 5, 0.35)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cupX + 205, cupY - 25, 68, -Math.PI * 0.42, Math.PI * 0.48);
  ctx.stroke();
  ctx.restore();

  // Mug Outer Ceramic Body
  ctx.save();
  ctx.shadowColor = 'rgba(38, 16, 5, 0.4)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 16;
  const cupBodyGrad = ctx.createLinearGradient(cupX - 215, cupY, cupX + 215, cupY);
  cupBodyGrad.addColorStop(0, '#DCD3C8');
  cupBodyGrad.addColorStop(0.25, '#FFFFFF');
  cupBodyGrad.addColorStop(0.75, '#F8F4EF');
  cupBodyGrad.addColorStop(1, '#CFC4B6');
  ctx.fillStyle = cupBodyGrad;

  ctx.beginPath();
  ctx.moveTo(cupX - 215, cupY - 10);
  ctx.bezierCurveTo(cupX - 212, cupY + 235, cupX - 110, cupY + 252, cupX, cupY + 252);
  ctx.bezierCurveTo(cupX + 110, cupY + 252, cupX + 212, cupY + 235, cupX + 215, cupY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle Cothas logo printed on side of cup
  ctx.save();
  ctx.translate(cupX + 118, cupY + 132);
  ctx.rotate(-0.48);
  ctx.fillStyle = '#D9232E';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Cothas', -35, 0);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Coffee', -25, 22);
  ctx.restore();

  // Mug Rim
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(cupX, cupY - 10, 215, 168, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rich Creamy Latte Foam
  const foamGrad = ctx.createRadialGradient(cupX - 25, cupY - 25, 20, cupX, cupY - 8, 200);
  foamGrad.addColorStop(0, '#E8C598');
  foamGrad.addColorStop(0.65, '#CFA06B');
  foamGrad.addColorStop(0.92, '#B37E49');
  foamGrad.addColorStop(1, '#8C5828');
  ctx.fillStyle = foamGrad;
  ctx.beginPath();
  ctx.ellipse(cupX, cupY - 8, 198, 152, 0, 0, Math.PI * 2);
  ctx.fill();

  // Foam micro-bubbles texture
  for (let i = 0; i < 160; i++) {
    const angle = (i * 137.5 * Math.PI) / 180;
    const rad = Math.sqrt(i / 160) * 182;
    const bx = cupX + Math.cos(angle) * rad;
    const by = cupY - 8 + Math.sin(angle) * (rad * 0.75);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 224, 0.32)' : 'rgba(110, 62, 22, 0.22)';
    ctx.beginPath();
    ctx.arc(bx, by, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cocoa Powder Stencil "Cothas Coffee" on Foam
  ctx.save();
  ctx.fillStyle = 'rgba(112, 62, 24, 0.72)';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Cothas', cupX - 5, cupY - 12);
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('Coffee', cupX + 24, cupY + 38);
  ctx.restore();

  // 6. Scatter of Roasted Coffee Beans around Saucer & Right Pile
  const saucerBeans = [
    [435, 625, 0.4], [462, 638, -0.5], [412, 648, 0.9], [495, 610, 0.2],
    [525, 595, -0.8], [552, 615, 0.5], [575, 582, -0.3], [595, 612, 1.1],
    [618, 578, 0.4], [635, 608, -0.6], [648, 638, 0.2], [608, 646, -0.4],
    [572, 642, 0.7], [538, 632, -0.2], [505, 648, 0.6], [475, 615, -0.9],
    [630, 548, 0.8], [652, 575, -0.5]
  ];
  saucerBeans.forEach(([x, y, a]) => drawCoffeeBean(x, y, a, 0.92));

  // Large Roasted Bean Mound (Bottom Right)
  const pileCenterX = 1185;
  const pileCenterY = 635;
  for (let i = 0; i < 195; i++) {
    const theta = i * 2.39996; // Golden angle distribution
    const r = Math.sqrt(i / 195) * 285;
    const jitterX = Math.sin(i * 19.3) * 22;
    const jitterY = Math.cos(i * 13.7) * 18;
    const bx = pileCenterX + Math.cos(theta) * r * 1.12 + jitterX;
    const by = pileCenterY + Math.sin(theta) * r * 0.86 + jitterY;
    if (bx < W - 30 && by < H - 22) {
      drawCoffeeBean(bx, by, (i * 1.7) % Math.PI, 0.96 + (i % 3) * 0.05);
    }
  }

  // 7. Wooden Coffee Scoop nestled in the bean pile
  ctx.save();
  ctx.translate(1155, 550);
  ctx.rotate(-0.24);
  ctx.shadowColor = 'rgba(28, 12, 4, 0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 12;

  // Scoop Handle
  const handleGrad = ctx.createLinearGradient(55, -24, 55, 24);
  handleGrad.addColorStop(0, '#E8C594');
  handleGrad.addColorStop(0.5, '#C99B63');
  handleGrad.addColorStop(1, '#9A6D3B');
  ctx.fillStyle = handleGrad;
  ctx.beginPath();
  ctx.roundRect(50, -22, 135, 44, 20);
  ctx.fill();

  // Handle ring groove
  ctx.strokeStyle = '#7D5327';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(155, -21);
  ctx.lineTo(155, 21);
  ctx.stroke();

  // Scoop Bowl Outer
  const bowlGrad = ctx.createLinearGradient(-155, -62, 65, 62);
  bowlGrad.addColorStop(0, '#EBD0A8');
  bowlGrad.addColorStop(0.55, '#CFA26C');
  bowlGrad.addColorStop(1, '#9E703E');
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.roundRect(-155, -56, 215, 112, [16, 48, 48, 16]);
  ctx.fill();

  // Scoop Hollow Interior
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#5C3A1B';
  ctx.beginPath();
  ctx.roundRect(-142, -40, 175, 80, [10, 36, 36, 10]);
  ctx.fill();
  ctx.restore();

  // Beans overflowing inside the wooden scoop
  const scoopBeans = [
    [1045, 575, 0.3], [1072, 565, -0.4], [1098, 558, 0.7], [1124, 552, -0.2],
    [1060, 588, -0.6], [1088, 580, 0.4], [1115, 572, 0.9], [1142, 564, -0.5],
    [1080, 550, 0.2], [1108, 544, -0.7]
  ];
  scoopBeans.forEach(([x, y, a]) => drawCoffeeBean(x, y, a, 0.94));

  // 8. Top-Left Maroon Banner: "Complete the Puzzle / Piece by Piece..."
  ctx.save();
  ctx.shadowColor = 'rgba(35, 10, 12, 0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#5E1419';
  ctx.beginPath();
  ctx.roundRect(28, 12, 548, 110, 28);
  ctx.fill();
  ctx.restore();

  // White Jigsaw Piece Icon inside banner
  ctx.save();
  ctx.translate(88, 67);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-26, -22, 52, 44, 6);
  ctx.fill();
  // Top & right tabs
  ctx.beginPath();
  ctx.arc(0, -25, 10, 0, Math.PI * 2);
  ctx.arc(29, 0, 10, 0, Math.PI * 2);
  ctx.arc(-29, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Banner Typography
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic bold 42px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Complete the Puzzle', 156, 63);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#F7E7D4';
  ctx.fillText('Piece by Piece...', 252, 99);

  // 9. Top-Right Official "Cothas Coffee ESTD. 1949" Logo
  ctx.save();
  const drawOutlinedBrandText = (text, x, y, fontSize) => {
    ctx.font = `900 ${fontSize}px Georgia, serif`;
    ctx.textAlign = 'left';
    // Outer Red Halo
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#D9232E';
    ctx.strokeText(text, x, y);
    // White Inner Border
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(text, x, y);
    // Rich Red Fill
    ctx.fillStyle = '#D9232E';
    ctx.fillText(text, x, y);
  };

  drawOutlinedBrandText('Cothas', 1075, 152, 98);
  drawOutlinedBrandText('Coffee', 1198, 238, 98);

  // ESTD. 1949 Badge
  ctx.fillStyle = '#1E1410';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('ESTD.', 1420, 118);
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('1949', 1418, 152);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.94);
}
