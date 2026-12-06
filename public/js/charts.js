/* ==========================================================================
   MacroTerminal — Canvas Institutional Visuals (Vanilla JS - ES Modules)
   Renderiza os gráficos de Gamma/Delta/Charm/Vanna, Dashboard do Laptop,
   Heatmap de Opções e Painel do AI Analyst com alta nitidez (HiDPI).
   ========================================================================== */

export function setupHiDPI(canvas) {
  if (!canvas) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.width;
  const h = canvas.height;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}

// 1. Gráficos horizontais de exposição de gregas (Gamma, Delta, Charm, Vanna)
export function drawGreekProfile(canvasId, positiveColor, negativeColor, seedOffset) {
  const setup = setupHiDPI(document.getElementById(canvasId));
  if (!setup) return;
  const { ctx, w, h } = setup;

  ctx.fillStyle = '#071122';
  ctx.fillRect(0, 0, w, h);

  // Grid vertical
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 25; x < w; x += 35) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.lineTo(x, h - 6);
    ctx.stroke();
  }

  const midX = w * 0.52;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(midX, 6);
  ctx.lineTo(midX, h - 6);
  ctx.stroke();

  const rows = 15;
  const rowH = (h - 20) / rows;

  for (let i = 0; i < rows; i++) {
    const y = 10 + i * rowH;
    const wave = Math.sin((i + seedOffset) * 0.72) * 0.65 + Math.cos((i + seedOffset) * 1.4) * 0.35;
    const barLen = Math.abs(wave) * (w * 0.38) + 8;

    if (wave >= 0) {
      const grad = ctx.createLinearGradient(midX, 0, midX + barLen, 0);
      grad.addColorStop(0, positiveColor);
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.fillRect(midX + 1, y + 1.5, barLen, rowH - 3.5);
    } else {
      const grad = ctx.createLinearGradient(midX - barLen, 0, midX, 0);
      grad.addColorStop(0, '#ffd08a');
      grad.addColorStop(1, negativeColor);
      ctx.fillStyle = grad;
      ctx.fillRect(midX - barLen - 1, y + 1.5, barLen, rowH - 3.5);
    }
  }

  // Linha de preço atual (Spot)
  const spotY = h * (0.42 + (seedOffset % 3) * 0.08);
  ctx.strokeStyle = '#38bdf8';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(6, spotY);
  ctx.lineTo(w - 6, spotY);
  ctx.stroke();
  ctx.setLineDash([]);
}

