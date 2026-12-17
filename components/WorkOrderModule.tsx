'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Edit3,
  ShieldCheck,
  X,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import {
  BomItem,
  ProductionLine,
  UserAccount,
  WorkOrder,
  WorkOrderStatus,
} from '@/lib/erp-types';
import { formatRupiah } from '@/lib/erp-storage';

interface WorkOrderModuleProps {
  workOrders: WorkOrder[];
  boms: BomItem[];
  currentUser: UserAccount;
  onAddWorkOrder: (wo: Omit<WorkOrder, 'id' | 'woNumber' | 'updatedAt'>) => void;
  onUpdateWorkOrder: (wo: WorkOrder) => void;
  onApproveScrap: (woId: string) => void;
  onDeleteWorkOrder: (woId: string) => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

const STATUS_BADGE: Record<WorkOrderStatus, { color: string; dot: string }> = {
  Terjadwal: {
    color: 'bg-[#3B82F6]/10 text-[#1D4ED8] border-[#3B82F6]/40',
    dot: 'bg-[#3B82F6]',
  },
  Diproduksi: {
    color: 'bg-[#F59E0B]/15 text-[#92400E] border-[#F59E0B]/50',
    dot: 'bg-[#F59E0B]',
  },
  QC: {
    color: 'bg-[#FEF3C7] text-[#B45309] border-[#B45309]/40',
    dot: 'bg-[#B45309]',
  },
  Selesai: {
    color: 'bg-[#10B981]/10 text-[#065F46] border-[#10B981]/40',
    dot: 'bg-[#10B981]',
  },
};

export function WorkOrderModule({
  workOrders,
  boms,
  currentUser,
  onAddWorkOrder,
  onUpdateWorkOrder,
  onApproveScrap,
  onDeleteWorkOrder,
  onExportExcel,
  onExportPdf,
}: WorkOrderModuleProps) {
  const [filterStatus, setFilterStatus] = useState<'Semua' | WorkOrderStatus>('Semua');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingWo, setEditingWo] = useState<WorkOrder | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Add Form State
  const defaultBom = boms[0];
  const [selectedBomId, setSelectedBomId] = useState(defaultBom?.id || '');
  const [newLine, setNewLine] = useState<ProductionLine>('Lini A');
  const [newTargetQty, setNewTargetQty] = useState(500);
  const [newPic, setNewPic] = useState(currentUser.name);
  const [newScheduledDate, setNewScheduledDate] = useState('2026-12-17');
  const [newDueDate, setNewDueDate] = useState('2026-12-19');
  const [newNotes, setNewNotes] = useState('');

