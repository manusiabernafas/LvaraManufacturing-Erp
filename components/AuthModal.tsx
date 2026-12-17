'use client';

import React, { useState } from 'react';
import { ShieldCheck, UserCheck, X, KeyRound } from 'lucide-react';
import { UserAccount } from '@/lib/erp-types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  users: UserAccount[];
  currentUser: UserAccount;
  onLoginSuccess: (user: UserAccount) => void;
}

export function AuthModal({
  open,
  onClose,
  users,
  currentUser,
  onLoginSuccess,
}: AuthModalProps) {
  const [email, setEmail] = useState(currentUser.email);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.pin === pin.trim() &&
        u.active
    );
    if (!found) {
      setError('Email atau PIN tidak sesuai, atau akun sedang nonaktif.');
      return;
    }
    onLoginSuccess(found);
    setPin('');
    onClose();
  };

  const handleQuickDemo = (demoEmail: string, demoPin: string) => {
    const found = users.find(
      (u) => u.email.toLowerCase() === demoEmail.toLowerCase() && u.active
    );
    if (found) {
      onLoginSuccess(found);
      onClose();
    } else {
      setEmail(demoEmail);
      setPin(demoPin);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FEF3C7] border border-[#1C1917] text-[#B45309]">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-pixel text-xl font-bold text-[#1C1917]">
                Login Operator & Manajemen
              </h2>
              <p className="text-xs text-[#57534E]">
                Aktif saat ini: {currentUser.name} ({currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Demo Account Quick Login Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickDemo('admin@lvaraerpmanufacturing.id', '1111')}
            className="flex flex-col items-start rounded-lg border border-[#1C1917] bg-[#FEF3C7] p-3 text-left hover:bg-[#FDE68A] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
              <UserCheck className="w-3.5 h-3.5" />
              ADMIN PRODUKSI
            </span>
            <span className="mt-1 text-[11px] font-mono text-[#1C1917] truncate w-full">
              admin@lvaraerpmanufacturing.id
            </span>
            <span className="text-[11px] font-mono text-[#57534E]">PIN: 1111</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickDemo('superadmin@lvaraerpmanufacturing.id', '9999')
            }
            className="flex flex-col items-start rounded-lg border border-[#1C1917] bg-[#1C1917] p-3 text-left hover:bg-[#292524] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
              <ShieldCheck className="w-3.5 h-3.5" />
              SUPER ADMIN
            </span>
            <span className="mt-1 text-[11px] font-mono text-white truncate w-full">
              superadmin@lvaraerpmanufacturing.id
            </span>
            <span className="text-[11px] font-mono text-[#D6D3D1]">PIN: 9999</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Email Akun
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@lvaraerpmanufacturing.id"
              className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#B45309] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              PIN Akses (4 digit)
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
              maxLength={8}
              placeholder="Masukkan PIN (misal 1111 atau 9999)"
              className="w-full rounded-lg border border-[#1C1917]/30 bg-white px-3 py-2 text-sm font-mono text-[#1C1917] focus:border-[#B45309] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-md bg-[#EF4444]/10 border border-[#EF4444]/40 px-3 py-2 text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#1C1917]/30 bg-white py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#F8F7F4] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#B45309] py-2 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
