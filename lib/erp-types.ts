export type UserRole = 'admin' | 'super_admin';

export type ProductionLine = 'Lini A' | 'Lini B' | 'Lini C';

export type WorkOrderStatus = 'Terjadwal' | 'Diproduksi' | 'QC' | 'Selesai';

export type MachineStatus = 'Running' | 'Idle' | 'Maintenance';

export type QcStatus = 'Passed' | 'Hold' | 'Reject';

export type DowntimeCategory =
  | 'Maintenance'
  | 'Ganti Cetakan'
  | 'Bahan Kosong'
  | 'Listrik/Utilitas';

export type AppTab =
  | 'beranda'
  | 'analitik'
  | 'work-order'
  | 'bom'
  | 'qc-downtime'
  | 'kop-logo'
  | 'user-audit'
  | 'tampilan-asset';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: UserRole;
  department: string;
  active: boolean;
  createdAt: string;
}

export interface WoMaterialNeed {
  name: string;
  qty: number;
  unit: string;
}

export interface WorkOrder {
  id: string;
  woNumber: string;
  productName: string;
  sku: string;
  line: ProductionLine;
  targetQty: number;
  actualQty: number;
  rejectQty: number;
  status: WorkOrderStatus;
  pic: string;
  scheduledDate: string;
  dueDate: string;
  standardCostPerUnit: number;
  actualCostPerUnit: number;
  materials: WoMaterialNeed[];
  scrapApproved: boolean;
  scrapNotes?: string;
  notes?: string;
  updatedAt: string;
}

export interface BomMaterialItem {
  id: string;
  code: string;
  name: string;
  qtyPerUnit: number;
  unit: string;
  unitCost: number;
}

export interface BomItem {
  id: string;
  sku: string;
  productName: string;
  unit: string;
  batchSize: number;
  materials: BomMaterialItem[];
  laborCostPerBatch: number;
  overheadCostPerBatch: number;
  updatedAt: string;
}

export interface MachineLine {
  id: string;
  code: string;
  name: string;
  line: ProductionLine;
  status: MachineStatus;
  capacityUtilization: number;
  targetPerHour: number;
  availabilityPct: number;
  performancePct: number;
  qualityPct: number;
  currentWo?: string;
}

export interface QcLog {
  id: string;
  lotNumber: string;
  woNumber: string;
  productName: string;
  line: ProductionLine;
  sampleQty: number;
  passedQty: number;
  failedQty: number;
  status: QcStatus;
  inspector: string;
  defectReason: string;
  inspectedAt: string;
}

export interface DowntimeLog {
  id: string;
  machineName: string;
  line: ProductionLine;
  category: DowntimeCategory;
  durationHours: number;
  description: string;
  reportedBy: string;
  loggedAt: string;
}

export interface KopSuratConfig {
  logoBase64: string;
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  city: string;
  signerTitle: string;
  signerName: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  target: string;
  detail: string;
}

export interface AiWorkOrderDraft {
  productName: string;
  sku: string;
  targetQty: number;
  line: ProductionLine;
  pic: string;
  estimatedHours: number;
  materials: WoMaterialNeed[];
  notes: string;
}

export interface ErpState {
  workOrders: WorkOrder[];
  boms: BomItem[];
  machines: MachineLine[];
  qcLogs: QcLog[];
  downtimeLogs: DowntimeLog[];
  kopLaporan: KopSuratConfig;
  auditLog: AuditLogEntry[];
  users: UserAccount[];
}
