'use client';

import React, { useState } from 'react';
import {
  Send,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Package,
  Factory,
  Clock,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react';
import {
  AiWorkOrderDraft,
  AppTab,
  ErpState,
  ProductionLine,
  UserAccount,
} from '@/lib/erp-types';
import { AnalyticsSummary, parseWorkOrderLocally } from '@/lib/erp-storage';
import {
  PixelFeatureIcon,
  PixelRobotMascot,
  SteppedPixelDivider,
} from './PixelArt';

interface HeroSectionProps {
  state: ErpState;
  analytics: AnalyticsSummary;
  currentUser: UserAccount;
  onNavigateTab: (tab: AppTab) => void;
  onConfirmAiDraft: (draft: AiWorkOrderDraft) => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

const EXAMPLE_PROMPTS = [
  'Buat Work Order 500 pcs Botol Kaca di Lini B',
  'Jadwalkan 1000 pcs Tutup Aluminium Ulir di Lini A',
  'Produksi 350 pcs Jerigen HDPE 5L di Lini C',
];

export function HeroSection({
  state,
  analytics,
  currentUser,
  onNavigateTab,
  onConfirmAiDraft,
  onExportExcel,
  onExportPdf,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<AiWorkOrderDraft | null>(null);
  const [draftSource, setDraftSource] = useState<'gemini' | 'offline'>('gemini');
  const [savedNotice, setSavedNotice] = useState<string>('');

  const handleGenerate = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const activePrompt = (customPrompt ?? prompt).trim();
    if (!activePrompt) return;

    setLoading(true);
    setSavedNotice('');

    try {
      const res = await fetch('/api/ai-wo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt,
          boms: state.boms.map((b) => ({ sku: b.sku, productName: b.productName, unit: b.unit })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.draft) {
          setDraft(data.draft as AiWorkOrderDraft);
          setDraftSource('gemini');
          setLoading(false);
          return;
        }
      }
      // Graceful offline / unconfigured fallback
      const localDraft = parseWorkOrderLocally(activePrompt, state);
      setDraft(localDraft);
      setDraftSource('offline');
    } catch {
      const localDraft = parseWorkOrderLocally(activePrompt, state);
      setDraft(localDraft);
      setDraftSource('offline');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    onConfirmAiDraft(draft);
    setSavedNotice(
      `Work Order ${draft.targetQty.toLocaleString('id-ID')} pcs ${draft.productName} (${draft.line}) berhasil ditambahkan ke jadwal produksi.`
    );
    setDraft(null);
    setPrompt('');
  };

  return (
    <section className="w-full">
      {/* Upper Micro-Grid Hero */}
      <div className="bg-hero-grid pt-10 pb-8 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          {/* Mascot + Headline */}
          <div className="flex flex-col items-center">
            <div className="mb-4 inline-flex items-center justify-center rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] p-2.5 pixel-shadow-sm">
              <PixelRobotMascot />
            </div>

            <h1 className="font-pixel text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1C1917] leading-[1.08] text-balance">
              Produksi presisi.
              <br />
              Pabrik terkendali.
            </h1>

            <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#57534E] leading-relaxed">
              Pantau Work Order, Bill of Materials, OEE mesin, dan inspeksi Quality Control dalam satu sistem offline-first.
              Cetak laporan PDF dan Excel dengan Kop Surat serta Logo perusahaan Anda dalam hitungan detik.
            </p>
          </div>

          {/* Interactive AI Prompt Bar */}
          <form
            onSubmit={(e) => handleGenerate(e)}
            className="mt-8 mx-auto max-w-3xl"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border-[1.5px] border-[#B45309] bg-white p-2 pixel-shadow-copper">
              <div className="flex items-center gap-2.5 flex-1 px-2">
                <Sparkles className="w-5 h-5 text-[#B45309] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ketik perintah, misal: Buat Work Order 500 pcs Botol Kaca di Lini B..."
                  aria-label="Perintah AI untuk membuat Work Order otomatis"
                  className="w-full py-2 text-sm sm:text-base text-[#1C1917] placeholder:text-[#57534E]/70 bg-transparent focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyusun WO...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Buat Draf WO</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Example Prompts */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#57534E] font-medium">Contoh cepat:</span>
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setPrompt(ex);
                    handleGenerate(undefined, ex);
                  }}
                  className="rounded-md border border-[#1C1917]/20 bg-white px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:border-[#B45309] hover:bg-[#FEF3C7] transition-colors cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </form>

          {/* Saved Notification */}
          {savedNotice && (
            <div className="mt-5 mx-auto max-w-2xl flex items-center justify-between gap-3 rounded-xl border border-[#10B981] bg-[#10B981]/10 px-4 py-3 text-left text-sm text-[#065F46]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10B981]" />
                <span className="font-medium">{savedNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('work-order')}
                className="text-xs font-bold underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lihat Work Order
              </button>
            </div>
          )}

          {/* Generated AI Draft Card */}
          {draft && (
            <div className="mt-6 mx-auto max-w-3xl rounded-2xl border-2 border-[#1C1917] bg-white p-5 text-left pixel-shadow">
              <div className="flex items-start justify-between gap-3 border-b border-[#1C1917]/15 pb-3">
                <div>
                  <p className="text-xs font-semibold text-[#B45309]">
                    Draf Work Order Otomatis · {draftSource === 'gemini' ? 'AI Planner' : 'Mode Offline Planner'}
                  </p>
                  <h3 className="font-pixel text-xl font-bold text-[#1C1917] mt-0.5">
                    {draft.productName} ({draft.sku})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  aria-label="Tutup draf"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-[#1C1917]/15 bg-[#F8F7F4] p-3">
                  <label className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#B45309]" />
                    Target Produksi (unit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={draft.targetQty}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        targetQty: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded border border-[#1C1917]/25 bg-white px-2.5 py-1 text-sm font-bold tabular-nums text-[#1C1917]"
                  />
                </div>

                <div className="rounded-lg border border-[#1C1917]/15 bg-[#F8F7F4] p-3">
                  <label className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Factory className="w-3.5 h-3.5 text-[#B45309]" />
                    Lini Mesin
                  </label>
                  <select
                    value={draft.line}
                    onChange={(e) =>
                      setDraft({ ...draft, line: e.target.value as ProductionLine })
                    }
                    className="mt-1 w-full rounded border border-[#1C1917]/25 bg-white px-2.5 py-1 text-sm font-semibold text-[#1C1917]"
                  >
                    <option value="Lini A">Lini A</option>
                    <option value="Lini B">Lini B</option>
                    <option value="Lini C">Lini C</option>
                  </select>
                </div>

                <div className="rounded-lg border border-[#1C1917]/15 bg-[#F8F7F4] p-3">
                  <label className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#B45309]" />
                    PIC & Estimasi Durasi
                  </label>
                  <p className="mt-1.5 text-sm font-bold text-[#1C1917] tabular-nums">
                    {draft.pic} · {draft.estimatedHours} jam
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-[#1C1917] mb-2">
                  Estimasi Kebutuhan Bahan Baku:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {draft.materials.map((m, idx) => (
                    <div
                      key={`${m.name}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-[#1C1917]/15 bg-[#FEF3C7]/60 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#1C1917]">{m.name}</span>
                      <span className="font-mono font-bold tabular-nums text-[#B45309]">
                        {m.qty.toLocaleString('id-ID')} {m.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-[#1C1917]/15">
                <p className="text-xs text-[#57534E]">{draft.notes}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="rounded-lg border border-[#1C1917]/30 bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F8F7F4] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Simpan Work Order</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Live Factory Snapshot + Export Strip */}
          <div className="mt-8 mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1C1917]/20 bg-white px-5 py-3.5 text-left">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <div>
                <span className="text-[#57534E]">OEE Pabrik: </span>
                <strong className="font-mono tabular-nums text-[#1C1917]">
                  {analytics.oeeScore}%
                </strong>
              </div>
              <div>
                <span className="text-[#57534E]">WO Aktif: </span>
                <strong className="font-mono tabular-nums text-[#B45309]">
                  {analytics.activeWipCount} batch
                </strong>
              </div>
              <div>
                <span className="text-[#57534E]">QC Pass Rate: </span>
                <strong className="font-mono tabular-nums text-[#10B981]">
                  {analytics.qcPassRate}%
                </strong>
              </div>
              <div>
                <span className="text-[#57534E]">Operator: </span>
                <strong className="text-[#1C1917]">{currentUser.name}</strong>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onExportExcel}
                className="flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FDE68A] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Export Excel (.xlsx)</span>
              </button>
              <button
                type="button"
                onClick={onExportPdf}
                className="flex items-center gap-1.5 rounded-lg bg-[#1C1917] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#292524] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stepped Pixel Divider */}
      <SteppedPixelDivider />

      {/* Industrial Copper Feature Section (#B45309) */}
      <div className="bg-[#B45309] px-4 sm:px-6 pt-6 pb-14 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-pixel text-2xl sm:text-3xl font-bold text-white">
                Kendali Penuh Lantai Pabrik
              </h2>
              <p className="mt-1 text-sm text-[#FEF3C7]/90">
                Arsitektur modular untuk operasional harian Admin Produksi dan tata kelola strategis Super Admin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('analitik')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-4 py-2 text-xs font-bold text-[#1C1917] border border-[#1C1917] hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <span>Buka Dashboard Analitik</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3-Column Feature Cards (#FEF3C7, 2-col internal layout: 40x40 pixel icon left; text + link right) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="flex items-start gap-4 rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] p-5 text-[#1C1917] pixel-shadow">
              <PixelFeatureIcon type="analytics" />
              <div className="min-w-0 flex-1">
                <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                  Analitik OEE & Pareto
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  Pantau Availability, Performance, Quality, grafik target vs aktual, serta varians biaya per batch secara visual.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('analitik')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:text-[#92400E] cursor-pointer"
                >
                  <span>Lihat Metrik OEE</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] p-5 text-[#1C1917] pixel-shadow">
              <PixelFeatureIcon type="workorder" />
              <div className="min-w-0 flex-1">
                <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                  Work Order, BOM & QC
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  Kelola perintah kerja produksi, kalkulasi kebutuhan bahan baku otomatis, inspeksi lot QC, dan log downtime mesin.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('work-order')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:text-[#92400E] cursor-pointer"
                >
                  <span>Kelola Work Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] p-5 text-[#1C1917] pixel-shadow">
              <PixelFeatureIcon type="kop" />
              <div className="min-w-0 flex-1">
                <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                  Custom Kop & Export
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  Unggah logo pabrik, atur identitas NPWP & tanda tangan, lalu export laporan PDF & Excel resmi siap cetak.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('kop-logo')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:text-[#92400E] cursor-pointer"
                >
                  <span>Atur Kop & Logo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
