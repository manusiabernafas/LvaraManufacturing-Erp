import { AppTab, ErpState, UserAccount } from './erp-types';
import { computeAnalyticsSummary, formatRupiah } from './erp-storage';

export type ScreenshotKey = Exclude<AppTab, 'tampilan-asset'>;

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawMicroGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step = 20
) {
  ctx.fillStyle = '#F8F7F4';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
}

function drawPixelGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const u = size / 16;
  const px = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + gx * u, y + gy * u, gw * u, gh * u);
  };
  px(0, 0, 16, 16, '#1C1917');
  px(1, 1, 14, 14, '#FEF3C7');
  px(6, 2, 4, 2, '#1C1917');
  px(6, 12, 4, 2, '#1C1917');
  px(2, 6, 2, 4, '#1C1917');
  px(12, 6, 2, 4, '#1C1917');
  px(3, 3, 2, 2, '#1C1917');
  px(11, 3, 2, 2, '#1C1917');
  px(3, 11, 2, 2, '#1C1917');
  px(11, 11, 2, 2, '#1C1917');
  px(4, 4, 8, 8, '#B45309');
  px(5, 5, 6, 6, '#FBBF24');
  px(6, 6, 4, 4, '#1C1917');
  px(7, 7, 2, 2, '#FEF3C7');
}

export function downloadLogo1x1Png(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const u = 1024 / 64;
  const px = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(gx * u, gy * u, gw * u, gh * u);
  };

  px(0, 0, 64, 64, '#1C1917');
  px(3, 3, 58, 58, '#FEF3C7');
  px(26, 8, 12, 6, '#1C1917');
  px(26, 50, 12, 6, '#1C1917');
  px(8, 26, 6, 12, '#1C1917');
  px(50, 26, 6, 12, '#1C1917');
  px(13, 13, 7, 7, '#1C1917');
  px(44, 13, 7, 7, '#1C1917');
  px(13, 44, 7, 7, '#1C1917');
  px(44, 44, 7, 7, '#1C1917');
  px(14, 14, 36, 36, '#1C1917');
  px(16, 16, 32, 32, '#B45309');
  px(20, 20, 24, 24, '#1C1917');
  px(22, 24, 20, 16, '#FBBF24');
  px(20, 28, 2, 8, '#FBBF24');
  px(42, 28, 2, 8, '#FBBF24');
  px(25, 28, 4, 4, '#1C1917');
  px(35, 28, 4, 4, '#1C1917');
  px(28, 35, 8, 2, '#1C1917');
  px(26, 33, 2, 2, '#1C1917');
  px(36, 33, 2, 2, '#1C1917');

  triggerDownload(canvas.toDataURL('image/png'), 'lvaraerpmanufacturing-logo-1x1-1024px.png');
}

