'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertOctagon,
  PauseCircle,
  Plus,
  Wrench,
  Trash2,
  X,
} from 'lucide-react';
import {
  DowntimeCategory,
  DowntimeLog,
  MachineLine,
  ProductionLine,
  QcLog,
  QcStatus,
  UserAccount,
  WorkOrder,
} from '@/lib/erp-types';

interface QcDowntimeModuleProps {
  qcLogs: QcLog[];
  downtimeLogs: DowntimeLog[];
  machines: MachineLine[];
  workOrders: WorkOrder[];
  currentUser: UserAccount;
  onAddQcLog: (log: Omit<QcLog, 'id' | 'inspectedAt'>) => void;
  onDeleteQcLog: (id: string) => void;
  onAddDowntimeLog: (log: Omit<DowntimeLog, 'id' | 'loggedAt'>) => void;
  onDeleteDowntimeLog: (id: string) => void;
}

export function QcDowntimeModule({
  qcLogs,
  downtimeLogs,
  machines,
  workOrders,
  currentUser,
  onAddQcLog,
  onDeleteQcLog,
  onAddDowntimeLog,
  onDeleteDowntimeLog,
}: QcDowntimeModuleProps) {
  const [showQcModal, setShowQcModal] = useState(false);
  const [showDtModal, setShowDtModal] = useState(false);

  // QC Form State
  const defaultWo = workOrders[0];
  const [qcWoNumber, setQcWoNumber] = useState(defaultWo?.woNumber || 'WO-2026-1201');
  const [qcSample, setQcSample] = useState(100);
  const [qcFailed, setQcFailed] = useState(2);
  const [qcStatus, setQcStatus] = useState<QcStatus>('Passed');
  const [qcDefect, setQcDefect] = useState('Tidak ada cacat mayor');

  // Downtime Form State
  const [dtMachineId, setDtMachineId] = useState(machines[0]?.id || 'mch-1');
  const [dtCategory, setDtCategory] = useState<DowntimeCategory>('Maintenance');
  const [dtHours, setDtHours] = useState(1.5);
  const [dtDesc, setDtDesc] = useState('');

  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleQcSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wo = workOrders.find((w) => w.woNumber === qcWoNumber) || workOrders[0];
    const safeSample = Math.max(1, qcSample);
    const safeFailed = Math.min(safeSample, Math.max(0, qcFailed));
    const safePassed = safeSample - safeFailed;

    onAddQcLog({
      lotNumber: `LOT-${String(Date.now()).slice(-6)}`,
      woNumber: wo?.woNumber || qcWoNumber,
      productName: wo?.productName || 'Produk Produksi',
      line: (wo?.line || 'Lini A') as ProductionLine,
      sampleQty: safeSample,
      passedQty: safePassed,
      failedQty: safeFailed,
      status: qcStatus,
      inspector: currentUser.name,
      defectReason: qcDefect.trim() || '-',
    });
    setShowQcModal(false);
  };

  const handleDtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find((m) => m.id === dtMachineId) || machines[0];
    onAddDowntimeLog({
      machineName: machine?.name || 'Mesin Produksi',
      line: (machine?.line || 'Lini A') as ProductionLine,
      category: dtCategory,
      durationHours: Math.max(0.1, Number(dtHours) || 0.5),
      description: dtDesc.trim() || 'Gangguan operasional mesin.',
      reportedBy: currentUser.name,
    });
    setShowDtModal(false);
    setDtDesc('');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="border-b border-[#1C1917]/15 pb-4">
        <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
          Quality Control (QC) & Log Downtime Mesin
        </h1>
        <p className="text-sm text-[#57534E]">
          Pencatatan inspeksi lot QC, rasio kelulusan, dan riwayat downtime mesin per lini secara real-time.
        </p>
      </div>

      {/* Section 1: Quality Control */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
              1. Log Inspeksi Quality Control (QC)
            </h2>
            <p className="text-xs text-[#57534E]">
              Hasil pengujian sampel batch produksi
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowQcModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Inspeksi QC</span>
          </button>
        </div>

        <div className="rounded-xl border border-[#1C1917]/20 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-[#1C1917] bg-[#FEF3C7]/60 text-xs font-bold text-[#1C1917]">
                  <th className="py-3 px-4">Lot & Waktu</th>
                  <th className="py-3 px-4">No. WO & Produk</th>
                  <th className="py-3 px-4 text-right">Sampel</th>
                  <th className="py-3 px-4 text-right">Pass</th>
                  <th className="py-3 px-4 text-right">Fail</th>
                  <th className="py-3 px-4">Status QC</th>
                  <th className="py-3 px-4">Inspektor & Temuan</th>
                  {isSuperAdmin && <th className="py-3 px-4 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1917]/10">
                {qcLogs.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F8F7F4]">
                    <td className="py-3 px-4 align-top">
                      <p className="font-mono text-xs font-bold text-[#B45309]">
                        {q.lotNumber}
                      </p>
                      <p className="text-[11px] font-mono text-[#57534E]">
                        {q.inspectedAt}
                      </p>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-[#1C1917]">{q.productName}</p>
                      <p className="text-xs font-mono text-[#57534E]">
                        {q.woNumber} · {q.line}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {q.sampleQty}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#10B981]">
                      {q.passedQty}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#EF4444]">
                      {q.failedQty}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
                          q.status === 'Passed'
                            ? 'bg-[#10B981]/10 text-[#065F46] border-[#10B981]/40'
                            : q.status === 'Hold'
                            ? 'bg-[#F59E0B]/15 text-[#92400E] border-[#F59E0B]/50'
                            : 'bg-[#EF4444]/10 text-[#991B1B] border-[#EF4444]/40'
                        }`}
                      >
                        {q.status === 'Passed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : q.status === 'Hold' ? (
                          <PauseCircle className="w-3 h-3" />
                        ) : (
                          <AlertOctagon className="w-3 h-3" />
                        )}
                        {q.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="text-xs font-semibold text-[#1C1917]">
                        {q.inspector}
                      </p>
                      <p className="text-xs text-[#57534E]">{q.defectReason}</p>
                    </td>
                    {isSuperAdmin && (
                      <td className="py-3 px-4 text-right align-top">
                        <button
                          type="button"
                          onClick={() => onDeleteQcLog(q.id)}
                          title="Hapus Log QC"
                          className="rounded-md border border-[#EF4444]/40 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: Downtime Logs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
              2. Log Downtime & Gangguan Mesin
            </h2>
            <p className="text-xs text-[#57534E]">
              Data ini otomatis memperbarui grafik Pareto Downtime di halaman Analitik
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDtModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#292524] cursor-pointer"
          >
            <Wrench className="w-4 h-4 text-[#FBBF24]" />
            <span>Catat Downtime Mesin</span>
          </button>
        </div>

        <div className="rounded-xl border border-[#1C1917]/20 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-[#1C1917] bg-[#FEF3C7]/60 text-xs font-bold text-[#1C1917]">
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Mesin & Lini</th>
                  <th className="py-3 px-4">Kategori Kendala</th>
                  <th className="py-3 px-4 text-right">Durasi</th>
                  <th className="py-3 px-4">Keterangan & Pelapor</th>
                  {isSuperAdmin && <th className="py-3 px-4 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1917]/10">
                {downtimeLogs.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F8F7F4]">
                    <td className="py-3 px-4 font-mono text-xs text-[#57534E] align-top">
                      {d.loggedAt}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-[#1C1917]">{d.machineName}</p>
                      <p className="text-xs font-mono text-[#B45309]">{d.line}</p>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <span className="inline-flex rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-2 py-0.5 text-xs font-semibold text-[#991B1B]">
                        {d.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#EF4444] align-top">
                      {d.durationHours} jam
                    </td>
                    <td className="py-3 px-4 align-top">
                      <p className="text-xs text-[#1C1917]">{d.description}</p>
                      <p className="text-[11px] text-[#57534E] mt-0.5">
                        Pelapor: {d.reportedBy}
                      </p>
                    </td>
                    {isSuperAdmin && (
                      <td className="py-3 px-4 text-right align-top">
                        <button
                          type="button"
                          onClick={() => onDeleteDowntimeLog(d.id)}
                          title="Hapus Log Downtime"
                          className="rounded-md border border-[#EF4444]/40 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal Add QC */}
      {showQcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
              <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                Catat Inspeksi QC Lot
              </h3>
              <button
                type="button"
                onClick={() => setShowQcModal(false)}
                className="p-1 text-[#57534E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleQcSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Work Order</label>
                <select
                  value={qcWoNumber}
                  onChange={(e) => setQcWoNumber(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm"
                >
                  {workOrders.map((w) => (
                    <option key={w.id} value={w.woNumber}>
                      {w.woNumber} — {w.productName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Sampel</label>
                  <input
                    type="number"
                    min={1}
                    value={qcSample}
                    onChange={(e) => setQcSample(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Gagal (Fail)</label>
                  <input
                    type="number"
                    min={0}
                    value={qcFailed}
                    onChange={(e) => setQcFailed(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={qcStatus}
                    onChange={(e) => setQcStatus(e.target.value as QcStatus)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-2.5 py-2 text-sm font-semibold"
                  >
                    <option value="Passed">Passed</option>
                    <option value="Hold">Hold</option>
                    <option value="Reject">Reject</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Catatan Temuan</label>
                <input
                  type="text"
                  value={qcDefect}
                  onChange={(e) => setQcDefect(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQcModal(false)}
                  className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Simpan Log QC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Downtime */}
      {showDtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
              <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                Catat Downtime Mesin
              </h3>
              <button
                type="button"
                onClick={() => setShowDtModal(false)}
                className="p-1 text-[#57534E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDtSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Mesin / Lini</label>
                <select
                  value={dtMachineId}
                  onChange={(e) => setDtMachineId(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm"
                >
                  {machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.line} — {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori Kendala</label>
                  <select
                    value={dtCategory}
                    onChange={(e) => setDtCategory(e.target.value as DowntimeCategory)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="Maintenance">Maintenance</option>
                    <option value="Ganti Cetakan">Ganti Cetakan</option>
                    <option value="Bahan Kosong">Bahan Kosong</option>
                    <option value="Listrik/Utilitas">Listrik/Utilitas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Durasi (Jam)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0.1}
                    value={dtHours}
                    onChange={(e) => setDtHours(Number(e.target.value) || 0.5)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deskripsi Gangguan</label>
                <input
                  type="text"
                  required
                  value={dtDesc}
                  onChange={(e) => setDtDesc(e.target.value)}
                  placeholder="Misal: Kalibrasi sensor optik konveyor..."
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDtModal(false)}
                  className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#1C1917] py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Simpan Downtime
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
