import {
  AiWorkOrderDraft,
  AuditLogEntry,
  DowntimeCategory,
  ErpState,
  ProductionLine,
  UserAccount,
  UserRole,
} from './erp-types';
import { INITIAL_ERP_STATE } from './erp-seed';

const STORAGE_KEYS = {
  workOrders: 'lvara_erp_workOrders',
  boms: 'lvara_erp_boms',
  machines: 'lvara_erp_machines',
  qcLogs: 'lvara_erp_qcLogs',
  downtimeLogs: 'lvara_erp_downtimeLogs',
  kopLaporan: 'lvara_erp_kopLaporan',
  auditLog: 'lvara_erp_auditLog',
  users: 'lvara_erp_users',
  activeUserId: 'lvara_erp_activeUserId',
};

function safeParse<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadErpState(): ErpState {
  if (typeof window === 'undefined') return INITIAL_ERP_STATE;
  return {
    workOrders: safeParse(STORAGE_KEYS.workOrders, INITIAL_ERP_STATE.workOrders),
    boms: safeParse(STORAGE_KEYS.boms, INITIAL_ERP_STATE.boms),
    machines: safeParse(STORAGE_KEYS.machines, INITIAL_ERP_STATE.machines),
    qcLogs: safeParse(STORAGE_KEYS.qcLogs, INITIAL_ERP_STATE.qcLogs),
    downtimeLogs: safeParse(STORAGE_KEYS.downtimeLogs, INITIAL_ERP_STATE.downtimeLogs),
    kopLaporan: safeParse(STORAGE_KEYS.kopLaporan, INITIAL_ERP_STATE.kopLaporan),
    auditLog: safeParse(STORAGE_KEYS.auditLog, INITIAL_ERP_STATE.auditLog),
    users: safeParse(STORAGE_KEYS.users, INITIAL_ERP_STATE.users),
  };
}

export function saveErpState(state: ErpState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.workOrders, JSON.stringify(state.workOrders));
    window.localStorage.setItem(STORAGE_KEYS.boms, JSON.stringify(state.boms));
    window.localStorage.setItem(STORAGE_KEYS.machines, JSON.stringify(state.machines));
    window.localStorage.setItem(STORAGE_KEYS.qcLogs, JSON.stringify(state.qcLogs));
    window.localStorage.setItem(STORAGE_KEYS.downtimeLogs, JSON.stringify(state.downtimeLogs));
    window.localStorage.setItem(STORAGE_KEYS.kopLaporan, JSON.stringify(state.kopLaporan));
    window.localStorage.setItem(STORAGE_KEYS.auditLog, JSON.stringify(state.auditLog));
    window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
  } catch (err) {
    console.error('Gagal menyimpan ke localStorage:', err);
  }
}

export function loadActiveUserId(): string {
  if (typeof window === 'undefined') return INITIAL_ERP_STATE.users[1].id;
  return (
    window.localStorage.getItem(STORAGE_KEYS.activeUserId) ||
    INITIAL_ERP_STATE.users[1].id
  );
}

export function saveActiveUserId(userId: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.activeUserId, userId);
}

export function resetErpStorage(): ErpState {
  saveErpState(INITIAL_ERP_STATE);
  return INITIAL_ERP_STATE;
}

export function formatTimestampNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function createAuditEntry(
  user: UserAccount,
  action: string,
  target: string,
  detail: string
): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatTimestampNow(),
    actorName: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    action,
    target,
    detail,
  };
}