export function downloadThumbnail1920x720Png(): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawMicroGrid(ctx, 1920, 720, 24);

  // Brass clouds & hills
  ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.fillRect(1320, 52, 88, 16);
  ctx.fillRect(1342, 36, 44, 16);
  ctx.fillRect(1710, 84, 110, 16);
  ctx.fillRect(1736, 68, 58, 16);

  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(0, 470, 280, 90);
  ctx.fillRect(55, 440, 160, 35);
  ctx.fillRect(1580, 465, 340, 95);
  ctx.fillRect(1650, 432, 200, 36);

  // Stepped divider
  const steps = [
    [0, 510, 240],
    [240, 492, 180],
    [420, 474, 240],
    [660, 492, 260],
    [920, 510, 240],
    [1160, 492, 240],
    [1400, 474, 240],
    [1640, 492, 280],
  ];
  ctx.fillStyle = '#1C1917';
  steps.forEach(([sx, sy, sw]) => ctx.fillRect(sx, sy, sw, 720 - sy));
  ctx.fillStyle = '#B45309';
  steps.forEach(([sx, sy, sw]) => ctx.fillRect(sx, sy + 10, sw, 720 - sy));

  // Brand lockup left
  drawPixelGear(ctx, 88, 64, 72);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('LvaraERPmanufacturing', 180, 98);
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('ERP Manufaktur & Produksi Berbasis PWA (Offline-First)', 180, 128);

  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 62px monospace';
  ctx.fillText('Produksi presisi.', 88, 212);
  ctx.fillStyle = '#B45309';
  ctx.fillText('Pabrik terkendali.', 88, 280);

  ctx.fillStyle = '#57534E';
  ctx.font = '21px sans-serif';
  ctx.fillText('Kendali Work Order, BOM, Analitik OEE, QC & Downtime, hingga', 88, 330);
  ctx.fillText('Export Laporan PDF & Excel dengan Kop Surat & Logo Perusahaan.', 88, 360);

  // AI Bar
  drawRoundedRect(ctx, 88, 392, 760, 62, 14, '#FFFFFF', '#B45309', 3);
  ctx.fillStyle = '#57534E';
  ctx.font = '18px sans-serif';
  ctx.fillText('AI Planner: "Buat Work Order 500 pcs Botol Kaca di Lini B..."', 112, 429);
  drawRoundedRect(ctx, 696, 402, 140, 42, 10, '#B45309');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Buat Draf WO', 715, 428);

  // 6 Right Feature Cards
  const rightCards = [
    ['AI', 'AI Work Order Assistant', 'Buat draf WO, kebutuhan bahan baku &', 'lini mesin otomatis dari perintah teks.', '#FFFFFF'],
    ['OEE', 'Analitik OEE & Pareto', '6 KPI utama, grafik Target vs Aktual,', 'OEE Breakdown, Pareto & Cost Variance.', '#FFFFFF'],
    ['BOM', 'Work Order, BOM & QC', 'Pelacakan batch produksi, resep HPP,', 'inspeksi QC & approval scrap Super Admin.', '#FFFFFF'],
    ['PDF', 'Custom Kop & Export', 'Upload logo perusahaan, atur NPWP &', 'TTD, export Excel 5-sheet & PDF resmi.', '#FFFFFF'],
    ['2X', 'Role Admin & Super Admin', 'Role switcher cepat, Audit Log lengkap,', 'kontrol hapus master & reset data demo.', '#FEF3C7'],
    ['PWA', 'Installable & Offline', 'Pasang di Android, iOS & Desktop dengan', 'penyimpanan lokal otomatis.', '#FEF3C7'],
  ];

  rightCards.forEach(([tag, title, l1, l2, bg], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = 940 + col * 454;
    const cy = 64 + row * 136;
    drawRoundedRect(ctx, cx, cy, 430, 118, 12, bg, '#1C1917', 3);
    drawRoundedRect(ctx, cx + 18, cy + 20, 44, 44, 6, bg === '#FFFFFF' ? '#FEF3C7' : '#FFFFFF', '#1C1917', 2);
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(tag, cx + 26, cy + 48);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(title, cx + 76, cy + 40);
    ctx.fillStyle = '#57534E';
    ctx.font = '15px sans-serif';
    ctx.fillText(l1, cx + 76, cy + 68);
    ctx.fillText(l2, cx + 76, cy + 90);
  });

  // Bottom Copper 3-Col Feature Strip
  const bottomStrip = [
    ['01. Real-Time OEE & Downtime', 'Availability × Performance × Quality & Pareto Kendala', 'Lini A · Lini B · Lini C Terintegrasi'],
    ['02. Produksi & Cost Variance', 'Bandingkan HPP Standar BOM vs Biaya Aktual Batch', 'Bahan Baku · Tenaga Kerja · Overhead'],
    ['03. Laporan Berkop Resmi', 'Export .xlsx (5 Sheet) & .pdf berlogo Base64 + TTD', 'Siap Cetak untuk Audit & Manajemen'],
  ];
  bottomStrip.forEach(([t, d, s], i) => {
    const bx = 88 + i * 598;
    const by = 558;
    drawRoundedRect(ctx, bx, by, 548, 116, 12, '#FEF3C7', '#1C1917', 3);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 23px monospace';
    ctx.fillText(t, bx + 24, by + 40);
    ctx.fillStyle = '#57534E';
    ctx.font = '16px sans-serif';
    ctx.fillText(d, bx + 24, by + 70);
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(s, bx + 24, by + 96);
  });

  triggerDownload(
    canvas.toDataURL('image/png'),
    'lvaraerpmanufacturing-thumbnail-1920x720.png'
  );
}

