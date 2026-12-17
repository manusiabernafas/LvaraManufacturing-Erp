'use client';

import React, { useState } from 'react';
import {
  Upload,
  Trash2,
  Lock,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Building2,
} from 'lucide-react';
import { KopSuratConfig, UserAccount } from '@/lib/erp-types';

interface KopSuratModuleProps {
  kop: KopSuratConfig;
  currentUser: UserAccount;
  onSaveKop: (nextKop: KopSuratConfig) => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

export function KopSuratModule({
  kop,
  currentUser,
  onSaveKop,
  onExportExcel,
  onExportPdf,
}: KopSuratModuleProps) {
  const [form, setForm] = useState<KopSuratConfig>(kop);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSuperAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const updated = { ...form, logoBase64: result };
      setForm(updated);
      onSaveKop(updated);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2500);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    if (!isSuperAdmin) return;
    const updated = { ...form, logoBase64: '' };
    setForm(updated);
    onSaveKop(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onSaveKop(form);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const previewDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1C1917]/15 pb-4">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Custom Kop Surat & Logo Laporan
          </h1>
          <p className="text-sm text-[#57534E]">
            Konfigurasi identitas perusahaan, logo, NPWP, dan tanda tangan yang disematkan otomatis pada setiap file Export PDF dan Excel (.xlsx).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportExcel}
            className="flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#FDE68A] cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#B45309]" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {!isSuperAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] px-4 py-3 text-sm text-[#92400E]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Anda masuk sebagai <strong>Admin Produksi</strong> (Mode Pratinjau). Hanya <strong>Super Admin</strong> yang dapat mengubah Kop Surat, Logo, dan Tanda Tangan Laporan.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Konfigurasi (Left) */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-xl border border-[#1C1917]/20 bg-white p-5 space-y-4"
        >
          <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
            Pengaturan Identitas & Logo
          </h2>

          {/* Upload Logo */}
          <div className="rounded-lg border border-dashed border-[#B45309] bg-[#F8F7F4] p-4">
            <label className="block text-xs font-bold text-[#1C1917] mb-2">
              Logo Perusahaan (PNG / JPG — disimpan lokal)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {form.logoBase64 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.logoBase64}
                  alt="Logo Perusahaan"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-lg border border-[#1C1917]/20 bg-white object-contain p-1"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#1C1917]/20 bg-white text-[#B45309]">
                  <Building2 className="w-6 h-6" />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isSuperAdmin
                      ? 'bg-[#B45309] text-white hover:bg-[#92400E] cursor-pointer'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{form.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    disabled={!isSuperAdmin}
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {form.logoBase64 && isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Nama Perusahaan / Pabrik
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Bidang Usaha / Tagline
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Alamat Lengkap Pabrik
            </label>
            <textarea
              rows={2}
              disabled={!isSuperAdmin}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Email Resmi
              </label>
              <input
                type="email"
                disabled={!isSuperAdmin}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Website
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm text-[#1C1917] disabled:bg-[#F8F7F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.npwp}
                onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm font-mono text-[#1C1917] disabled:bg-[#F8F7F4]"
              />
            </div>
          </div>

          <div className="border-t border-[#1C1917]/15 pt-3 space-y-3">
            <p className="text-xs font-bold text-[#B45309]">
              Pengaturan Tanda Tangan Bawah PDF
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Kota Terbit</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-2.5 py-2 text-xs text-[#1C1917] disabled:bg-[#F8F7F4]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jabatan</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signerTitle}
                  onChange={(e) => setForm({ ...form, signerTitle: e.target.value })}
                  className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-2.5 py-2 text-xs text-[#1C1917] disabled:bg-[#F8F7F4]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Penanggung Jawab</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.signerName}
                  onChange={(e) => setForm({ ...form, signerName: e.target.value })}
                  className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-2.5 py-2 text-xs text-[#1C1917] disabled:bg-[#F8F7F4]"
                />
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex items-center justify-between gap-3 pt-2">
              {savedFeedback ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                  <CheckCircle2 className="w-4 h-4" />
                  Tersimpan ke localStorage!
                </span>
              ) : (
                <span className="text-xs text-[#57534E]">
                  Otomatis diterapkan ke PDF & Excel
                </span>
              )}
              <button
                type="submit"
                className="rounded-lg bg-[#B45309] px-5 py-2 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
              >
                Simpan Kop Laporan
              </button>
            </div>
          )}
        </form>

        {/* Live Preview Kop Surat (Right) */}
        <div className="lg:col-span-7 rounded-xl border border-[#1C1917]/20 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Live Preview Kop Laporan (Kertas A4)
            </h2>
            <span className="text-xs font-mono text-[#57534E]">
              Skala Pratinjau Real-Time
            </span>
          </div>

          <div className="rounded-lg border-2 border-[#1C1917]/25 bg-white p-6 sm:p-8 shadow-sm">
            {/* Kop Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {form.logoBase64 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.logoBase64}
                  alt="Pratinjau Logo Kop"
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 object-contain shrink-0 rounded border border-[#1C1917]/15 p-1"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded border border-dashed border-[#B45309]/50 bg-[#FEF3C7]/40 text-center text-[10px] font-semibold text-[#B45309] p-2">
                  Area Logo Perusahaan
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1C1917] uppercase">
                  {form.companyName || 'NAMA PERUSAHAAN'}
                </h3>
                <p className="text-xs font-bold text-[#B45309] mt-0.5">
                  {form.tagline}
                </p>
                <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                  {form.address}
                </p>
                <p className="text-[11px] text-[#57534E] mt-0.5">
                  Telp: {form.phone} · Email: {form.email} · Web: {form.website}
                </p>
                {form.npwp && (
                  <p className="text-[11px] font-mono text-[#57534E]">
                    NPWP: {form.npwp}
                  </p>
                )}
              </div>
            </div>

            {/* Double Divider #1C1917 / #B45309 */}
            <div className="mt-4 space-y-1">
              <div className="h-[3px] w-full bg-[#1C1917]" />
              <div className="h-[1.5px] w-full bg-[#B45309]" />
            </div>

            {/* Sample PDF Table Preview */}
            <div className="mt-6">
              <p className="text-sm font-bold text-[#1C1917]">
                LAPORAN PRODUKSI, OEE & QUALITY CONTROL
              </p>
              <p className="text-[11px] text-[#57534E] mt-0.5">
                Tanggal Cetak: {previewDate} · Pencetak: {currentUser.name} ({currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
              </p>

              <div className="mt-4 overflow-hidden rounded border border-[#1C1917]/20">
                <div className="grid grid-cols-4 bg-[#B45309] px-3 py-2 text-[11px] font-bold text-white">
                  <span>No. WO</span>
                  <span>Produk</span>
                  <span className="text-right">Target</span>
                  <span className="text-right">Aktual</span>
                </div>
                <div className="grid grid-cols-4 px-3 py-2 text-[11px] text-[#1C1917] bg-white border-b border-[#1C1917]/10">
                  <span className="font-mono">WO-2026-1201</span>
                  <span>Botol Kaca 250ml</span>
                  <span className="text-right font-mono">2.500</span>
                  <span className="text-right font-mono font-bold">2.440</span>
                </div>
                <div className="grid grid-cols-4 px-3 py-2 text-[11px] text-[#1C1917] bg-[#FEF3C7]/45">
                  <span className="font-mono">WO-2026-1202</span>
                  <span>Tutup Aluminium 28mm</span>
                  <span className="text-right font-mono">4.000</span>
                  <span className="text-right font-mono font-bold">3.150</span>
                </div>
              </div>
            </div>

            {/* Signature Preview Bottom Right */}
            <div className="mt-8 flex justify-end">
              <div className="w-56 text-left text-xs text-[#1C1917]">
                <p>
                  {form.city || 'Bekasi'}, {previewDate}
                </p>
                <p className="text-[#57534E]">{form.signerTitle}</p>
                <div className="mt-10 border-b border-[#B45309] pb-1" />
                <p className="mt-1 font-bold">{form.signerName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
