'use client';

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  FileSpreadsheet,
  FileText,
  Layers,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ErpState, MachineStatus } from '@/lib/erp-types';
import { computeAnalyticsSummary, formatRupiah } from '@/lib/erp-storage';

interface AnalyticsDashboardProps {
  state: ErpState;
  onUpdateMachineStatus: (machineId: string, status: MachineStatus) => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

export function AnalyticsDashboard({
  state,
  onUpdateMachineStatus,
  onExportExcel,
  onExportPdf,
}: AnalyticsDashboardProps) {
  const [periodMode, setPeriodMode] = useState<'harian' | 'bulanan'>('harian');
  const summary = computeAnalyticsSummary(state);

  const periodMultiplier = periodMode === 'bulanan' ? 22 : 1;

  const lineChartData = summary.lineComparison.map((item) => ({
    line: item.line,
    actual: item.actual * periodMultiplier,
    target: item.target * periodMultiplier,
    pct:
      item.target > 0
        ? Math.round((item.actual / item.target) * 100)
        : 0,
  }));

  const maxOutputVal = Math.max(
    100,
    ...lineChartData.flatMap((d) => [d.actual, d.target])
  );

  const maxDowntimeHours = Math.max(
    1,
    ...summary.downtimePareto.map((d) => d.hours)
  );

  const kpiCards = [
    {
      label: 'OEE Score Pabrik',
      value: `${summary.oeeScore}%`,
      sub: 'Target kelas dunia: ≥ 85%',
      icon: Activity,
      tone: summary.oeeScore >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]',
    },
    {
      label: 'Total Output Produksi',
      value: `${summary.totalOutput.toLocaleString('id-ID')}`,
      sub: `unit dari target ${summary.totalTarget.toLocaleString('id-ID')}`,
      icon: Layers,
      tone: 'text-[#B45309]',
    },
    {
      label: 'First Pass Yield (QC)',
      value: `${summary.qcPassRate}%`,
      sub: `${state.qcLogs.length} lot terinspeksi`,
      icon: CheckCircle2,
      tone: 'text-[#10B981]',
    },
    {
      label: 'Total Downtime Mesin',
      value: `${summary.totalDowntimeHours} jam`,
      sub: `${state.downtimeLogs.length} kejadian tercatat`,
      icon: Clock,
      tone: 'text-[#EF4444]',
    },
    {
      label: 'Tingkat Scrap / Reject',
      value: `${summary.scrapRate}%`,
      sub: 'Batas toleransi standar: 3.0%',
      icon: AlertTriangle,
      tone: summary.scrapRate <= 3 ? 'text-[#10B981]' : 'text-[#EF4444]',
    },
    {
      label: 'Work Order Aktif (WIP)',
      value: `${summary.activeWipCount}`,
      sub: `dari ${state.workOrders.length} total WO`,
      icon: Cpu,
      tone: 'text-[#3B82F6]',
    },
  ];

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1C1917]/15 pb-4">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#1C1917]">
            Analitik Manufaktur & Produksi
          </h1>
          <p className="text-sm text-[#57534E]">
            Evaluasi OEE, capaian target per lini, akar penyebab downtime (Pareto), utilisasi mesin, dan varians biaya batch.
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

      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#1C1917]/20 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#57534E]">
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 shrink-0 ${kpi.tone}`} />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1C1917]">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-[#57534E]">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* 2. Output Aktual vs Target + 3. OEE Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grafik Output Aktual vs Target Produksi */}
        <div className="lg:col-span-7 rounded-xl border border-[#1C1917]/20 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
                Output Aktual vs Target Produksi
              </h2>
              <p className="text-xs text-[#57534E]">
                Perbandingan capaian unit per lini produksi
              </p>
            </div>

            <div className="flex items-center rounded-lg border border-[#1C1917]/20 bg-[#F8F7F4] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPeriodMode('harian')}
                className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                  periodMode === 'harian'
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Batch Aktif
              </button>
              <button
                type="button"
                onClick={() => setPeriodMode('bulanan')}
                className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                  periodMode === 'bulanan'
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Proyeksi Bulanan
              </button>
            </div>
          </div>

          {/* Responsive SVG Grouped Bar Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 540 240"
              className="w-full h-auto min-w-[360px]"
              role="img"
              aria-label="Grafik Output Aktual vs Target Produksi per Lini"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 195 - ratio * 155;
                const val = Math.round(maxOutputVal * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1="56"
                      y1={y}
                      x2="520"
                      y2={y}
                      stroke="#1C1917"
                      strokeOpacity="0.08"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="48"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#57534E"
                      fontFamily="monospace"
                    >
                      {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                    </text>
                  </g>
                );
              })}

              {lineChartData.map((d, idx) => {
                const groupX = 95 + idx * 145;
                const targetH = (d.target / maxOutputVal) * 155;
                const actualH = (d.actual / maxOutputVal) * 155;
                return (
                  <g key={d.line}>
                    {/* Target bar */}
                    <rect
                      x={groupX}
                      y={195 - targetH}
                      width="36"
                      height={targetH}
                      rx="3"
                      fill="#FBBF24"
                      stroke="#1C1917"
                      strokeWidth="1.2"
                    />
                    <text
                      x={groupX + 18}
                      y={189 - targetH}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#57534E"
                      fontFamily="monospace"
                    >
                      {d.target.toLocaleString('id-ID')}
                    </text>

                    {/* Actual bar */}
                    <rect
                      x={groupX + 44}
                      y={195 - actualH}
                      width="36"
                      height={actualH}
                      rx="3"
                      fill="#B45309"
                      stroke="#1C1917"
                      strokeWidth="1.2"
                    />
                    <text
                      x={groupX + 62}
                      y={189 - actualH}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#1C1917"
                      fontFamily="monospace"
                    >
                      {d.actual.toLocaleString('id-ID')}
                    </text>

                    {/* Line Label */}
                    <text
                      x={groupX + 40}
                      y="214"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#1C1917"
                    >
                      {d.line}
                    </text>
                    <text
                      x={groupX + 40}
                      y="229"
                      textAnchor="middle"
                      fontSize="10"
                      fill="#B45309"
                      fontWeight="600"
                    >
                      Capaian {d.pct}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-2 flex items-center justify-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-xs bg-[#FBBF24] border border-[#1C1917]" />
              <span className="text-[#57534E] font-medium">Target Produksi</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-xs bg-[#B45309] border border-[#1C1917]" />
              <span className="text-[#1C1917] font-semibold">Output Aktual</span>
            </div>
          </div>
        </div>

        {/* 3. Analisis OEE Breakdown */}
        <div className="lg:col-span-5 rounded-xl border border-[#1C1917]/20 bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Analisis OEE Breakdown
            </h2>
            <p className="text-xs text-[#57534E]">
              Overall Equipment Effectiveness = Availability × Performance × Quality
            </p>

            {/* Formula Summary Box */}
            <div className="mt-4 rounded-xl border border-[#1C1917]/20 bg-[#FEF3C7] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#92400E]">
                  Skor OEE Gabungan Pabrik
                </p>
                <p className="mt-1 font-mono text-xs text-[#57534E] tabular-nums">
                  {summary.avgAvailability}% × {summary.avgPerformance}% × {summary.avgQuality}%
                </p>
              </div>
              <div className="text-right">
                <span className="font-pixel text-3xl font-bold tabular-nums text-[#1C1917]">
                  {summary.oeeScore}%
                </span>
              </div>
            </div>

            {/* 3 OEE Pillars */}
            <div className="mt-5 space-y-4">
              {[
                {
                  name: 'Availability (Ketersediaan Mesin)',
                  val: summary.avgAvailability,
                  color: '#3B82F6',
                  desc: 'Waktu operasi aktual dibanding jadwal shift',
                },
                {
                  name: 'Performance (Kecepatan Siklus)',
                  val: summary.avgPerformance,
                  color: '#F59E0B',
                  desc: 'Kecepatan output aktual terhadap standar ideal',
                },
                {
                  name: 'Quality (Kualitas Good Unit)',
                  val: summary.avgQuality,
                  color: '#10B981',
                  desc: 'Rasio unit lolos QC tanpa rework atau scrap',
                },
              ].map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#1C1917]">{item.name}</span>
                    <span className="font-mono font-bold tabular-nums text-[#1C1917]">
                      {item.val}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#F8F7F4] border border-[#1C1917]/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, item.val)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#57534E]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Pareto Downtime + 5. Machine Status & Capacity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Analisis Penyebab Downtime Mesin (Pareto) */}
        <div className="lg:col-span-6 rounded-xl border border-[#1C1917]/20 bg-white p-5">
          <div className="mb-4">
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Pareto Penyebab Downtime Mesin
            </h2>
            <p className="text-xs text-[#57534E]">
              Pengelompokan jam henti berdasarkan kategori kendala beserta kurva kumulatif
            </p>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 480 220"
              className="w-full h-auto min-w-[340px]"
              role="img"
              aria-label="Diagram Pareto Downtime Mesin"
            >
              {[0, 0.5, 1].map((r) => {
                const y = 175 - r * 135;
                return (
                  <g key={r}>
                    <line
                      x1="44"
                      y1={y}
                      x2="436"
                      y2={y}
                      stroke="#1C1917"
                      strokeOpacity="0.08"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="38"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="9.5"
                      fill="#57534E"
                      fontFamily="monospace"
                    >
                      {(maxDowntimeHours * r).toFixed(1)}j
                    </text>
                    <text
                      x="442"
                      y={y + 4}
                      textAnchor="start"
                      fontSize="9.5"
                      fill="#B45309"
                      fontFamily="monospace"
                    >
                      {Math.round(r * 100)}%
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {summary.downtimePareto.map((d, idx) => {
                const barW = 54;
                const x = 66 + idx * 96;
                const h = (d.hours / maxDowntimeHours) * 135;
                return (
                  <g key={d.category}>
                    <rect
                      x={x}
                      y={175 - h}
                      width={barW}
                      height={h}
                      rx="3"
                      fill={idx === 0 ? '#EF4444' : '#B45309'}
                      stroke="#1C1917"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + barW / 2}
                      y={169 - h}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#1C1917"
                      fontFamily="monospace"
                    >
                      {d.hours}j
                    </text>
                    <text
                      x={x + barW / 2}
                      y="192"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#1C1917"
                    >
                      {d.category}
                    </text>
                    <text
                      x={x + barW / 2}
                      y="206"
                      textAnchor="middle"
                      fontSize="9"
                      fill="#57534E"
                    >
                      {d.pct}% (Kum {d.cumulativePct}%)
                    </text>
                  </g>
                );
              })}

              {/* Cumulative Pareto Line */}
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2.5"
                points={summary.downtimePareto
                  .map((d, idx) => {
                    const cx = 66 + idx * 96 + 27;
                    const cy = 175 - (d.cumulativePct / 100) * 135;
                    return `${cx},${cy}`;
                  })
                  .join(' ')}
              />
              {summary.downtimePareto.map((d, idx) => {
                const cx = 66 + idx * 96 + 27;
                const cy = 175 - (d.cumulativePct / 100) * 135;
                return (
                  <circle
                    key={`pt-${d.category}`}
                    cx={cx}
                    cy={cy}
                    r="4"
                    fill="#1C1917"
                    stroke="#FBBF24"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Status & Utilisasi Kapasitas Mesin */}
        <div className="lg:col-span-6 rounded-xl border border-[#1C1917]/20 bg-white p-5">
          <div className="mb-4">
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Status & Utilisasi Kapasitas Mesin
            </h2>
            <p className="text-xs text-[#57534E]">
              Beban kerja lini produksi saat ini — ubah status operasional mesin secara langsung
            </p>
          </div>

          <div className="space-y-4">
            {state.machines.map((m) => {
              const statusColor =
                m.status === 'Running'
                  ? 'bg-[#10B981]/15 text-[#065F46] border-[#10B981]/40'
                  : m.status === 'Idle'
                  ? 'bg-[#F59E0B]/15 text-[#92400E] border-[#F59E0B]/40'
                  : 'bg-[#EF4444]/15 text-[#991B1B] border-[#EF4444]/40';

              const barColor =
                m.status === 'Running'
                  ? '#10B981'
                  : m.status === 'Idle'
                  ? '#F59E0B'
                  : '#EF4444';

              return (
                <div
                  key={m.id}
                  className="rounded-lg border border-[#1C1917]/15 bg-[#F8F7F4] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono font-semibold text-[#B45309]">
                        {m.line} · {m.code} {m.currentWo ? `· ${m.currentWo}` : ''}
                      </p>
                      <h3 className="text-sm font-bold text-[#1C1917]">{m.name}</h3>
                    </div>

                    <select
                      value={m.status}
                      onChange={(e) =>
                        onUpdateMachineStatus(m.id, e.target.value as MachineStatus)
                      }
                      aria-label={`Ubah status mesin ${m.name}`}
                      className={`rounded-md border px-2.5 py-1 text-xs font-bold cursor-pointer ${statusColor}`}
                    >
                      <option value="Running">Running</option>
                      <option value="Idle">Idle</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#57534E]">
                        Utilisasi Kapasitas ({m.targetPerHour} unit/jam)
                      </span>
                      <span className="font-mono font-bold tabular-nums text-[#1C1917]">
                        {m.capacityUtilization}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white border border-[#1C1917]/15 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${m.capacityUtilization}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6. Perbandingan Biaya Produksi vs Standar (Cost Variance) */}
      <div className="rounded-xl border border-[#1C1917]/20 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-lg font-bold text-[#1C1917]">
              Perbandingan Biaya Produksi vs Standar (Cost Variance)
            </h2>
            <p className="text-xs text-[#57534E]">
              Analisis selisih biaya bahan baku, tenaga kerja langsung, dan overhead pabrik untuk seluruh batch aktif & selesai
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#1C1917] text-xs font-bold text-[#57534E]">
                <th className="py-2.5 pr-4">Komponen Biaya</th>
                <th className="py-2.5 px-4 text-right">Biaya Standar (BOM)</th>
                <th className="py-2.5 px-4 text-right">Biaya Aktual</th>
                <th className="py-2.5 px-4 text-right">Selisih (Variance)</th>
                <th className="py-2.5 pl-4 text-right">Status Efisiensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1917]/10">
              {summary.costVariance.map((row) => {
                const isFavorable = row.variance <= 0;
                return (
                  <tr key={row.category} className="hover:bg-[#F8F7F4]">
                    <td className="py-3 pr-4 font-semibold text-[#1C1917]">
                      {row.category}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#57534E]">
                      {formatRupiah(row.standardCost)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1C1917]">
                      {formatRupiah(row.actualCost)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-bold ${
                        isFavorable ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      {row.variance > 0 ? '+' : ''}
                      {formatRupiah(row.variance)} ({row.variancePct > 0 ? '+' : ''}
                      {row.variancePct}%)
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          isFavorable ? 'text-[#10B981]' : 'text-[#EF4444]'
                        }`}
                      >
                        {isFavorable ? (
                          <>
                            <TrendingDown className="w-3.5 h-3.5" />
                            <span>Efisien (Favorable)</span>
                          </>
                        ) : (
                          <>
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>Melebihi Standar</span>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
