'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  X,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { AppTab, ErpState, UserAccount } from '@/lib/erp-types';
import { computeAnalyticsSummary } from '@/lib/erp-storage';
import {
  downloadLogo1x1Png,
  downloadThumbnail1920x720Png,
  downloadViewScreenshotPng,
  ScreenshotKey,
} from '@/lib/asset-canvas-renderer';
import { HeroSection } from './HeroSection';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { WorkOrderModule } from './WorkOrderModule';
import { BomModule } from './BomModule';
import { QcDowntimeModule } from './QcDowntimeModule';
import { KopSuratModule } from './KopSuratModule';
import { UserAuditModule } from './UserAuditModule';

interface TampilanAssetModuleProps {
  state: ErpState;
  currentUser: UserAccount;
  onNavigateTab?: (tab: AppTab) => void;
  onExportExcel?: () => void;
  onExportPdf?: () => void;
}

interface ViewSpec {
  id: ScreenshotKey;
  number: string;
  title: string;
  subtitle: string;
  features: string[];
}

const VIEW_SPECS: ViewSpec[] = [
  {
    id: 'beranda',
    number: '01',
    title: 'Beranda & AI Manufacturing Prompt Bar',
    subtitle: 'Hero micro-grid, maskot piksel robot, AI pembuat draf Work Order otomatis, dan 3 kartu fitur tembaga.',
    features: [
      'AI Work Order Assistant (Gemini + fallback offline)',
      'Stepped Pixel Divider & 3 Kartu Fitur #FEF3C7',
      'Ringkasan OEE & Export cepat Excel/PDF',
    ],
  },
  {
    id: 'analitik',
    number: '02',
    title: 'Analitik Manufaktur & Produksi (OEE & Pareto)',
    subtitle: '6 KPI utama, grafik SVG Output Aktual vs Target, OEE Breakdown, Pareto Downtime, Utilisasi Mesin, dan Cost Variance.',
    features: [
      '6 KPI Cards dengan angka tabular-nums',
      'Grafik SVG Target vs Aktual (Harian/Bulanan) & Pareto',
      'Perbandingan Biaya Standar vs Aktual per Batch',
    ],
  },
  {
    id: 'work-order',
    number: '03',
    title: 'Work Order & Jadwal Produksi',
    subtitle: 'Manajemen perintah kerja dari Terjadwal hingga Selesai beserta update progres dan approval scrap Super Admin.',
    features: [
      'Filter status & pencarian multi-kolom',
      'Kalkulasi kebutuhan bahan baku otomatis dari BOM',
      'Approval scrap > 5% khusus Super Admin',
    ],
  },
  {
    id: 'bom',
    number: '04',
    title: 'Bill of Materials (BOM) & Resep Produksi',
    subtitle: 'Daftar komponen material, tenaga kerja, overhead pabrik, serta kalkulasi HPP standar per unit.',
    features: [
      'Rincian kode bahan, qty/unit & harga satuan',
      'Perhitungan HPP Standar otomatis per SKU',
      'Kontrol tambah/hapus Master BOM untuk Super Admin',
    ],
  },
  {
    id: 'qc-downtime',
    number: '05',
    title: 'Quality Control (QC) & Log Downtime Mesin',
    subtitle: 'Pencatatan hasil inspeksi lot QC (Passed/Hold/Reject) dan gangguan mesin yang terhubung langsung ke Pareto.',
    features: [
      'Inspeksi sampel lot QC & catatan cacat',
      'Log downtime: Maintenance, Ganti Cetakan, Bahan, Utilitas',
      'Sinkronisasi real-time ke metrik QC Pass Rate',
    ],
  },
  {
    id: 'kop-logo',
    number: '06',
    title: 'Custom Kop Surat & Logo Laporan',
    subtitle: 'Pengaturan logo Base64, nama pabrik, alamat, NPWP, dan tanda tangan laporan dengan pratinjau A4 langsung.',
    features: [
      'Upload Logo Perusahaan tersimpan lokal (Base64)',
      'Live Preview Kertas A4 dengan garis ganda #1C1917/#B45309',
      'Otomatis menyertai setiap Export PDF & Excel',
    ],
  },
  {
    id: 'user-audit',
    number: '07',
    title: 'Manajemen User, Audit Log & Reset Demo',
    subtitle: 'Tata kelola akun Admin/Super Admin, jejak Audit Log perubahan data, dan tombol Reset Data Demo.',
    features: [
      'Tambah akun, aktif/nonaktif user & kontrol role',
      'Audit Log lengkap dengan pencarian riwayat',
      'Reset Data Demo pabrik ke kondisi awal',
    ],
  },
];