export function downloadViewScreenshotPng(
  view: ScreenshotKey,
  state: ErpState,
  currentUser: UserAccount
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const analytics = computeAnalyticsSummary(state);
  drawMicroGrid(ctx, 1440, 900, 20);

  // Top Navbar Chrome
  ctx.fillStyle = '#F8F7F4';
  ctx.fillRect(0, 0, 1440, 64);
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(1440, 64);
  ctx.stroke();

  drawPixelGear(ctx, 32, 18, 28);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('LvaraERPmanufacturing', 70, 39);

  const navLabels: [ScreenshotKey, string][] = [
    ['beranda', 'Beranda'],
    ['analitik', 'Analitik'],
    ['work-order', 'Work Order'],
    ['bom', 'BOM'],
    ['qc-downtime', 'QC & Mesin'],
    ['kop-logo', 'Kop & Logo'],
    ['user-audit', 'User & Audit'],
  ];
  navLabels.forEach(([key, label], idx) => {
    const nx = 370 + idx * 102;
    if (key === view) {
      drawRoundedRect(ctx, nx - 8, 17, 94, 30, 6, '#B45309');
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.fillStyle = '#57534E';
    }
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(label, nx, 37);
  });

  drawRoundedRect(ctx, 1180, 18, 224, 28, 6, '#FEF3C7', '#1C1917', 1.5);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(
    `${currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'} · ONLINE`,
    1196,
    36
  );

  // Render View Specific Snapshot
  if (view === 'beranda') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Produksi presisi.', 720, 180);
    ctx.fillText('Pabrik terkendali.', 720, 240);
    ctx.fillStyle = '#57534E';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      'Pantau Work Order, BOM, OEE mesin, QC & Downtime, serta Export PDF/Excel berkop surat resmi.',
      720,
      284
    );

    drawRoundedRect(ctx, 320, 320, 800, 62, 16, '#FFFFFF', '#B45309', 2);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#57534E';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      'Ketik perintah, misal: Buat Work Order 500 pcs Botol Kaca di Lini B...',
      348,
      357
    );
    drawRoundedRect(ctx, 976, 330, 134, 42, 10, '#B45309');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Buat Draf WO', 996, 356);

    // Snapshot strip
    drawRoundedRect(ctx, 270, 412, 900, 56, 12, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(
      `OEE Pabrik: ${analytics.oeeScore}%   ·   WO Aktif: ${analytics.activeWipCount} batch   ·   QC Pass Rate: ${analytics.qcPassRate}%`,
      300,
      446
    );

    // Copper bottom section
    ctx.fillStyle = '#B45309';
    ctx.fillRect(0, 520, 1440, 380);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('Kendali Penuh Lantai Pabrik', 80, 576);

    const cards = [
      ['Analitik OEE & Pareto', 'Availability, Performance, Quality & Cost Variance.'],
      ['Work Order, BOM & QC', 'Perintah kerja produksi, resep HPP, & inspeksi QC.'],
      ['Custom Kop & Export', 'Unggah logo pabrik, NPWP, TTD & export PDF/Excel.'],
    ];
    cards.forEach(([title, desc], i) => {
      const cx = 80 + i * 435;
      drawRoundedRect(ctx, cx, 615, 405, 165, 14, '#FEF3C7', '#1C1917', 2.5);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(title, cx + 24, 665);
      ctx.fillStyle = '#57534E';
      ctx.font = '15px sans-serif';
      ctx.fillText(desc, cx + 24, 700);
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Buka Modul →', cx + 24, 745);
    });
  } else if (view === 'analitik') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Analitik Manufaktur & Produksi', 48, 118);

    const kpis = [
      ['OEE Score', `${analytics.oeeScore}%`],
      ['Total Output', `${analytics.totalOutput.toLocaleString('id-ID')}`],
      ['QC Pass Rate', `${analytics.qcPassRate}%`],
      ['Downtime', `${analytics.totalDowntimeHours} jam`],
      ['Scrap Rate', `${analytics.scrapRate}%`],
      ['WIP Aktif', `${analytics.activeWipCount} WO`],
    ];
    kpis.forEach(([lbl, val], i) => {
      const kx = 48 + i * 226;
      drawRoundedRect(ctx, kx, 145, 212, 108, 12, '#FFFFFF', '#1C1917', 1.5);
      ctx.fillStyle = '#57534E';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(lbl, kx + 16, 174);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(val, kx + 16, 222);
    });

    // Bar chart box
    drawRoundedRect(ctx, 48, 280, 780, 340, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Output Aktual vs Target Produksi', 72, 318);
    const maxV = Math.max(100, ...analytics.lineComparison.flatMap((l) => [l.target, l.actual]));
    analytics.lineComparison.forEach((l, idx) => {
      const gx = 150 + idx * 210;
      const th = (l.target / maxV) * 200;
      const ah = (l.actual / maxV) * 200;
      drawRoundedRect(ctx, gx, 550 - th, 44, th, 4, '#FBBF24', '#1C1917', 1.5);
      drawRoundedRect(ctx, gx + 54, 550 - ah, 44, ah, 4, '#B45309', '#1C1917', 1.5);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(l.line, gx + 28, 576);
    });

    // OEE Breakdown box
    drawRoundedRect(ctx, 852, 280, 540, 340, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Analisis OEE Breakdown', 876, 318);
    drawRoundedRect(ctx, 876, 340, 492, 68, 10, '#FEF3C7', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`OEE Gabungan: ${analytics.oeeScore}%`, 898, 383);

    const oeeBars = [
      ['Availability', analytics.avgAvailability, '#3B82F6'],
      ['Performance', analytics.avgPerformance, '#F59E0B'],
      ['Quality', analytics.avgQuality, '#10B981'],
    ] as const;
    oeeBars.forEach(([name, pct, col], i) => {
      const by = 434 + i * 58;
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`${name}: ${pct}%`, 876, by);
      drawRoundedRect(ctx, 876, by + 10, 492, 16, 8, '#F8F7F4', '#1C1917', 1);
      drawRoundedRect(ctx, 876, by + 10, Math.round((492 * pct) / 100), 16, 8, col);
    });

    // Bottom Cost Variance Summary
    drawRoundedRect(ctx, 48, 646, 1344, 210, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Cost Variance & Utilisasi Mesin', 72, 684);
    analytics.costVariance.forEach((c, i) => {
      const ry = 720 + i * 40;
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(c.category, 72, ry);
      ctx.fillStyle = '#57534E';
      ctx.font = '14px monospace';
      ctx.fillText(`Std: ${formatRupiah(c.standardCost)}`, 520, ry);
      ctx.fillText(`Akt: ${formatRupiah(c.actualCost)}`, 820, ry);
      ctx.fillStyle = c.variance <= 0 ? '#10B981' : '#EF4444';
      ctx.fillText(`Selisih: ${c.variancePct}%`, 1140, ry);
    });
  } else if (view === 'work-order') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Work Order & Jadwal Produksi', 48, 118);
    drawRoundedRect(ctx, 48, 150, 1344, 690, 14, '#FFFFFF', '#1C1917', 1.5);
    drawRoundedRect(ctx, 48, 150, 1344, 48, 10, '#FEF3C7', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('No. WO', 72, 180);
    ctx.fillText('Produk & SKU', 250, 180);
    ctx.fillText('Lini / PIC', 640, 180);
    ctx.fillText('Target', 880, 180);
    ctx.fillText('Aktual', 1020, 180);
    ctx.fillText('Status', 1180, 180);

    state.workOrders.slice(0, 7).forEach((wo, i) => {
      const ry = 235 + i * 82;
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(wo.woNumber, 72, ry);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(wo.productName, 250, ry);
      ctx.fillStyle = '#57534E';
      ctx.font = '13px sans-serif';
      ctx.fillText(`${wo.line} · ${wo.pic}`, 640, ry);
      ctx.font = 'bold 15px monospace';
      ctx.fillStyle = '#1C1917';
      ctx.fillText(wo.targetQty.toLocaleString('id-ID'), 880, ry);
      ctx.fillText(wo.actualQty.toLocaleString('id-ID'), 1020, ry);
      ctx.fillStyle = wo.status === 'Selesai' ? '#10B981' : '#B45309';
      ctx.fillText(wo.status, 1180, ry);
    });
  } else if (view === 'bom') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Bill of Materials (BOM) & Resep Produksi', 48, 118);
    state.boms.slice(0, 4).forEach((bom, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 48 + col * 684;
      const by = 152 + row * 345;
      drawRoundedRect(ctx, bx, by, 660, 320, 14, '#FFFFFF', '#1C1917', 1.5);
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`${bom.sku} · Batch ${bom.batchSize} ${bom.unit}`, bx + 24, by + 34);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(bom.productName, bx + 24, by + 66);
      bom.materials.forEach((m, mi) => {
        const my = by + 112 + mi * 40;
        ctx.fillStyle = '#1C1917';
        ctx.font = '14px sans-serif';
        ctx.fillText(`${m.code} — ${m.name}`, bx + 24, my);
        ctx.fillStyle = '#57534E';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(`${m.qtyPerUnit} ${m.unit} (${formatRupiah(m.unitCost)})`, bx + 380, my);
      });
    });
  } else if (view === 'qc-downtime') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Quality Control (QC) & Log Downtime Mesin', 48, 118);

    drawRoundedRect(ctx, 48, 150, 1344, 330, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Log Inspeksi Quality Control', 72, 190);
    state.qcLogs.slice(0, 4).forEach((q, i) => {
      const y = 235 + i * 56;
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(q.lotNumber, 72, y);
      ctx.fillStyle = '#1C1917';
      ctx.font = '14px sans-serif';
      ctx.fillText(`${q.productName} (${q.woNumber})`, 260, y);
      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`Pass: ${q.passedQty}/${q.sampleQty} (${q.status})`, 980, y);
    });

    drawRoundedRect(ctx, 48, 505, 1344, 330, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Log Downtime Mesin', 72, 545);
    state.downtimeLogs.slice(0, 4).forEach((d, i) => {
      const y = 590 + i * 56;
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(d.line, 72, y);
      ctx.fillStyle = '#1C1917';
      ctx.font = '14px sans-serif';
      ctx.fillText(`${d.category} — ${d.description}`, 190, y);
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`${d.durationHours} jam`, 1240, y);
    });
  } else if (view === 'kop-logo') {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Custom Kop Surat & Logo Laporan (PDF / Excel)', 48, 118);

    drawRoundedRect(ctx, 48, 150, 520, 690, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('Form Identitas Perusahaan', 72, 190);
    const fields = [
      ['Nama Perusahaan', state.kopLaporan.companyName],
      ['Tagline', state.kopLaporan.tagline],
      ['Alamat', state.kopLaporan.address.slice(0, 46)],
      ['Telepon / WA', state.kopLaporan.phone],
      ['Email & Web', `${state.kopLaporan.email}`],
      ['NPWP', state.kopLaporan.npwp],
      ['Penanggung Jawab', `${state.kopLaporan.signerName} (${state.kopLaporan.signerTitle})`],
    ];
    fields.forEach(([k, v], i) => {
      const y = 232 + i * 78;
      ctx.fillStyle = '#57534E';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(k, 72, y);
      drawRoundedRect(ctx, 72, y + 8, 472, 38, 8, '#F8F7F4', '#1C1917', 1);
      ctx.fillStyle = '#1C1917';
      ctx.font = '13px sans-serif';
      ctx.fillText(v, 84, y + 32);
    });

    // Right A4 Preview
    drawRoundedRect(ctx, 600, 150, 792, 690, 14, '#FFFFFF', '#1C1917', 2);
    drawPixelGear(ctx, 640, 185, 68);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(state.kopLaporan.companyName.toUpperCase(), 728, 212);
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(state.kopLaporan.tagline, 728, 236);
    ctx.fillStyle = '#57534E';
    ctx.font = '12px sans-serif';
    ctx.fillText(state.kopLaporan.address.slice(0, 74), 728, 258);
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(640, 280, 712, 4);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(640, 287, 712, 2);

    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('LAPORAN PRODUKSI, OEE & QUALITY CONTROL', 640, 326);
    drawRoundedRect(ctx, 640, 350, 712, 40, 4, '#B45309');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('No. WO          Produk                           Target          Aktual', 660, 375);

    state.workOrders.slice(0, 4).forEach((w, i) => {
      const y = 415 + i * 42;
      ctx.fillStyle = '#1C1917';
      ctx.font = '13px monospace';
      ctx.fillText(
        `${w.woNumber}   ${w.productName.slice(0, 26).padEnd(28, ' ')} ${String(w.targetQty).padStart(6, ' ')}          ${String(w.actualQty).padStart(6, ' ')}`,
        660,
        y
      );
    });

    ctx.fillStyle = '#1C1917';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${state.kopLaporan.city}, 18 Desember 2026`, 1080, 675);
    ctx.fillText(state.kopLaporan.signerTitle, 1080, 696);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(state.kopLaporan.signerName, 1080, 775);
  } else {
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('Manajemen User & Audit Log Sistem', 48, 118);

    drawRoundedRect(ctx, 48, 150, 1344, 280, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`Daftar Akun Terdaftar (${state.users.length})`, 72, 188);
    state.users.slice(0, 4).forEach((u, i) => {
      const y = 230 + i * 48;
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(u.name, 72, y);
      ctx.fillStyle = '#57534E';
      ctx.font = '13px monospace';
      ctx.fillText(u.email, 360, y);
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN', 860, y);
    });

    drawRoundedRect(ctx, 48, 456, 1344, 384, 14, '#FFFFFF', '#1C1917', 1.5);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`Audit Log Perubahan Data (${state.auditLog.length})`, 72, 494);
    state.auditLog.slice(0, 6).forEach((a, i) => {
      const y = 536 + i * 48;
      ctx.fillStyle = '#57534E';
      ctx.font = '12px monospace';
      ctx.fillText(a.timestamp, 72, y);
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(a.action, 290, y);
      ctx.fillStyle = '#57534E';
      ctx.font = '13px sans-serif';
      ctx.fillText(a.detail.slice(0, 80), 470, y);
    });
  }

  triggerDownload(
    canvas.toDataURL('image/png'),
    `lvaraerpmanufacturing-screenshot-${view}.png`
  );
}