export function getRoleLabel(role: UserRole): string {
  return role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function parseWorkOrderLocally(
  prompt: string,
  state: ErpState
): AiWorkOrderDraft {
  const lower = prompt.toLowerCase();

  // Extract qty
  const qtyMatch = lower.match(/(\d[\d.,]*)\s*(pcs|unit|buah|botol|box|karton|jerigen)?/i);
  const parsedQty = qtyMatch
    ? Math.max(10, parseInt(qtyMatch[1].replace(/[.,]/g, ''), 10) || 500)
    : 500;

  // Extract line
  let line: ProductionLine = 'Lini A';
  if (lower.includes('lini b') || lower.includes('line b')) line = 'Lini B';
  else if (lower.includes('lini c') || lower.includes('line c')) line = 'Lini C';
  else if (lower.includes('lini a') || lower.includes('line a')) line = 'Lini A';

  // Match existing BOM
  const matchedBom =
    state.boms.find((b) => {
      const words = b.productName.toLowerCase().split(/\s+/);
      return words.some((w) => w.length > 3 && lower.includes(w));
    }) ||
    (lower.includes('tutup')
      ? state.boms[1]
      : lower.includes('jerigen') || lower.includes('hdpe')
      ? state.boms[2]
      : lower.includes('karton') || lower.includes('box')
      ? state.boms[3]
      : state.boms[0]);

  const productName = matchedBom
    ? matchedBom.productName
    : prompt.replace(/buat\s*(work\s*order|wo)?/i, '').trim() || 'Produk Manufaktur Kustom';

  const sku = matchedBom ? matchedBom.sku : `SKU-KST-${String(parsedQty).slice(0, 3)}`;

  const materials = matchedBom
    ? matchedBom.materials.map((m) => ({
        name: m.name,
        qty: Number((m.qtyPerUnit * parsedQty).toFixed(2)),
        unit: m.unit,
      }))
    : [
        { name: 'Bahan Baku Utama', qty: Number((parsedQty * 0.25).toFixed(1)), unit: 'kg' },
        { name: 'Kemasan Sekunder', qty: Math.ceil(parsedQty / 24), unit: 'pcs' },
      ];

  const machine = state.machines.find((m) => m.line === line);
  const rate = machine?.targetPerHour || 200;
  const estimatedHours = Number(Math.max(1, parsedQty / rate).toFixed(1));

  return {
    productName,
    sku,
    targetQty: parsedQty,
    line,
    pic: line === 'Lini B' ? 'Siti Aminah' : line === 'Lini C' ? 'Dedi Kurniawan' : 'Budi Santoso',
    estimatedHours,
    materials,
    notes: `Dibuat otomatis dari perintah AI: "${prompt}"`,
  };
}

export interface AnalyticsSummary {
  oeeScore: number;
  avgAvailability: number;
  avgPerformance: number;
  avgQuality: number;
  totalOutput: number;
  totalTarget: number;
  qcPassRate: number;
  totalDowntimeHours: number;
  scrapRate: number;
  activeWipCount: number;
  lineComparison: {
    line: ProductionLine;
    actual: number;
    target: number;
    reject: number;
  }[];
  downtimePareto: {
    category: DowntimeCategory;
    hours: number;
    pct: number;
    cumulativePct: number;
  }[];
  costVariance: {
    category: string;
    standardCost: number;
    actualCost: number;
    variance: number;
    variancePct: number;
  }[];
}

export function computeAnalyticsSummary(state: ErpState): AnalyticsSummary {
  const mCount = state.machines.length || 1;
  const avgAvailability =
    state.machines.reduce((acc, m) => acc + m.availabilityPct, 0) / mCount;
  const avgPerformance =
    state.machines.reduce((acc, m) => acc + m.performancePct, 0) / mCount;
  const avgQuality =
    state.machines.reduce((acc, m) => acc + m.qualityPct, 0) / mCount;
  const oeeScore =
    ((avgAvailability / 100) * (avgPerformance / 100) * (avgQuality / 100)) * 100;

  const totalOutput = state.workOrders.reduce((acc, wo) => acc + wo.actualQty, 0);
  const totalTarget = state.workOrders.reduce((acc, wo) => acc + wo.targetQty, 0);
  const totalReject = state.workOrders.reduce((acc, wo) => acc + wo.rejectQty, 0);

  const qcTotalSamples = state.qcLogs.reduce((acc, q) => acc + q.sampleQty, 0);
  const qcTotalPassed = state.qcLogs.reduce((acc, q) => acc + q.passedQty, 0);
  const qcPassRate = qcTotalSamples > 0 ? (qcTotalPassed / qcTotalSamples) * 100 : 100;

  const totalDowntimeHours = state.downtimeLogs.reduce(
    (acc, d) => acc + d.durationHours,
    0
  );

  const scrapRate =
    totalOutput + totalReject > 0
      ? (totalReject / (totalOutput + totalReject)) * 100
      : 0;

  const activeWipCount = state.workOrders.filter(
    (w) => w.status === 'Diproduksi' || w.status === 'QC'
  ).length;

  const lines: ProductionLine[] = ['Lini A', 'Lini B', 'Lini C'];
  const lineComparison = lines.map((line) => {
    const wos = state.workOrders.filter((w) => w.line === line);
    return {
      line,
      actual: wos.reduce((acc, w) => acc + w.actualQty, 0),
      target: wos.reduce((acc, w) => acc + w.targetQty, 0),
      reject: wos.reduce((acc, w) => acc + w.rejectQty, 0),
    };
  });

  const categories: DowntimeCategory[] = [
    'Maintenance',
    'Ganti Cetakan',
    'Bahan Kosong',
    'Listrik/Utilitas',
  ];
  const rawPareto = categories
    .map((cat) => ({
      category: cat,
      hours: state.downtimeLogs
        .filter((d) => d.category === cat)
        .reduce((acc, d) => acc + d.durationHours, 0),
    }))
    .sort((a, b) => b.hours - a.hours);

  const totalDt = rawPareto.reduce((acc, item) => acc + item.hours, 0) || 1;
  let running = 0;
  const downtimePareto = rawPareto.map((item) => {
    const pct = (item.hours / totalDt) * 100;
    running += pct;
    return {
      category: item.category,
      hours: Number(item.hours.toFixed(1)),
      pct: Number(pct.toFixed(1)),
      cumulativePct: Number(Math.min(100, running).toFixed(1)),
    };
  });

  // Cost Variance across active/completed production
  const producedWos = state.workOrders.filter((w) => w.actualQty > 0);
  const totalStd = producedWos.reduce(
    (acc, w) => acc + w.standardCostPerUnit * w.actualQty,
    0
  );
  const totalAct = producedWos.reduce(
    (acc, w) => acc + w.actualCostPerUnit * w.actualQty,
    0
  );

  const stdMat = Math.round(totalStd * 0.62);
  const actMat = Math.round(totalAct * 0.64);
  const stdLab = Math.round(totalStd * 0.22);
  const actLab = Math.round(totalAct * 0.21);
  const stdOvh = Math.max(0, totalStd - stdMat - stdLab);
  const actOvh = Math.max(0, totalAct - actMat - actLab);

  const buildVar = (category: string, std: number, act: number) => {
    const variance = act - std;
    const variancePct = std > 0 ? (variance / std) * 100 : 0;
    return {
      category,
      standardCost: std,
      actualCost: act,
      variance,
      variancePct: Number(variancePct.toFixed(1)),
    };
  };

  const costVariance = [
    buildVar('Bahan Baku (Raw Material)', stdMat, actMat),
    buildVar('Tenaga Kerja Langsung (Direct Labor)', stdLab, actLab),
    buildVar('Overhead Pabrik & Energi', stdOvh, actOvh),
  ];

  return {
    oeeScore: Number(oeeScore.toFixed(1)),
    avgAvailability: Number(avgAvailability.toFixed(1)),
    avgPerformance: Number(avgPerformance.toFixed(1)),
    avgQuality: Number(avgQuality.toFixed(1)),
    totalOutput,
    totalTarget,
    qcPassRate: Number(qcPassRate.toFixed(1)),
    totalDowntimeHours: Number(totalDowntimeHours.toFixed(1)),
    scrapRate: Number(scrapRate.toFixed(2)),
    activeWipCount,
    lineComparison,
    downtimePareto,
    costVariance,
  };
}