const noop = () => {};

export function TampilanAssetModule({
  state,
  currentUser,
  onNavigateTab,
  onExportExcel = noop,
  onExportPdf = noop,
}: TampilanAssetModuleProps) {
  const [zoomedView, setZoomedView] = useState<ViewSpec | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState('');

  const analytics = computeAnalyticsSummary(state);

  const superAdminPreviewUser: UserAccount = {
    ...currentUser,
    role: 'super_admin',
  };

  const showNotice = (text: string) => {
    setDownloadedNotice(text);
    setTimeout(() => {
      setDownloadedNotice((prev) => (prev === text ? '' : prev));
    }, 3000);
  };

  const renderLiveView = (viewId: ScreenshotKey) => {
    switch (viewId) {
      case 'beranda':
        return (
          <HeroSection
            state={state}
            analytics={analytics}
            currentUser={currentUser}
            onNavigateTab={noop}
            onConfirmAiDraft={noop}
            onExportExcel={noop}
            onExportPdf={noop}
          />
        );
      case 'analitik':
        return (
          <AnalyticsDashboard
            state={state}
            onUpdateMachineStatus={noop}
            onExportExcel={noop}
            onExportPdf={noop}
          />
        );
      case 'work-order':
        return (
          <WorkOrderModule
            workOrders={state.workOrders}
            boms={state.boms}
            currentUser={superAdminPreviewUser}
            onAddWorkOrder={noop}
            onUpdateWorkOrder={noop}
            onApproveScrap={noop}
            onDeleteWorkOrder={noop}
            onExportExcel={noop}
            onExportPdf={noop}
          />
        );
      case 'bom':
        return (
          <BomModule
            boms={state.boms}
            currentUser={superAdminPreviewUser}
            onAddBom={noop}
            onDeleteBom={noop}
          />
        );
      case 'qc-downtime':
        return (
          <QcDowntimeModule
            qcLogs={state.qcLogs}
            downtimeLogs={state.downtimeLogs}
            machines={state.machines}
            workOrders={state.workOrders}
            currentUser={superAdminPreviewUser}
            onAddQcLog={noop}
            onDeleteQcLog={noop}
            onAddDowntimeLog={noop}
            onDeleteDowntimeLog={noop}
          />
        );
      case 'kop-logo':
        return (
          <KopSuratModule
            kop={state.kopLaporan}
            currentUser={superAdminPreviewUser}
            onSaveKop={noop}
            onExportExcel={noop}
            onExportPdf={noop}
          />
        );
      case 'user-audit':
        return (
          <UserAuditModule
            users={state.users}
            auditLog={state.auditLog}
            currentUser={superAdminPreviewUser}
            onAddUser={noop}
            onToggleUserActive={noop}
            onDeleteUser={noop}
            onResetDemoData={noop}
          />
        );
    }
  };

  const handleDownloadAllScreenshots = () => {
    VIEW_SPECS.forEach((spec, idx) => {
      setTimeout(() => {
        downloadViewScreenshotPng(spec.id, state, currentUser);
      }, idx * 220);
    });
    showNotice('Mengunduh 7 file screenshot tampilan (PNG 1440×900)...');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#1C1917] pb-5">
        <div>
          <p className="text-xs font-mono font-bold text-[#B45309]">
            TAMPILAN ASSET · MEDIA & GALERI FITUR
          </p>
          <h1 className="font-pixel text-2xl sm:text-4xl font-bold text-[#1C1917] mt-1">
            Tampilan Asset LvaraERPmanufacturing
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Koleksi Logo 1:1, Thumbnail Landscape 1920×720 berfitur lengkap, dan tangkapan layar seluruh 7 tampilan aplikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadAllScreenshots}
            className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#92400E] cursor-pointer border border-[#1C1917]"
          >
            <Camera className="w-4 h-4" />
            <span>Download Semua Screenshot (7 PNG)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadThumbnail1920x720Png();
              showNotice('Berhasil mengunduh Thumbnail 1920×720 PNG.');
            }}
            className="flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-4 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-[#FDE68A] cursor-pointer border border-[#1C1917]"
          >
            <Download className="w-4 h-4 text-[#B45309]" />
            <span>Download Thumbnail 1920×720</span>
          </button>
        </div>
      </div>

      {downloadedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#10B981] bg-[#10B981]/10 px-4 py-3 text-sm font-semibold text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{downloadedNotice}</span>
        </div>
      )}

      {/* Bagian 1 & 2: Logo 1:1 + Thumbnail Landscape 720:1920 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Logo 1:1 */}
        <div className="lg:col-span-4 rounded-2xl border-2 border-[#1C1917] bg-white p-5 flex flex-col justify-between pixel-shadow">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
                  Logo Aplikasi (Rasio 1:1)
                </h2>
                <p className="text-xs text-[#57534E]">
                  Emblem resmi LvaraERPmanufacturing · 1024×1024 px
                </p>
              </div>
              <ImageIcon className="w-5 h-5 text-[#B45309] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="space-y-1.5">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7]">
                  <Image
                    src="/tampilan-asset/logo-1x1.jpg"
                    alt="Logo LvaraERPmanufacturing Rasio 1:1"
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <p className="text-[11px] font-semibold text-center text-[#57534E]">
                  Emblem Ilustrasi 1:1
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/tampilan-asset/logo-1x1.svg"
                    alt="Logo Pixel-Art SVG Rasio 1:1"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain pixelated"
                  />
                </div>
                <p className="text-[11px] font-semibold text-center text-[#57534E]">
                  Pixel Vector 1:1
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <a
              href="/tampilan-asset/logo-1x1.jpg"
              download="lvaraerpmanufacturing-logo-1x1.jpg"
              className="flex items-center justify-center gap-1 rounded-lg bg-[#1C1917] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#292524]"
            >
              <Download className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>JPG</span>
            </a>
            <button
              type="button"
              onClick={() => {
                downloadLogo1x1Png();
                showNotice('Berhasil mengunduh Logo 1:1 (1024×1024 PNG).');
              }}
              className="flex items-center justify-center gap-1 rounded-lg bg-[#B45309] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#92400E] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
            <a
              href="/tampilan-asset/logo-1x1.svg"
              download="lvaraerpmanufacturing-logo-1x1.svg"
              className="flex items-center justify-center gap-1 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-2.5 py-2 text-xs font-bold text-[#1C1917] hover:bg-[#FDE68A]"
            >
              <Download className="w-3.5 h-3.5 text-[#B45309]" />
              <span>SVG</span>
            </a>
          </div>
        </div>

        {/* Thumbnail 720:1920 Landscape */}
        <div className="lg:col-span-8 rounded-2xl border-2 border-[#1C1917] bg-white p-5 flex flex-col justify-between pixel-shadow">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
                  Thumbnail Landscape (1920 × 720 px)
                </h2>
                <p className="text-xs text-[#57534E]">
                  Banner promosi rasio 1920:720 dengan ringkasan teks fitur-fitur lengkap LvaraERPmanufacturing
                </p>
              </div>
              <span className="rounded border border-[#1C1917] bg-[#FEF3C7] px-2.5 py-1 font-mono text-xs font-bold text-[#B45309]">
                1920 × 720 Landscape
              </span>
            </div>

            <div className="mt-3 w-full overflow-hidden rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/tampilan-asset/thumbnail-1920x720.svg"
                alt="Thumbnail Landscape 1920x720 LvaraERPmanufacturing dengan daftar fitur aplikasi"
                referrerPolicy="no-referrer"
                className="w-full h-auto aspect-[1920/720] object-cover block"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1C1917]/15">
            <p className="text-xs text-[#57534E]">
              Memuat teks fitur: AI Work Order, Analitik OEE & Pareto, BOM & QC, Custom Kop PDF/Excel, 2 Role & PWA Offline-First.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/tampilan-asset/thumbnail-1920x720.svg"
                download="lvaraerpmanufacturing-thumbnail-1920x720.svg"
                className="flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-3.5 py-2 text-xs font-bold text-[#1C1917] hover:bg-[#FDE68A]"
              >
                <Download className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Download SVG</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  downloadThumbnail1920x720Png();
                  showNotice('Berhasil mengunduh Thumbnail 1920×720 PNG.');
                }}
                className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-bold text-white hover:bg-[#92400E] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG (1920×720)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bagian 3: Screenshot Semua Tampilan & Fiturnya */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1917]/15 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#B45309]" />
            <div>
              <h2 className="font-pixel text-2xl font-bold text-[#1C1917]">
                Screenshot Semua Tampilan & Fitur Aplikasi (7 Modul)
              </h2>
              <p className="text-xs text-[#57534E]">
                Pratinjau langsung seluruh tampilan nyata aplikasi beserta tombol unduh PNG resolusi 1440×900 per layar
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {VIEW_SPECS.map((spec) => (
            <article
              key={spec.id}
              className="rounded-2xl border-2 border-[#1C1917] bg-white overflow-hidden flex flex-col pixel-shadow"
            >
              {/* Browser Frame Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b-2 border-[#1C1917] bg-[#FEF3C7] px-4 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-bold rounded bg-[#1C1917] text-[#FBBF24] px-2 py-0.5 shrink-0">
                    {spec.number}
                  </span>
                  <h3 className="font-pixel text-base sm:text-lg font-bold text-[#1C1917] truncate">
                    {spec.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setZoomedView(spec)}
                    title="Perbesar Tampilan"
                    className="rounded-md border border-[#1C1917]/30 bg-white p-1.5 text-[#1C1917] hover:bg-[#F8F7F4] cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadViewScreenshotPng(spec.id, state, currentUser);
                      showNotice(`Screenshot ${spec.title} berhasil diunduh.`);
                    }}
                    className="flex items-center gap-1 rounded-md bg-[#B45309] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#92400E] cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>PNG</span>
                  </button>
                </div>
              </div>

              {/* Scaled Live UI Preview Frame */}
              <div className="relative w-full h-[300px] sm:h-[340px] overflow-hidden bg-hero-grid border-b border-[#1C1917]/15">
                <div
                  className="origin-top-left pointer-events-none select-none"
                  style={{
                    width: '1280px',
                    transform: 'scale(0.48)',
                  }}
                >
                  {renderLiveView(spec.id)}
                </div>
              </div>

              {/* Caption & Feature List */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3 bg-white">
                <div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {spec.subtitle}
                  </p>
                  <ul className="mt-2.5 space-y-1">
                    {spec.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-1.5 text-xs font-medium text-[#1C1917]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1C1917]/10">
                  <button
                    type="button"
                    onClick={() => {
                      downloadViewScreenshotPng(spec.id, state, currentUser);
                      showNotice(`Screenshot ${spec.title} berhasil diunduh.`);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] hover:text-[#92400E] cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Unduh Screenshot 1440×900 PNG</span>
                  </button>

                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab(spec.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1C1917] hover:text-[#B45309] cursor-pointer"
                    >
                      <span>Buka Modul</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Extra Footer Export Reminder */}
      <div className="rounded-xl border border-[#1C1917]/20 bg-[#FEF3C7]/70 p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-medium text-[#1C1917]">
          Semua tampilan di atas terhubung langsung dengan data aktif Anda dan siap diekspor ke laporan resmi PDF maupun Excel.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportExcel}
            className="rounded-lg border border-[#1C1917] bg-white px-3 py-1.5 text-xs font-bold text-[#1C1917] hover:bg-[#F8F7F4] cursor-pointer"
          >
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="rounded-lg bg-[#1C1917] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#292524] cursor-pointer"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomedView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl border-2 border-[#1C1917] bg-[#F8F7F4] overflow-hidden pixel-shadow">
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#1C1917] bg-[#FEF3C7] px-5 py-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#B45309]">
                  Pratinjau Penuh · Layar {zoomedView.number}
                </p>
                <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                  {zoomedView.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadViewScreenshotPng(zoomedView.id, state, currentUser);
                    showNotice(`Screenshot ${zoomedView.title} berhasil diunduh.`);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomedView(null)}
                  className="rounded-lg border border-[#1C1917]/30 bg-white p-1.5 text-[#1C1917] cursor-pointer"
                  aria-label="Tutup pratinjau"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-hero-grid pointer-events-none">
              {renderLiveView(zoomedView.id)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