// 2. Dashboard completo dentro do Laptop
export function drawLaptopDashboard() {
  const setup = setupHiDPI(document.getElementById('canvas-laptop-dashboard'));
  if (!setup) return;
  const { ctx, w, h } = setup;

  ctx.fillStyle = '#050a14';
  ctx.fillRect(0, 0, w, h);

  function panelBox(x, y, pw, ph, title) {
    ctx.fillStyle = '#0b1426';
    ctx.strokeStyle = 'rgba(56, 152, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.fillRect(x, y, pw, ph);
    ctx.strokeRect(x, y, pw, ph);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 8px "JetBrains Mono", monospace';
    ctx.fillText(title, x + 7, y + 13);
  }

  // Painel 1 (Topo Esquerdo): GEX Profile
  panelBox(8, 8, 175, 145, 'NET GAMMA (GEX)');
  const mid1 = 96;
  for (let i = 0; i < 14; i++) {
    const y = 22 + i * 8.5;
    const val = Math.sin(i * 0.65) * 58 + Math.cos(i * 1.1) * 18;
    ctx.fillStyle = val >= 0 ? '#1ea7ff' : '#f59e0b';
    if (val >= 0) ctx.fillRect(mid1, y, val, 5);
    else ctx.fillRect(mid1 + val, y, -val, 5);
  }

  // Painel 2 (Topo Centro): Candlesticks + Gamma Flip
  panelBox(191, 8, 225, 145, 'SPX • PRICE + GAMMA FLIP');
  ctx.strokeStyle = 'rgba(148,163,184,0.09)';
  for (let gy = 30; gy < 145; gy += 22) {
    ctx.beginPath();
    ctx.moveTo(196, gy);
    ctx.lineTo(410, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(196, 95);
  ctx.lineTo(410, 95);
  ctx.stroke();
  ctx.setLineDash([]);

  let prevClose = 112;
  for (let c = 0; c < 28; c++) {
    const cx = 202 + c * 7.2;
    const delta = Math.sin(c * 0.45) * 7 + (c > 12 ? -1.4 : 0.3);
    const open = prevClose;
    const close = Math.max(32, Math.min(136, open + delta));
    const high = Math.min(open, close) - 3 - (c % 4);
    const low = Math.max(open, close) + 3 + (c % 3);
    const bullish = close < open;
    ctx.strokeStyle = bullish ? '#22c55e' : '#f97316';
    ctx.fillStyle = bullish ? '#22c55e' : '#f97316';
    ctx.beginPath();
    ctx.moveTo(cx + 2, high);
    ctx.lineTo(cx + 2, low);
    ctx.stroke();
    ctx.fillRect(cx, Math.min(open, close), 4, Math.max(2, Math.abs(close - open)));
    prevClose = close;
  }

  // Painel 3 (Topo Direito): Sentiment / News Feed
  panelBox(424, 8, 128, 145, 'GLOBAL SENTIMENT');
  const metrics = [
    { label: 'VIX', val: '14.82', diff: '-3.1%', color: '#22c55e' },
    { label: 'US10Y', val: '4.18%', diff: '-0.8%', color: '#22c55e' },
    { label: 'DXY', val: '103.4', diff: '+0.2%', color: '#f59e0b' },
    { label: 'PC RATIO', val: '0.78', diff: 'BULL', color: '#38bdf8' },
    { label: 'GARCH IV', val: '16.1%', diff: 'LOW', color: '#38bdf8' },
  ];
  metrics.forEach((m, idx) => {
    const y = 32 + idx * 22;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillText(m.label, 432, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.val, 476, y);
    ctx.fillStyle = m.color;
    ctx.fillText(m.diff, 514, y);
  });

  // Painel 4 (Base Esquerda): Dealer Liquidity Bars
  panelBox(8, 161, 260, 145, 'DEALER OPTIMAL LEVEL & SKEW');
  for (let i = 0; i < 24; i++) {
    const bx = 18 + i * 10;
    const bh = 22 + Math.abs(Math.sin(i * 0.42)) * 84;
    const isCall = i > 11;
    const grad = ctx.createLinearGradient(0, 294 - bh, 0, 294);
    grad.addColorStop(0, isCall ? '#38bdf8' : '#f59e0b');
    grad.addColorStop(1, isCall ? 'rgba(14,118,253,0.18)' : 'rgba(245,158,11,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(bx, 294 - bh, 6.5, bh);
  }

  // Painel 5 (Base Direita): Volatility Curve + Vanna Flow
  panelBox(276, 161, 276, 145, 'MARKOV MOMENTUM & VOLATILITY CONTEXT');
  const areaGrad = ctx.createLinearGradient(0, 185, 0, 295);
  areaGrad.addColorStop(0, 'rgba(30, 167, 255, 0.42)');
  areaGrad.addColorStop(1, 'rgba(30, 167, 255, 0.02)');
  ctx.beginPath();
  ctx.moveTo(286, 292);
  for (let x = 0; x <= 254; x += 6) {
    const py = 248 - Math.sin(x * 0.035) * 32 - x * 0.14;
    ctx.lineTo(286 + x, py);
  }
  ctx.lineTo(540, 292);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  ctx.beginPath();
  for (let x = 0; x <= 254; x += 6) {
    const py = 248 - Math.sin(x * 0.035) * 32 - x * 0.14;
    if (x === 0) ctx.moveTo(286 + x, py);
    else ctx.lineTo(286 + x, py);
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// 3. Heatmap de Fluxo das Opções (Bottom-Left)
export function drawOptionsHeatmap() {
  const setup = setupHiDPI(document.getElementById('canvas-heatmap'));
  if (!setup) return;
  const { ctx, w, h } = setup;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#04122b');
  bg.addColorStop(0.5, '#071a38');
  bg.addColorStop(1, '#040b18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const bands = [
    { y: 42, height: 14, color: 'rgba(14, 165, 233, 0.24)' },
    { y: 78, height: 20, color: 'rgba(56, 189, 248, 0.35)' },
    { y: 122, height: 10, color: 'rgba(249, 115, 22, 0.25)' },
    { y: 148, height: 22, color: 'rgba(245, 158, 11, 0.65)' },
    { y: 174, height: 14, color: 'rgba(234, 88, 12, 0.45)' },
    { y: 208, height: 18, color: 'rgba(245, 158, 11, 0.30)' },
    { y: 240, height: 12, color: 'rgba(14, 165, 233, 0.25)' },
  ];

  bands.forEach((b) => {
    const grad = ctx.createLinearGradient(0, b.y, w, b.y);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.12, b.color);
    grad.addColorStop(0.85, b.color);
    grad.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, b.y, w, b.height);
  });

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 45; x < w; x += 65) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h - 22);
    ctx.stroke();
  }

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const pts = [];
  for (let x = 14; x <= w - 35; x += 8) {
    const norm = x / w;
    const py =
      165 -
      Math.sin(norm * Math.PI * 2.7) * 28 -
      Math.cos(norm * Math.PI * 6.2) * 10 -
      (norm > 0.55 ? (norm - 0.55) * 95 : 0);
    pts.push({ x, y: py });
    if (x === 14) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();
  ctx.restore();

  [16, 31, 46].forEach((idx) => {
    const p = pts[idx];
    if (!p) return;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ['09:30', '10:15', '11:00', '11:45', '12:30', '13:15', '14:00'].forEach((label, i) => {
    ctx.fillText(label, 24 + i * 70, h - 8);
  });
}

// 4. Gráfico do AI Analyst (Bottom-Right)
export function drawAiAnalystChart() {
  const setup = setupHiDPI(document.getElementById('canvas-ai-analyst'));
  if (!setup) return;
  const { ctx, w, h } = setup;

  ctx.fillStyle = '#060f20';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  for (let y = 30; y < h - 25; y += 35) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(w - 10, y);
    ctx.stroke();
  }

  const zeroY = h * 0.62;
  const pivotX = w * 0.42;

  const negGrad = ctx.createLinearGradient(0, zeroY, 0, h - 30);
  negGrad.addColorStop(0, 'rgba(245, 158, 11, 0.48)');
  negGrad.addColorStop(1, 'rgba(245, 158, 11, 0.08)');
  ctx.beginPath();
  ctx.moveTo(14, zeroY);
  ctx.lineTo(14, zeroY + 34);
  ctx.lineTo(pivotX, zeroY);
  ctx.closePath();
  ctx.fillStyle = negGrad;
  ctx.fill();

  const posGrad = ctx.createLinearGradient(0, 26, 0, zeroY);
  posGrad.addColorStop(0, 'rgba(30, 167, 255, 0.55)');
  posGrad.addColorStop(1, 'rgba(14, 118, 253, 0.08)');
  ctx.beginPath();
  ctx.moveTo(pivotX, zeroY);
  ctx.lineTo(w - 14, 34);
  ctx.lineTo(w - 14, zeroY);
  ctx.closePath();
  ctx.fillStyle = posGrad;
  ctx.fill();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(14, zeroY + 34);
  ctx.lineTo(pivotX, zeroY);
  ctx.lineTo(w - 14, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, zeroY);
  ctx.lineTo(w - 10, zeroY);
  ctx.stroke();

  const markers = [
    { x: w * 0.28, label: 'SL 5883', color: '#f59e0b' },
    { x: pivotX, label: 'ENTRY', color: '#e2e8f0' },
    { x: w * 0.78, label: 'TP 5922', color: '#38bdf8' },
  ];
  markers.forEach((m) => {
    ctx.strokeStyle = m.color;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(m.x, 22);
    ctx.lineTo(m.x, h - 24);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = m.color;
    ctx.font = '700 8px "JetBrains Mono", monospace';
    ctx.fillText(m.label, m.x - 16, 16);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 8px "JetBrains Mono", monospace';
  ctx.fillText('5870', 14, h - 8);
  ctx.fillText('5895', pivotX - 10, h - 8);
  ctx.fillText('5930', w - 38, h - 8);
}

// 5. Relógio ao vivo no terminal do Laptop
export function startTerminalClock() {
  const el = document.getElementById('terminal-clock');
  if (!el) return;

  function update() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    el.textContent = `${hh}:${mm}:${ss}`;
  }

  update();
  setInterval(update, 1000);
}

export function initCharts() {
  drawGreekProfile('canvas-greek-1', '#1ea7ff', '#f59e0b', 1);
  drawGreekProfile('canvas-greek-2', '#38bdf8', '#fb923c', 4);
  drawGreekProfile('canvas-greek-3', '#60a5fa', '#f59e0b', 7);
  drawGreekProfile('canvas-greek-4', '#0ea5e9', '#f97316', 10);
  drawLaptopDashboard();
  drawOptionsHeatmap();
  drawAiAnalystChart();
  startTerminalClock();
}