  const filtered = workOrders.filter((wo) => {
    const matchStatus = filterStatus === 'Semua' || wo.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      wo.woNumber.toLowerCase().includes(q) ||
      wo.productName.toLowerCase().includes(q) ||
      wo.sku.toLowerCase().includes(q) ||
      wo.pic.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bom = boms.find((b) => b.id === selectedBomId) || boms[0];
    if (!bom) return;

    const matCostPerUnit = bom.materials.reduce(
      (sum, m) => sum + m.qtyPerUnit * m.unitCost,
      0
    );
    const stdCostPerUnit = Math.round(
      matCostPerUnit +
        (bom.laborCostPerBatch + bom.overheadCostPerBatch) /
          Math.max(1, bom.batchSize)
    );

    onAddWorkOrder({
      productName: bom.productName,
      sku: bom.sku,
      line: newLine,
      targetQty: Math.max(1, newTargetQty),
      actualQty: 0,
      rejectQty: 0,
      status: 'Terjadwal',
      pic: newPic.trim() || currentUser.name,
      scheduledDate: newScheduledDate,
      dueDate: newDueDate,
      standardCostPerUnit: stdCostPerUnit,
      actualCostPerUnit: stdCostPerUnit,
      materials: bom.materials.map((m) => ({
        name: m.name,
        qty: Number((m.qtyPerUnit * newTargetQty).toFixed(2)),
        unit: m.unit,
      })),
      scrapApproved: true,
      notes: newNotes.trim() || 'Jadwal produksi standar.',
    });
    setShowAddModal(false);
    setNewNotes('');
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWo) return;
    const totalProduced = editingWo.actualQty + editingWo.rejectQty;
    const rejectRatio = totalProduced > 0 ? (editingWo.rejectQty / totalProduced) * 100 : 0;
    const needsApproval = rejectRatio > 5 || editingWo.rejectQty > 50;

    onUpdateWorkOrder({
      ...editingWo,
      scrapApproved: needsApproval ? false : editingWo.scrapApproved,
      scrapNotes: needsApproval
        ? `Reject ${rejectRatio.toFixed(1)}% (${editingWo.rejectQty} unit) melebihi ambang 5%. Menunggu approval Super Admin.`
        : editingWo.scrapNotes,
      updatedAt: new Date().toISOString(),
    });
    setEditingWo(null);
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1C1917]/15 pb-4">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Work Order & Jadwal Produksi
          </h1>
          <p className="text-sm text-[#57534E]">
            Kelola perintah kerja produksi, realisasi output, reject, serta persetujuan scrap besar oleh Super Admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportExcel}
            className="flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#FDE68A] cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F8F7F4] cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#B45309]" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Work Order</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1C1917]/20 bg-white p-1">
          {(['Semua', 'Terjadwal', 'Diproduksi', 'QC', 'Selesai'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  filterStatus === st
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari No. WO, produk, SKU, PIC..."
            className="w-full rounded-lg border border-[#1C1917]/25 bg-white pl-9 pr-3 py-2 text-sm text-[#1C1917] focus:border-[#B45309] focus:outline-none"
          />
        </div>
      </div>

      {/* Work Order Table */}
      <div className="rounded-xl border border-[#1C1917]/20 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#1C1917] bg-[#FEF3C7]/60 text-xs font-bold text-[#1C1917]">
                <th className="py-3 px-4">No. WO & Jadwal</th>
                <th className="py-3 px-4">Produk & SKU</th>
                <th className="py-3 px-4">Lini & PIC</th>
                <th className="py-3 px-4 text-right">Target</th>
                <th className="py-3 px-4 text-right">Aktual</th>
                <th className="py-3 px-4 text-right">Reject</th>
                <th className="py-3 px-4">Status & Approval</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1917]/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-[#57534E]">
                    Tidak ada Work Order yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filtered.map((wo) => {
                  const pct =
                    wo.targetQty > 0
                      ? Math.min(100, Math.round((wo.actualQty / wo.targetQty) * 100))
                      : 0;
                  const totalProd = wo.actualQty + wo.rejectQty;
                  const rejectPct =
                    totalProd > 0 ? ((wo.rejectQty / totalProd) * 100).toFixed(1) : '0.0';
                  const badge = STATUS_BADGE[wo.status];

                  return (
                    <tr key={wo.id} className="hover:bg-[#F8F7F4]">
                      <td className="py-3 px-4 align-top">
                        <p className="font-mono text-xs font-bold text-[#B45309]">
                          {wo.woNumber}
                        </p>
                        <p className="text-[11px] text-[#57534E] font-mono mt-0.5">
                          {wo.scheduledDate} → {wo.dueDate}
                        </p>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <p className="font-semibold text-[#1C1917]">{wo.productName}</p>
                        <p className="text-xs font-mono text-[#57534E]">
                          {wo.sku} · Std {formatRupiah(wo.standardCostPerUnit)}/unit
                        </p>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <p className="text-xs font-bold text-[#1C1917]">{wo.line}</p>
                        <p className="text-xs text-[#57534E]">{wo.pic}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1C1917] align-top">
                        {wo.targetQty.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 text-right align-top">
                        <p className="font-mono tabular-nums font-bold text-[#1C1917]">
                          {wo.actualQty.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[11px] font-mono text-[#57534E]">{pct}%</p>
                      </td>
                      <td className="py-3 px-4 text-right align-top">
                        <p
                          className={`font-mono tabular-nums font-bold ${
                            Number(rejectPct) > 5 ? 'text-[#EF4444]' : 'text-[#1C1917]'
                          }`}
                        >
                          {wo.rejectQty.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[11px] font-mono text-[#57534E]">
                          {rejectPct}%
                        </p>
                      </td>
                      <td className="py-3 px-4 align-top space-y-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${badge.color}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {wo.status}
                        </span>

                        {!wo.scrapApproved && (
                          <div className="block">
                            {currentUser.role === 'super_admin' ? (
                              <button
                                type="button"
                                onClick={() => onApproveScrap(wo.id)}
                                className="inline-flex items-center gap-1 rounded bg-[#EF4444] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#DC2626] cursor-pointer"
                              >
                                <ShieldCheck className="w-3 h-3" />
                                <span>Setujui Scrap ({rejectPct}%)</span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EF4444]">
                                <AlertTriangle className="w-3 h-3" />
                                Perlu Approval Super Admin
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingWo(wo)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#1C1917]/25 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FEF3C7] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#B45309]" />
                            <span>Update</span>
                          </button>

                          {currentUser.role === 'super_admin' && (
                            <>
                              {deleteConfirmId === wo.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteWorkOrder(wo.id);
                                    setDeleteConfirmId(null);
                                  }}
                                  className="rounded-md bg-[#EF4444] px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                                >
                                  Hapus?
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(wo.id)}
                                  title="Hapus Work Order (Khusus Super Admin)"
                                  className="rounded-md border border-[#EF4444]/40 bg-white p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Work Order */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
              <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
                Buat Work Order Baru
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Pilih Produk dari Master BOM
                </label>
                <select
                  value={selectedBomId}
                  onChange={(e) => setSelectedBomId(e.target.value)}
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917]"
                >
                  {boms.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.sku} — {b.productName} ({b.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Lini Produksi
                  </label>
                  <select
                    value={newLine}
                    onChange={(e) => setNewLine(e.target.value as ProductionLine)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917]"
                  >
                    <option value="Lini A">Lini A</option>
                    <option value="Lini B">Lini B</option>
                    <option value="Lini C">Lini C</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Target Qty (unit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newTargetQty}
                    onChange={(e) => setNewTargetQty(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono tabular-nums text-[#1C1917]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    PIC Operator
                  </label>
                  <input
                    type="text"
                    value={newPic}
                    onChange={(e) => setNewPic(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    value={newScheduledDate}
                    onChange={(e) => setNewScheduledDate(e.target.value)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-2.5 py-2 text-xs font-mono text-[#1C1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Tenggat
                  </label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-2.5 py-2 text-xs font-mono text-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Catatan Produksi
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Instruksi khusus operator..."
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold text-[#1C1917] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                >
                  Simpan Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Update Progres WO */}
      {editingWo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
              <div>
                <p className="text-xs font-mono font-bold text-[#B45309]">
                  {editingWo.woNumber}
                </p>
                <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
                  Update Progres: {editingWo.productName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingWo(null)}
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Status Produksi
                </label>
                <select
                  value={editingWo.status}
                  onChange={(e) =>
                    setEditingWo({
                      ...editingWo,
                      status: e.target.value as WorkOrderStatus,
                    })
                  }
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-semibold text-[#1C1917]"
                >
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Diproduksi">Diproduksi</option>
                  <option value="QC">QC</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Aktual Output (Good)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingWo.actualQty}
                    onChange={(e) =>
                      setEditingWo({
                        ...editingWo,
                        actualQty: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono tabular-nums text-[#1C1917]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Reject / Scrap Qty
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingWo.rejectQty}
                    onChange={(e) =>
                      setEditingWo({
                        ...editingWo,
                        rejectQty: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono tabular-nums text-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Biaya Aktual per Unit (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingWo.actualCostPerUnit}
                  onChange={(e) =>
                    setEditingWo({
                      ...editingWo,
                      actualCostPerUnit: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono tabular-nums text-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Catatan Progres
                </label>
                <input
                  type="text"
                  value={editingWo.notes || ''}
                  onChange={(e) =>
                    setEditingWo({ ...editingWo, notes: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWo(null)}
                  className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold text-[#1C1917] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
