'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Search, Lock, Layers, X } from 'lucide-react';
import { BomItem, UserAccount } from '@/lib/erp-types';
import { formatRupiah } from '@/lib/erp-storage';

interface BomModuleProps {
  boms: BomItem[];
  currentUser: UserAccount;
  onAddBom: (bom: Omit<BomItem, 'id' | 'updatedAt'>) => void;
  onDeleteBom: (bomId: string) => void;
}

export function BomModule({
  boms,
  currentUser,
  onAddBom,
  onDeleteBom,
}: BomModuleProps) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [sku, setSku] = useState('');
  const [productName, setProductName] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [batchSize, setBatchSize] = useState(500);
  const [laborCost, setLaborCost] = useState(900000);
  const [overheadCost, setOverheadCost] = useState(600000);
  const [matCode, setMatCode] = useState('RM-NEW-01');
  const [matName, setMatName] = useState('');
  const [matQty, setMatQty] = useState(0.2);
  const [matUnit, setMatUnit] = useState('kg');
  const [matCost, setMatCost] = useState(15000);

  const isSuperAdmin = currentUser.role === 'super_admin';

  const filtered = boms.filter((b) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      b.sku.toLowerCase().includes(q) ||
      b.productName.toLowerCase().includes(q) ||
      b.materials.some((m) => m.name.toLowerCase().includes(q))
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onAddBom({
      sku: sku.trim().toUpperCase(),
      productName: productName.trim(),
      unit: unit.trim() || 'pcs',
      batchSize: Math.max(1, batchSize),
      laborCostPerBatch: Math.max(0, laborCost),
      overheadCostPerBatch: Math.max(0, overheadCost),
      materials: [
        {
          id: `mat-${Date.now()}`,
          code: matCode.trim().toUpperCase(),
          name: matName.trim(),
          qtyPerUnit: Math.max(0.001, matQty),
          unit: matUnit.trim() || 'kg',
          unitCost: Math.max(0, matCost),
        },
      ],
    });
    setShowAdd(false);
    setSku('');
    setProductName('');
    setMatName('');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1917]/15 pb-4">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Bill of Materials (BOM) & Resep Produksi
          </h1>
          <p className="text-sm text-[#57534E]">
            Daftar komposisi bahan baku, standar tenaga kerja, dan overhead pabrik per SKU produk jadi.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSuperAdmin ? (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Master BOM</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1C1917]/20 bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#92400E]">
              <Lock className="w-3.5 h-3.5" />
              <span>Mode Lihat (Edit Master BOM khusus Super Admin)</span>
            </span>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari SKU, nama produk, atau bahan baku..."
          className="w-full rounded-lg border border-[#1C1917]/25 bg-white pl-9 pr-3 py-2 text-sm text-[#1C1917] focus:border-[#B45309] focus:outline-none"
        />
      </div>

      {/* BOM Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((bom) => {
          const materialUnitCost = bom.materials.reduce(
            (sum, m) => sum + m.qtyPerUnit * m.unitCost,
            0
          );
          const laborUnitCost = bom.laborCostPerBatch / Math.max(1, bom.batchSize);
          const overheadUnitCost =
            bom.overheadCostPerBatch / Math.max(1, bom.batchSize);
          const totalStdPerUnit = Math.round(
            materialUnitCost + laborUnitCost + overheadUnitCost
          );

          return (
            <div
              key={bom.id}
              className="rounded-xl border border-[#1C1917]/20 bg-white p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-[#1C1917]/10 pb-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#B45309]">
                      {bom.sku} · Batch Standar {bom.batchSize.toLocaleString('id-ID')} {bom.unit}
                    </p>
                    <h2 className="font-pixel text-xl font-bold text-[#1C1917] mt-0.5">
                      {bom.productName}
                    </h2>
                  </div>

                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteBom(bom.id)}
                      title="Hapus Master BOM"
                      className="rounded-md border border-[#EF4444]/40 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Materials Table */}
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-[#57534E] border-b border-[#1C1917]/10">
                        <th className="py-1.5 pr-2">Kode</th>
                        <th className="py-1.5 px-2">Bahan Baku</th>
                        <th className="py-1.5 px-2 text-right">Qty/Unit</th>
                        <th className="py-1.5 pl-2 text-right">Harga/Satuan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C1917]/5">
                      {bom.materials.map((m) => (
                        <tr key={m.id}>
                          <td className="py-2 pr-2 font-mono text-[#57534E]">{m.code}</td>
                          <td className="py-2 px-2 font-semibold text-[#1C1917]">
                            {m.name}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-[#1C1917]">
                            {m.qtyPerUnit} {m.unit}
                          </td>
                          <td className="py-2 pl-2 text-right font-mono tabular-nums text-[#57534E]">
                            {formatRupiah(m.unitCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-[#57534E] space-x-3">
                  <span>
                    Tenaga Kerja/Batch:{' '}
                    <strong className="font-mono text-[#1C1917]">
                      {formatRupiah(bom.laborCostPerBatch)}
                    </strong>
                  </span>
                  <span>
                    Overhead/Batch:{' '}
                    <strong className="font-mono text-[#1C1917]">
                      {formatRupiah(bom.overheadCostPerBatch)}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-md bg-[#FEF3C7] border border-[#B45309]/30 px-2.5 py-1">
                  <Layers className="w-3.5 h-3.5 text-[#B45309]" />
                  <span className="font-semibold text-[#1C1917]">
                    HPP Standar: {formatRupiah(totalStdPerUnit)}/{bom.unit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add BOM Modal (Super Admin) */}
      {showAdd && isSuperAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
              <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
                Tambah Master BOM Baru
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kode SKU</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="SKU-BTL-500"
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Produk Jadi</label>
                  <input
                    type="text"
                    required
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Botol Kaca 500ml"
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Batch Size</label>
                  <input
                    type="number"
                    min={1}
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Biaya TK/Batch</label>
                  <input
                    type="number"
                    min={0}
                    value={laborCost}
                    onChange={(e) => setLaborCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Overhead/Batch</label>
                  <input
                    type="number"
                    min={0}
                    value={overheadCost}
                    onChange={(e) => setOverheadCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-[#1C1917]/20 bg-white p-3 space-y-2.5">
                <p className="text-xs font-bold text-[#B45309]">Komponen Bahan Baku Utama</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={matCode}
                    onChange={(e) => setMatCode(e.target.value)}
                    placeholder="Kode Material"
                    className="rounded border border-[#1C1917]/25 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={matName}
                    onChange={(e) => setMatName(e.target.value)}
                    placeholder="Nama Bahan Baku"
                    className="rounded border border-[#1C1917]/25 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="number"
                    step="0.001"
                    min={0.001}
                    value={matQty}
                    onChange={(e) => setMatQty(Number(e.target.value) || 0.1)}
                    placeholder="Qty/unit"
                    className="rounded border border-[#1C1917]/25 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={matUnit}
                    onChange={(e) => setMatUnit(e.target.value)}
                    placeholder="Satuan (kg)"
                    className="rounded border border-[#1C1917]/25 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={matCost}
                    onChange={(e) => setMatCost(Number(e.target.value) || 0)}
                    placeholder="Harga/satuan"
                    className="rounded border border-[#1C1917]/25 px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                >
                  Simpan BOM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
