'use client';

import React, { useState } from 'react';
import {
  Download,
  Menu,
  X,
  UserCheck,
  Wifi,
  WifiOff,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { AppTab, UserAccount, UserRole } from '@/lib/erp-types';
import { PixelBrandLogo } from './PixelArt';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  currentUser: UserAccount;
  onOpenLoginModal: () => void;
  onQuickSwitchRole: (role: UserRole) => void;
  isOnline: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  canNativeInstall: boolean;
  onInstallPwa: () => Promise<'accepted' | 'dismissed' | 'manual'>;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'analitik', label: 'Analitik' },
  { id: 'work-order', label: 'Work Order' },
  { id: 'bom', label: 'BOM' },
  { id: 'qc-downtime', label: 'QC & Mesin' },
  { id: 'kop-logo', label: 'Kop & Logo' },
  { id: 'user-audit', label: 'User & Audit' },
  { id: 'tampilan-asset', label: 'Tampilan Asset' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  currentUser,
  onOpenLoginModal,
  onQuickSwitchRole,
  isOnline,
  isInstalled,
  isIOS,
  onInstallPwa,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPwaGuide, setShowPwaGuide] = useState(false);

  const handleInstallClick = async () => {
    const result = await onInstallPwa();
    if (result === 'manual') {
      setShowPwaGuide(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b-2 border-[#1C1917] bg-[#F8F7F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-2.5 lg:px-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => onSelectTab('beranda')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B45309] rounded"
          >
            <PixelBrandLogo size={28} />
            <span className="font-pixel text-lg sm:text-xl font-bold tracking-tight text-[#1C1917]">
              LvaraERPmanufacturing
            </span>
          </button>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav
            className="hidden xl:flex items-center gap-1"
            aria-label="Navigasi utama ERP"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`px-2.5 py-1.5 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: PWA Install + Offline Status + Role Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Offline-first indicator */}
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold whitespace-nowrap shrink-0 ${
                isOnline
                  ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#065F46]'
                  : 'border-[#F59E0B]/50 bg-[#FEF3C7] text-[#92400E]'
              }`}
              title={
                isOnline
                  ? 'Terhubung & Tersimpan Offline-First di localStorage'
                  : 'Mode Offline Aktif — Data aman di localStorage'
              }
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'ONLINE' : 'OFFLINE READY'}</span>
            </div>

            {/* Quick Role Switcher + Login Modal Trigger */}
            <div className="flex items-center rounded-lg border border-[#1C1917] bg-white overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  onQuickSwitchRole(
                    currentUser.role === 'super_admin' ? 'admin' : 'super_admin'
                  )
                }
                title="Klik untuk ganti cepat antara Admin & Super Admin"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  currentUser.role === 'super_admin'
                    ? 'bg-[#1C1917] text-[#FBBF24]'
                    : 'bg-[#FEF3C7] text-[#B45309]'
                }`}
              >
                {currentUser.role === 'super_admin' ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5" />
                )}
                <span>
                  {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#F8F7F4] border-l border-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
            </div>

            {/* Install Aplikasi (PWA) */}
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="hidden md:flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#92400E] transition-colors whitespace-nowrap shrink-0 cursor-pointer border border-[#1C1917]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install Aplikasi (PWA)</span>
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden flex items-center justify-center w-9 h-9 rounded-lg border border-[#1C1917] bg-white text-[#1C1917] cursor-pointer"
              aria-label="Toggle Menu Navigasi"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Responsive Sub-Nav for Tablet & Mobile */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-[#1C1917]/15 bg-[#F8F7F4] px-4 py-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                      isActive
                        ? 'bg-[#B45309] text-white'
                        : 'bg-white border border-[#1C1917]/20 text-[#1C1917]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#B45309] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install Aplikasi (PWA)</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* PWA Install Guide Modal (iOS / Desktop Browser Fallback) */}
      {showPwaGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-[#1C1917] bg-[#F8F7F4] p-6 pixel-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FEF3C7] border border-[#1C1917] text-[#B45309]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-pixel text-lg font-bold text-[#1C1917]">
                    Install LvaraERPmanufacturing
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    Mode Aplikasi Mandiri (Standalone PWA)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPwaGuide(false)}
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-[#1C1917]/20 bg-white p-4 text-sm text-[#1C1917] space-y-2.5">
              {isIOS ? (
                <>
                  <p className="font-semibold text-[#B45309]">
                    Panduan Install di iPhone / iPad (Safari):
                  </p>
                  <ol className="list-decimal pl-5 space-y-1 text-[#57534E]">
                    <li>
                      Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                    </li>
                    <li>
                      Gulir ke bawah dan pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      Ketuk <strong>Tambah</strong> untuk menjalankan LvaraERP offline-ready.
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[#B45309]">
                    Panduan Install di Chrome / Edge / Android:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1 text-[#57534E]">
                    <li>
                      Buka menu browser (ikon titik tiga <strong>⋮</strong> di kanan atas) atau ikon install di bilah alamat.
                    </li>
                    <li>
                      Pilih <strong>Install LvaraERPmanufacturing</strong> atau <strong>Tambahkan ke layar utama</strong>.
                    </li>
                    <li>
                      Seluruh data Work Order, BOM, QC, dan Kop Surat tersimpan lokal secara otomatis (Offline Ready).
                    </li>
                  </ol>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowPwaGuide(false)}
              className="mt-4 w-full rounded-lg bg-[#B45309] py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
