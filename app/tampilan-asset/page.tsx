'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { loadActiveUserId, loadErpState } from '@/lib/erp-storage';
import { TampilanAssetModule } from '@/components/TampilanAssetModule';
import { PixelBrandLogo } from '@/components/PixelArt';

const emptySubscribe = () => () => {};

function TampilanAssetRouteClient() {
  const state = loadErpState();
  const activeId = loadActiveUserId();
  const currentUser =
    state.users.find((u) => u.id === activeId && u.active) || state.users[0];

  return (
    <div className="min-h-screen bg-hero-grid text-[#1C1917]">
      <header className="sticky top-0 z-40 border-b-2 border-[#1C1917] bg-[#F8F7F4]/95 backdrop-blur-sm px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <PixelBrandLogo size={28} />
            <span className="font-pixel text-lg sm:text-xl font-bold text-[#1C1917]">
              LvaraERPmanufacturing
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1C1917] bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-bold text-[#1C1917] hover:bg-[#FDE68A]"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Kembali ke Aplikasi ERP</span>
          </Link>
        </div>
      </header>

      <TampilanAssetModule state={state} currentUser={currentUser} />
    </div>
  );
}

export default function TampilanAssetPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="min-h-screen bg-hero-grid flex items-center justify-center">
        <div className="rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] px-6 py-4 font-pixel text-lg font-bold text-[#1C1917]">
          Memuat Tampilan Asset...
        </div>
      </div>
    );
  }

  return <TampilanAssetRouteClient />;
}
