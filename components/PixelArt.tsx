'use client';

import React from 'react';

export function PixelBrandLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className="pixelated shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="16" height="16" fill="#1C1917" />
      <rect x="1" y="1" width="14" height="14" fill="#FEF3C7" />
      <rect x="6" y="2" width="4" height="2" fill="#1C1917" />
      <rect x="6" y="12" width="4" height="2" fill="#1C1917" />
      <rect x="2" y="6" width="2" height="4" fill="#1C1917" />
      <rect x="12" y="6" width="2" height="4" fill="#1C1917" />
      <rect x="3" y="3" width="2" height="2" fill="#1C1917" />
      <rect x="11" y="3" width="2" height="2" fill="#1C1917" />
      <rect x="3" y="11" width="2" height="2" fill="#1C1917" />
      <rect x="11" y="11" width="2" height="2" fill="#1C1917" />
      <rect x="4" y="4" width="8" height="8" fill="#B45309" />
      <rect x="5" y="5" width="6" height="6" fill="#FBBF24" />
      <rect x="6" y="6" width="4" height="4" fill="#1C1917" />
      <rect x="7" y="7" width="2" height="2" fill="#FEF3C7" />
    </svg>
  );
}

export function PixelRobotMascot({ className = '' }: { className?: string }) {
  return (
    <svg
      width="84"
      height="84"
      viewBox="0 0 24 24"
      className={`pixelated ${className}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Maskot Robot Manufaktur LvaraERP"
    >
      {/* Brass Sparks */}
      <rect x="2" y="3" width="2" height="2" fill="#FBBF24" />
      <rect x="20" y="2" width="2" height="2" fill="#FBBF24" />
      <rect x="21" y="5" width="1" height="1" fill="#B45309" />

      {/* Antenna */}
      <rect x="11" y="1" width="2" height="2" fill="#FBBF24" />
      <rect x="11" y="3" width="2" height="2" fill="#1C1917" />

      {/* Head Outline */}
      <rect x="5" y="5" width="14" height="10" fill="#1C1917" />
      <rect x="6" y="6" width="12" height="8" fill="#FEF3C7" />

      {/* Ear Gears */}
      <rect x="3" y="8" width="2" height="4" fill="#1C1917" />
      <rect x="4" y="9" width="1" height="2" fill="#B45309" />
      <rect x="19" y="8" width="2" height="4" fill="#1C1917" />
      <rect x="19" y="9" width="1" height="2" fill="#B45309" />

      {/* Visor & Glowing Brass Eyes */}
      <rect x="7" y="8" width="10" height="4" fill="#1C1917" />
      <rect x="8" y="9" width="3" height="2" fill="#FBBF24" />
      <rect x="13" y="9" width="3" height="2" fill="#FBBF24" />

      {/* Copper Body */}
      <rect x="6" y="15" width="12" height="7" fill="#1C1917" />
      <rect x="7" y="16" width="10" height="5" fill="#B45309" />

      {/* Chest Gear Badge */}
      <rect x="10" y="17" width="4" height="3" fill="#FEF3C7" />
      <rect x="11" y="18" width="2" height="1" fill="#1C1917" />

      {/* Arms */}
      <rect x="4" y="16" width="2" height="4" fill="#1C1917" />
      <rect x="18" y="16" width="2" height="4" fill="#1C1917" />

      {/* Base Feet */}
      <rect x="7" y="22" width="3" height="2" fill="#1C1917" />
      <rect x="14" y="22" width="3" height="2" fill="#1C1917" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="relative w-full overflow-hidden select-none" aria-hidden="true">
      {/* Pixel Clouds & Hills above divider */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="w-full h-14 sm:h-18 block pixelated"
        shapeRendering="crispEdges"
      >
        {/* Pixel Brass Clouds */}
        <rect x="110" y="10" width="36" height="8" fill="#FBBF24" opacity="0.55" />
        <rect x="118" y="4" width="20" height="6" fill="#FBBF24" opacity="0.55" />
        <rect x="980" y="14" width="44" height="8" fill="#FBBF24" opacity="0.55" />
        <rect x="990" y="8" width="24" height="6" fill="#FBBF24" opacity="0.55" />

        {/* Brass Pixel Hills */}
        <rect x="0" y="44" width="160" height="28" fill="#FBBF24" />
        <rect x="40" y="34" width="90" height="12" fill="#FBBF24" />
        <rect x="65" y="26" width="40" height="10" fill="#FBBF24" />

        <rect x="860" y="44" width="340" height="28" fill="#FBBF24" />
        <rect x="920" y="32" width="180" height="14" fill="#FBBF24" />
        <rect x="970" y="22" width="80" height="12" fill="#FBBF24" />

        {/* Stepped Pixel Wave Outline (#1C1917) & Copper Fill (#B45309) */}
        <path
          d="M0 56 H120 V48 H200 V40 H320 V48 H440 V56 H560 V48 H680 V40 H800 V48 H920 V56 H1040 V48 H1140 V40 H1200 V72 H0 Z"
          fill="#1C1917"
        />
        <path
          d="M0 60 H124 V52 H204 V44 H316 V52 H436 V60 H564 V52 H684 V44 H796 V52 H916 V60 H1044 V52 H1144 V44 H1200 V72 H0 Z"
          fill="#B45309"
        />
      </svg>
    </div>
  );
}

export function PixelFeatureIcon({ type }: { type: 'analytics' | 'workorder' | 'kop' }) {
  if (type === 'analytics') {
    return (
      <svg
        width="40"
        height="40"
        viewBox="0 0 16 16"
        className="pixelated shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="16" height="16" fill="#1C1917" />
        <rect x="1" y="1" width="14" height="14" fill="#FEF3C7" />
        <rect x="3" y="9" width="2" height="4" fill="#B45309" />
        <rect x="7" y="6" width="2" height="7" fill="#1C1917" />
        <rect x="11" y="3" width="2" height="10" fill="#B45309" />
        <rect x="3" y="4" width="2" height="2" fill="#FBBF24" />
        <rect x="5" y="3" width="2" height="1" fill="#FBBF24" />
      </svg>
    );
  }
  if (type === 'workorder') {
    return (
      <svg
        width="40"
        height="40"
        viewBox="0 0 16 16"
        className="pixelated shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="16" height="16" fill="#1C1917" />
        <rect x="1" y="1" width="14" height="14" fill="#FEF3C7" />
        <rect x="5" y="2" width="6" height="2" fill="#1C1917" />
        <rect x="3" y="3" width="10" height="10" fill="#FBBF24" />
        <rect x="4" y="4" width="8" height="8" fill="#FEF3C7" />
        <rect x="5" y="6" width="6" height="1" fill="#1C1917" />
        <rect x="5" y="8" width="4" height="1" fill="#B45309" />
        <rect x="5" y="10" width="5" height="1" fill="#1C1917" />
      </svg>
    );
  }
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 16 16"
      className="pixelated shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="16" height="16" fill="#1C1917" />
      <rect x="1" y="1" width="14" height="14" fill="#FEF3C7" />
      <rect x="3" y="3" width="10" height="3" fill="#B45309" />
      <rect x="4" y="4" width="2" height="1" fill="#FBBF24" />
      <rect x="3" y="7" width="10" height="1" fill="#1C1917" />
      <rect x="3" y="9" width="7" height="1" fill="#57534E" />
      <rect x="3" y="11" width="10" height="2" fill="#FBBF24" />
    </svg>
  );
}
