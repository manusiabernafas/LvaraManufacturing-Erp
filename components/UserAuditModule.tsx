'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  RotateCcw,
  Lock,
  Trash2,
  UserCheck,
  Search,
} from 'lucide-react';
import { AuditLogEntry, UserAccount, UserRole } from '@/lib/erp-types';

interface UserAuditModuleProps {
  users: UserAccount[];
  auditLog: AuditLogEntry[];
  currentUser: UserAccount;
  onAddUser: (user: Omit<UserAccount, 'id' | 'createdAt' | 'active'>) => void;
  onToggleUserActive: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onResetDemoData: () => void;
}

export function UserAuditModule({
  users,
  auditLog,
  currentUser,
  onAddUser,
  onToggleUserActive,
  onDeleteUser,
  onResetDemoData,
}: UserAuditModuleProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [department, setDepartment] = useState('Produksi Lapangan');
  const [searchLog, setSearchLog] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const isSuperAdmin = currentUser.role === 'super_admin';

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 text-center">
        <div className="rounded-2xl border-2 border-[#1C1917] bg-[#FEF3C7] p-8 pixel-shadow">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917] bg-[#1C1917] text-[#FBBF24]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-pixel text-2xl font-bold text-[#1C1917]">
            Akses Khusus Super Admin
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Halaman Manajemen User, Audit Log aktivitas sistem, dan Reset Data Demo hanya tersedia untuk peran <strong>SUPER ADMIN</strong>.
            Gunakan tombol Switcher di kanan atas atau Login dengan akun <code className="font-mono text-[#B45309]">superadmin@lvaraerpmanufacturing.id</code> (PIN 9999).
          </p>
        </div>
      </div>
    );
  }

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !pin.trim()) return;
    onAddUser({
      name: name.trim(),
      email: email.trim(),
      pin: pin.trim(),
      role,
      department: department.trim() || 'Produksi',
    });
    setName('');
    setEmail('');
    setPin('');
  };

  const filteredLogs = auditLog.filter((a) => {
    const q = searchLog.trim().toLowerCase();
    return (
      !q ||
      a.actorName.toLowerCase().includes(q) ||
      a.action.toLowerCase().includes(q) ||
      a.target.toLowerCase().includes(q) ||
      a.detail.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-8">
      {/* Header + Reset Demo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1917]/15 pb-4">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Manajemen User & Audit Log Sistem
          </h1>
          <p className="text-sm text-[#57534E]">
            Kelola hak akses Admin & Super Admin, pantau seluruh jejak perubahan data, dan reset data demo pabrik.
          </p>
        </div>

        <div className="shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#EF4444] bg-white px-4 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data Demo</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-[#EF4444] bg-[#FEF3C7] p-1.5">
              <span className="text-xs font-semibold text-[#1C1917] px-2">
                Yakin reset semua data?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded bg-[#EF4444] px-3 py-1 text-xs font-bold text-white cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1917] border border-[#1C1917]/20 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* User Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAddUser}
          className="lg:col-span-4 rounded-xl border border-[#1C1917]/20 bg-white p-5 space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#B45309]" />
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Tambah Akun User
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Hendra Gunawan"
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hendra@lvaraerpmanufacturing.id"
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">PIN Akses</label>
              <input
                type="text"
                required
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="3333"
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-2.5 py-2 text-sm font-semibold"
              >
                <option value="admin">Admin Produksi</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Departemen</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#B45309] py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          >
            Simpan Akun Baru
          </button>
        </form>

        {/* Users List */}
        <div className="lg:col-span-8 rounded-xl border border-[#1C1917]/20 bg-white overflow-hidden">
          <div className="border-b border-[#1C1917]/10 px-5 py-3.5">
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Daftar Akun Terdaftar ({users.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#1C1917]/15 bg-[#FEF3C7]/60 text-xs font-bold text-[#1C1917]">
                  <th className="py-2.5 px-4">Nama & Departemen</th>
                  <th className="py-2.5 px-4">Email & PIN</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1917]/10">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8F7F4]">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#1C1917]">{u.name}</p>
                      <p className="text-xs text-[#57534E]">{u.department}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-[#1C1917]">{u.email}</p>
                      <p className="font-mono text-[11px] text-[#57534E]">
                        PIN: {u.pin}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold ${
                          u.role === 'super_admin'
                            ? 'bg-[#1C1917] text-[#FBBF24]'
                            : 'bg-[#FEF3C7] text-[#B45309] border border-[#B45309]/30'
                        }`}
                      >
                        {u.role === 'super_admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <UserCheck className="w-3 h-3" />
                        )}
                        {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={u.id === currentUser.id}
                        onClick={() => onToggleUserActive(u.id)}
                        className={`rounded px-2.5 py-1 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          u.active
                            ? 'bg-[#10B981]/15 text-[#065F46]'
                            : 'bg-[#EF4444]/15 text-[#991B1B]'
                        }`}
                      >
                        {u.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => onDeleteUser(u.id)}
                          className="rounded border border-[#EF4444]/40 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                          title="Hapus User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-xl border border-[#1C1917]/20 bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1C1917]/10 px-5 py-4">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
              Audit Log Perubahan Data ({auditLog.length})
            </h2>
            <p className="text-xs text-[#57534E]">
              Merekam seluruh aktivitas operasional Admin dan Super Admin
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchLog}
              onChange={(e) => setSearchLog(e.target.value)}
              placeholder="Cari aktivitas, user, target..."
              className="w-full rounded-lg border border-[#1C1917]/25 bg-white pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#1C1917]/15 bg-[#F8F7F4] text-xs font-bold text-[#57534E]">
                <th className="py-2.5 px-4">Waktu</th>
                <th className="py-2.5 px-4">User & Role</th>
                <th className="py-2.5 px-4">Aksi</th>
                <th className="py-2.5 px-4">Target</th>
                <th className="py-2.5 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1917]/10">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8F7F4]">
                  <td className="py-2.5 px-4 font-mono text-xs text-[#57534E] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-2.5 px-4">
                    <p className="text-xs font-bold text-[#1C1917]">{log.actorName}</p>
                    <p className="text-[11px] font-mono text-[#B45309]">
                      {log.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                    </p>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs font-bold text-[#1C1917]">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-[#B45309]">
                    {log.target}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[#57534E]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
