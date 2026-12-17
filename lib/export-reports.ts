import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ErpState, UserAccount } from './erp-types';
import { computeAnalyticsSummary, formatRupiah, getRoleLabel } from './erp-storage';

function getTodayDateString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getFormattedIndonesianDate(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function buildKopExcelRows(state: ErpState, currentUser: UserAccount, reportTitle: string): (string | number)[][] {
  const { kopLaporan } = state;
  const printDate = getFormattedIndonesianDate();
  return [
    [kopLaporan.companyName.toUpperCase()],
    [kopLaporan.tagline],
    [`Alamat: ${kopLaporan.address}`],
    [`Telp/WA: ${kopLaporan.phone} | Email: ${kopLaporan.email} | Web: ${kopLaporan.website}`],
    [kopLaporan.npwp ? `NPWP: ${kopLaporan.npwp} | Dicetak: ${printDate} oleh ${currentUser.name} (${getRoleLabel(currentUser.role)})` : `Dicetak: ${printDate} oleh ${currentUser.name} (${getRoleLabel(currentUser.role)})`],
    [],
    [reportTitle],
    [],
  ];
}

export function exportErpToExcel(state: ErpState, currentUser: UserAccount): string {
  const wb = XLSX.utils.book_new();
  const analytics = computeAnalyticsSummary(state);
  const dateStr = getTodayDateString();
  const fileName = `lvaraerpmanufacturing-laporan-${dateStr}.xlsx`;

  // Sheet 1: Work_Orders
  const woRows = [
    ...buildKopExcelRows(state, currentUser, 'LAPORAN WORK ORDER & PRODUKSI'),
    [
      'No. WO',
      'SKU',
      'Produk',
      'Lini',
      'Status',
      'Target Qty',
      'Aktual Output',
      'Reject Qty',
      'PIC Operator',
      'Jadwal Mulai',
      'Tenggat',
      'Biaya Standar/Unit (Rp)',
      'Biaya Aktual/Unit (Rp)',
      'Approval Scrap',
    ],
    ...state.workOrders.map((wo) => [
      wo.woNumber,
      wo.sku,
      wo.productName,
      wo.line,
      wo.status,
      wo.targetQty,
      wo.actualQty,
      wo.rejectQty,
      wo.pic,
      wo.scheduledDate,
      wo.dueDate,
      wo.standardCostPerUnit,
      wo.actualCostPerUnit,
      wo.scrapApproved ? 'Disetujui' : 'Menunggu Super Admin',
    ]),
  ];
  const wsWo = XLSX.utils.aoa_to_sheet(woRows);
  wsWo['!cols'] = [
    { wch: 16 },
    { wch: 14 },
    { wch: 28 },
    { wch: 10 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 12 },
    { wch: 18 },
    { wch: 13 },
    { wch: 13 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsWo, 'Work_Orders');

  // Sheet 2: Bill_of_Materials
  const bomRows: (string | number)[][] = [
    ...buildKopExcelRows(state, currentUser, 'MASTER BILL OF MATERIALS (BOM)'),
    [
      'SKU Produk',
      'Nama Produk Jadi',
      'Ukuran Batch',
      'Kode Material',
      'Nama Bahan Baku',
      'Qty / Unit',
      'Satuan',
      'Harga Satuan (Rp)',
      'Biaya Tenaga Kerja/Batch (Rp)',
      'Overhead/Batch (Rp)',
    ],
  ];
  state.boms.forEach((bom) => {
    bom.materials.forEach((mat) => {
      bomRows.push([
        bom.sku,
        bom.productName,
        bom.batchSize,
        mat.code,
        mat.name,
        mat.qtyPerUnit,
        mat.unit,
        mat.unitCost,
        bom.laborCostPerBatch,
        bom.overheadCostPerBatch,
      ]);
    });
  });
  const wsBom = XLSX.utils.aoa_to_sheet(bomRows);
  wsBom['!cols'] = [
    { wch: 14 },
    { wch: 28 },
    { wch: 14 },
    { wch: 14 },
    { wch: 30 },
    { wch: 12 },
    { wch: 10 },
    { wch: 18 },
    { wch: 24 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsBom, 'Bill_of_Materials');

  // Sheet 3: Analitik_OEE_Downtime
  const oeeRows: (string | number)[][] = [
    ...buildKopExcelRows(state, currentUser, 'ANALITIK OEE, KAPASITAS MESIN & LOG DOWNTIME'),
    ['RINGKASAN KPI PRODUKSI', 'NILAI'],
    ['OEE Score Gabungan (%)', `${analytics.oeeScore}%`],
    ['Availability (%)', `${analytics.avgAvailability}%`],
    ['Performance (%)', `${analytics.avgPerformance}%`],
    ['Quality (%)', `${analytics.avgQuality}%`],
    ['Total Output Produksi (unit)', analytics.totalOutput],
    ['First Pass Yield / QC Pass Rate (%)', `${analytics.qcPassRate}%`],
    ['Total Downtime Mesin (jam)', analytics.totalDowntimeHours],
    ['Tingkat Scrap / Reject (%)', `${analytics.scrapRate}%`],
    ['Work Order Aktif (WIP)', analytics.activeWipCount],
    [],
    ['STATUS & OEE PER MESIN'],
    [
      'Kode Mesin',
      'Nama Mesin',
      'Lini',
      'Status',
      'Utilisasi (%)',
      'Availability (%)',
      'Performance (%)',
      'Quality (%)',
      'WO Aktif',
    ],
    ...state.machines.map((m) => [
      m.code,
      m.name,
      m.line,
      m.status,
      m.capacityUtilization,
      m.availabilityPct,
      m.performancePct,
      m.qualityPct,
      m.currentWo || '-',
    ]),
    [],
    ['LOG DOWNTIME MESIN'],
    ['Waktu', 'Mesin', 'Lini', 'Kategori Kendala', 'Durasi (Jam)', 'Pelapor', 'Keterangan'],
    ...state.downtimeLogs.map((d) => [
      d.loggedAt,
      d.machineName,
      d.line,
      d.category,
      d.durationHours,
      d.reportedBy,
      d.description,
    ]),
  ];
  const wsOee = XLSX.utils.aoa_to_sheet(oeeRows);
  wsOee['!cols'] = [
    { wch: 22 },
    { wch: 34 },
    { wch: 10 },
    { wch: 18 },
    { wch: 14 },
    { wch: 16 },
    { wch: 36 },
    { wch: 14 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsOee, 'Analitik_OEE_Downtime');

  // Sheet 4: Laporan_QC
  const qcRows = [
    ...buildKopExcelRows(state, currentUser, 'LAPORAN INSPEKSI QUALITY CONTROL (QC)'),
    [
      'No. Lot',
      'No. WO',
      'Produk',
      'Lini',
      'Sampel',
      'Lulus (Pass)',
      'Gagal (Fail)',
      'Status QC',
      'Inspektor',
      'Catatan Temuan',
      'Waktu Inspeksi',
    ],
    ...state.qcLogs.map((q) => [
      q.lotNumber,
      q.woNumber,
      q.productName,
      q.line,
      q.sampleQty,
      q.passedQty,
      q.failedQty,
      q.status,
      q.inspector,
      q.defectReason,
      q.inspectedAt,
    ]),
  ];
  const wsQc = XLSX.utils.aoa_to_sheet(qcRows);
  wsQc['!cols'] = [
    { wch: 16 },
    { wch: 16 },
    { wch: 26 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 18 },
    { wch: 36 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsQc, 'Laporan_QC');

  // Sheet 5: Audit_Log (Super Admin Only)
  if (currentUser.role === 'super_admin') {
    const auditRows = [
      ...buildKopExcelRows(state, currentUser, 'AUDIT LOG AKTIVITAS SISTEM (KHUSUS SUPER ADMIN)'),
      ['Waktu', 'Nama User', 'Email', 'Role', 'Aksi', 'Target', 'Detail Perubahan'],
      ...state.auditLog.map((a) => [
        a.timestamp,
        a.actorName,
        a.actorEmail,
        getRoleLabel(a.actorRole),
        a.action,
        a.target,
        a.detail,
      ]),
    ];
    const wsAudit = XLSX.utils.aoa_to_sheet(auditRows);
    wsAudit['!cols'] = [
      { wch: 20 },
      { wch: 20 },
      { wch: 30 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
      { wch: 48 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAudit, 'Audit_Log');
  }

  XLSX.writeFile(wb, fileName);
  return fileName;
}

export function exportErpToPdf(state: ErpState, currentUser: UserAccount): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const { kopLaporan } = state;
  const analytics = computeAnalyticsSummary(state);
  const dateStr = getTodayDateString();
  const formattedDate = getFormattedIndonesianDate();
  const fileName = `lvaraerpmanufacturing-laporan-${dateStr}.pdf`;

  let cursorY = 14;
  let textStartX = marginX;

  // Custom Kop Logo if uploaded
  if (kopLaporan.logoBase64 && kopLaporan.logoBase64.startsWith('data:image/')) {
    try {
      const mimeMatch = kopLaporan.logoBase64.match(/^data:image\/(png|jpeg|jpg|webp)/i);
      const format = mimeMatch ? mimeMatch[1].toUpperCase().replace('JPG', 'JPEG') : 'PNG';
      if (format === 'PNG' || format === 'JPEG') {
        doc.addImage(kopLaporan.logoBase64, format, marginX, cursorY - 2, 22, 22, undefined, 'FAST');
        textStartX = marginX + 26;
      }
    } catch {
      // Skip logo if unsupported format
    }
  }

  // Kop Surat Text
  doc.setTextColor(28, 25, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(kopLaporan.companyName.toUpperCase(), textStartX, cursorY + 3);

  doc.setTextColor(180, 83, 9); // Industrial Copper #B45309
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(kopLaporan.tagline, textStartX, cursorY + 8);

  doc.setTextColor(87, 83, 78);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const addrLines = doc.splitTextToSize(kopLaporan.address, pageWidth - textStartX - marginX);
  doc.text(addrLines, textStartX, cursorY + 12.5);
  const afterAddrY = cursorY + 12.5 + addrLines.length * 3.5;

  const contactLine = [
    kopLaporan.phone ? `Telp: ${kopLaporan.phone}` : '',
    kopLaporan.email ? `Email: ${kopLaporan.email}` : '',
    kopLaporan.website ? `Web: ${kopLaporan.website}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(contactLine, textStartX, afterAddrY);

  let headerBottomY = afterAddrY + 3.5;
  if (kopLaporan.npwp) {
    doc.text(`NPWP: ${kopLaporan.npwp}`, textStartX, headerBottomY);
    headerBottomY += 3.5;
  }

  const dividerY = Math.max(headerBottomY + 2, cursorY + 23);
  // Double Divider (#1C1917 thick + #B45309 thin)
  doc.setDrawColor(28, 25, 23);
  doc.setLineWidth(0.9);
  doc.line(marginX, dividerY, pageWidth - marginX, dividerY);
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.4);
  doc.line(marginX, dividerY + 1.4, pageWidth - marginX, dividerY + 1.4);

  // Report Title
  cursorY = dividerY + 8;
  doc.setTextColor(28, 25, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LAPORAN PRODUKSI, OEE & QUALITY CONTROL', marginX, cursorY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(87, 83, 78);
  doc.text(
    `Tanggal Cetak: ${formattedDate}   |   Pencetak: ${currentUser.name} (${getRoleLabel(currentUser.role)})`,
    marginX,
    cursorY + 4.5
  );

  cursorY += 9;

  // Section 1: KPI Summary Table
  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [['OEE Score', 'Total Output', 'QC Pass Rate', 'Downtime Total', 'Scrap Rate', 'WIP Aktif']],
    body: [
      [
        `${analytics.oeeScore}%`,
        `${analytics.totalOutput.toLocaleString('id-ID')} unit`,
        `${analytics.qcPassRate}%`,
        `${analytics.totalDowntimeHours} jam`,
        `${analytics.scrapRate}%`,
        `${analytics.activeWipCount} WO`,
      ],
    ],
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 9, fontStyle: 'bold', textColor: [28, 25, 23], halign: 'center' },
    theme: 'grid',
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Section 2: Work Orders Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(28, 25, 23);
  doc.text('1. Daftar Work Order & Realisasi Produksi', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: marginX, right: marginX },
    head: [['No. WO', 'Produk', 'Lini', 'Status', 'Target', 'Aktual', 'Reject', 'PIC']],
    body: state.workOrders.map((w) => [
      w.woNumber,
      w.productName,
      w.line,
      w.status,
      w.targetQty.toLocaleString('id-ID'),
      w.actualQty.toLocaleString('id-ID'),
      w.rejectQty.toLocaleString('id-ID'),
      w.pic,
    ]),
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [28, 25, 23] },
    alternateRowStyles: { fillColor: [254, 243, 199] },
    theme: 'striped',
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Section 3: Quality Control & Cost Variance
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(28, 25, 23);
  doc.text('2. Inspeksi Quality Control (QC) & Log Downtime', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: marginX, right: marginX },
    head: [['Lot', 'No. WO', 'Produk', 'Sampel', 'Pass', 'Fail', 'Status', 'Inspektor']],
    body: state.qcLogs.map((q) => [
      q.lotNumber,
      q.woNumber,
      q.productName,
      q.sampleQty,
      q.passedQty,
      q.failedQty,
      q.status,
      q.inspector,
    ]),
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [28, 25, 23] },
    alternateRowStyles: { fillColor: [254, 243, 199] },
    theme: 'striped',
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Cost Variance summary table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('3. Ringkasan Varians Biaya Produksi (Standar vs Aktual)', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: marginX, right: marginX },
    head: [['Komponen Biaya', 'Biaya Standar', 'Biaya Aktual', 'Selisih (Variance)', 'Status']],
    body: analytics.costVariance.map((c) => [
      c.category,
      formatRupiah(c.standardCost),
      formatRupiah(c.actualCost),
      `${c.variance > 0 ? '+' : ''}${formatRupiah(c.variance)} (${c.variancePct}%)`,
      c.variance <= 0 ? 'Efisien' : 'Over Budget',
    ]),
    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [28, 25, 23] },
    theme: 'grid',
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  // Ensure enough space for signature block
  if (cursorY + 34 > pageHeight - 16) {
    doc.addPage();
    cursorY = 20;
  }

  // Signature block bottom right
  const sigX = pageWidth - marginX - 62;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(28, 25, 23);
  doc.text(`${kopLaporan.city || 'Bekasi'}, ${formattedDate}`, sigX, cursorY);
  doc.text(kopLaporan.signerTitle || 'Plant / Production Manager', sigX, cursorY + 5);

  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.3);
  doc.line(sigX, cursorY + 22, sigX + 58, cursorY + 22);

  doc.setFont('helvetica', 'bold');
  doc.text(kopLaporan.signerName || currentUser.name, sigX, cursorY + 27);

  // Page footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text(
      `LvaraERPmanufacturing — Dicetak oleh ${currentUser.name} [${getRoleLabel(currentUser.role)}] (${currentUser.email})`,
      marginX,
      pageHeight - 8
    );
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8,
      { align: 'right' }
    );
  }

  doc.save(fileName);
  return fileName;
}
