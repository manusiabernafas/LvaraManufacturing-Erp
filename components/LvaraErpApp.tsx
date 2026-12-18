'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import {
  AiWorkOrderDraft,
  AppTab,
  BomItem,
  DowntimeLog,
  ErpState,
  KopSuratConfig,
  MachineStatus,
  QcLog,
  UserAccount,
  UserRole,
  WorkOrder,
} from '@/lib/erp-types';
import {
  computeAnalyticsSummary,
  createAuditEntry,
  formatTimestampNow,
  loadActiveUserId,
  loadErpState,
  resetErpStorage,
  saveActiveUserId,
  saveErpState,
} from '@/lib/erp-storage';
import { exportErpToExcel, exportErpToPdf } from '@/lib/export-reports';
import { useOnlineStatus, usePWAInstall } from '@/hooks/use-pwa';
import { Navbar } from './Navbar';
import { AuthModal } from './AuthModal';
import { HeroSection } from './HeroSection';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { WorkOrderModule } from './WorkOrderModule';
import { BomModule } from './BomModule';
import { QcDowntimeModule } from './QcDowntimeModule';
import { KopSuratModule } from './KopSuratModule';
import { UserAuditModule } from './UserAuditModule';
import { TampilanAssetModule } from './TampilanAssetModule';

const emptySubscribe = () => () => {};

export function LvaraErpApp() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="min-h-screen bg-hero-grid flex items-center justify-center">
        <div className="rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] px-6 py-4 font-pixel text-lg font-bold text-[#1C1917] pixel-shadow-sm">
          Memuat LvaraERPmanufacturing...
        </div>
      </div>
    );
  }

  return <LvaraErpClient />;
}

function LvaraErpClient() {
  const [state, setState] = useState<ErpState>(() => loadErpState());
  const [activeUserId, setActiveUserId] = useState<string>(() =>
    loadActiveUserId()
  );
  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [resetVersion, setResetVersion] = useState(0);

  const isOnline = useOnlineStatus();
  const { canNativeInstall, isInstalled, isIOS, install } = usePWAInstall();

  const currentUser =
    state.users.find((u) => u.id === activeUserId && u.active) ||
    state.users[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const commitState = (updater: (prev: ErpState) => ErpState) => {
    setState((prev) => {
      const next = updater(prev);
      saveErpState(next);
      return next;
    });
  };

  const handleQuickSwitchRole = (role: UserRole) => {
    const targetUser =
      state.users.find((u) => u.role === role && u.active) || state.users[0];
    if (targetUser) {
      setActiveUserId(targetUser.id);
      saveActiveUserId(targetUser.id);
      notify(
        `Beralih peran ke ${
          targetUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
        } (${targetUser.name})`
      );
    }
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setActiveUserId(user.id);
    saveActiveUserId(user.id);
    commitState((prev) => ({
      ...prev,
      auditLog: [
        createAuditEntry(
          user,
          'LOGIN',
          'Session',
          `Login sebagai ${user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Selamat datang, ${user.name}!`);
  };

  // AI Draft -> Create WO
  const handleConfirmAiDraft = (draft: AiWorkOrderDraft) => {
    const nextNum = 1201 + state.workOrders.length + Math.floor(Math.random() * 10);
    const woNumber = `WO-2026-${nextNum}`;
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const matchedBom = state.boms.find((b) => b.sku === draft.sku);
    const stdCost = matchedBom
      ? Math.round(
          matchedBom.materials.reduce((s, m) => s + m.qtyPerUnit * m.unitCost, 0) +
            (matchedBom.laborCostPerBatch + matchedBom.overheadCostPerBatch) /
              Math.max(1, matchedBom.batchSize)
        )
      : 6500;

    const newWo: WorkOrder = {
      id: `wo-${Date.now()}`,
      woNumber,
      productName: draft.productName,
      sku: draft.sku,
      line: draft.line,
      targetQty: draft.targetQty,
      actualQty: 0,
      rejectQty: 0,
      status: 'Terjadwal',
      pic: draft.pic,
      scheduledDate: today,
      dueDate: due,
      standardCostPerUnit: stdCost,
      actualCostPerUnit: stdCost,
      materials: draft.materials,
      scrapApproved: true,
      notes: draft.notes,
      updatedAt: new Date().toISOString(),
    };

    commitState((prev) => ({
      ...prev,
      workOrders: [newWo, ...prev.workOrders],
      auditLog: [
        createAuditEntry(
          currentUser,
          'AI_CREATE_WO',
          woNumber,
          `Membuat WO via AI Prompt: ${draft.targetQty} pcs ${draft.productName} di ${draft.line}`
        ),
        ...prev.auditLog,
      ],
    }));
  };

  // Manual WO CRUD
  const handleAddWorkOrder = (
    woData: Omit<WorkOrder, 'id' | 'woNumber' | 'updatedAt'>
  ) => {
    const woNumber = `WO-2026-${1201 + state.workOrders.length + 1}`;
    const newWo: WorkOrder = {
      ...woData,
      id: `wo-${Date.now()}`,
      woNumber,
      updatedAt: new Date().toISOString(),
    };
    commitState((prev) => ({
      ...prev,
      workOrders: [newWo, ...prev.workOrders],
      auditLog: [
        createAuditEntry(
          currentUser,
          'CREATE_WO',
          woNumber,
          `Menambahkan WO ${woData.targetQty} unit ${woData.productName} (${woData.line})`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Work Order ${woNumber} berhasil dibuat.`);
  };

  const handleUpdateWorkOrder = (updatedWo: WorkOrder) => {
    commitState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.map((w) =>
        w.id === updatedWo.id ? updatedWo : w
      ),
      auditLog: [
        createAuditEntry(
          currentUser,
          'UPDATE_WO',
          updatedWo.woNumber,
          `Status: ${updatedWo.status}, Aktual: ${updatedWo.actualQty}, Reject: ${updatedWo.rejectQty}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Progres ${updatedWo.woNumber} diperbarui.`);
  };

  const handleApproveScrap = (woId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const targetWo = state.workOrders.find((w) => w.id === woId);
    commitState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.map((w) =>
        w.id === woId
          ? {
              ...w,
              scrapApproved: true,
              scrapNotes: `Disetujui oleh ${currentUser.name} pada ${formatTimestampNow()}`,
            }
          : w
      ),
      auditLog: [
        createAuditEntry(
          currentUser,
          'APPROVE_SCRAP',
          targetWo?.woNumber || woId,
          `Menyetujui laporan scrap/reject pada ${targetWo?.woNumber || woId}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Scrap pada ${targetWo?.woNumber || 'WO'} telah disetujui.`);
  };

  const handleDeleteWorkOrder = (woId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const targetWo = state.workOrders.find((w) => w.id === woId);
    commitState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.filter((w) => w.id !== woId),
      auditLog: [
        createAuditEntry(
          currentUser,
          'DELETE_WO',
          targetWo?.woNumber || woId,
          `Menghapus Work Order ${targetWo?.woNumber || woId}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Work Order ${targetWo?.woNumber || ''} dihapus.`);
  };

  // BOM CRUD
  const handleAddBom = (bomData: Omit<BomItem, 'id' | 'updatedAt'>) => {
    if (currentUser.role !== 'super_admin') return;
    const newBom: BomItem = {
      ...bomData,
      id: `bom-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    commitState((prev) => ({
      ...prev,
      boms: [newBom, ...prev.boms],
      auditLog: [
        createAuditEntry(
          currentUser,
          'CREATE_BOM',
          bomData.sku,
          `Menambahkan Master BOM ${bomData.productName}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Master BOM ${bomData.sku} ditambahkan.`);
  };

  const handleDeleteBom = (bomId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = state.boms.find((b) => b.id === bomId);
    commitState((prev) => ({
      ...prev,
      boms: prev.boms.filter((b) => b.id !== bomId),
      auditLog: [
        createAuditEntry(
          currentUser,
          'DELETE_BOM',
          target?.sku || bomId,
          `Menghapus Master BOM ${target?.productName || bomId}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Master BOM ${target?.sku || ''} dihapus.`);
  };

  // Machine Status
  const handleUpdateMachineStatus = (machineId: string, status: MachineStatus) => {
    const target = state.machines.find((m) => m.id === machineId);
    commitState((prev) => ({
      ...prev,
      machines: prev.machines.map((m) =>
        m.id === machineId ? { ...m, status } : m
      ),
      auditLog: [
        createAuditEntry(
          currentUser,
          'UPDATE_MACHINE',
          target?.code || machineId,
          `Mengubah status ${target?.name || machineId} menjadi ${status}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Status ${target?.line || 'mesin'} diubah menjadi ${status}.`);
  };

  // QC & Downtime
  const handleAddQcLog = (logData: Omit<QcLog, 'id' | 'inspectedAt'>) => {
    const newLog: QcLog = {
      ...logData,
      id: `qc-${Date.now()}`,
      inspectedAt: formatTimestampNow().slice(0, 16),
    };
    commitState((prev) => ({
      ...prev,
      qcLogs: [newLog, ...prev.qcLogs],
      auditLog: [
        createAuditEntry(
          currentUser,
          'CREATE_QC',
          newLog.lotNumber,
          `Inspeksi QC ${newLog.woNumber}: ${newLog.passedQty}/${newLog.sampleQty} lulus (${newLog.status})`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Inspeksi QC ${newLog.lotNumber} tercatat.`);
  };

  const handleDeleteQcLog = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = state.qcLogs.find((q) => q.id === id);
    commitState((prev) => ({
      ...prev,
      qcLogs: prev.qcLogs.filter((q) => q.id !== id),
      auditLog: [
        createAuditEntry(
          currentUser,
          'DELETE_QC',
          target?.lotNumber || id,
          `Menghapus log inspeksi QC ${target?.lotNumber || id}`
        ),
        ...prev.auditLog,
      ],
    }));
  };

  const handleAddDowntimeLog = (
    dtData: Omit<DowntimeLog, 'id' | 'loggedAt'>
  ) => {
    const newDt: DowntimeLog = {
      ...dtData,
      id: `dt-${Date.now()}`,
      loggedAt: formatTimestampNow().slice(0, 16),
    };
    commitState((prev) => ({
      ...prev,
      downtimeLogs: [newDt, ...prev.downtimeLogs],
      auditLog: [
        createAuditEntry(
          currentUser,
          'LOG_DOWNTIME',
          dtData.line,
          `Downtime ${dtData.category} selama ${dtData.durationHours} jam: ${dtData.description}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Downtime ${dtData.line} (${dtData.durationHours} jam) dicatat.`);
  };

  const handleDeleteDowntimeLog = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    commitState((prev) => ({
      ...prev,
      downtimeLogs: prev.downtimeLogs.filter((d) => d.id !== id),
      auditLog: [
        createAuditEntry(
          currentUser,
          'DELETE_DOWNTIME',
          id,
          'Menghapus log downtime mesin'
        ),
        ...prev.auditLog,
      ],
    }));
  };

  // Kop Surat
  const handleSaveKop = (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    commitState((prev) => ({
      ...prev,
      kopLaporan: nextKop,
      auditLog: [
        createAuditEntry(
          currentUser,
          'UPDATE_KOP',
          'KopLaporan',
          `Memperbarui Kop & Logo untuk ${nextKop.companyName}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify('Kop Surat & Logo laporan diperbarui.');
  };

  // Users & Reset Demo
  const handleAddUser = (
    userData: Omit<UserAccount, 'id' | 'createdAt' | 'active'>
  ) => {
    if (currentUser.role !== 'super_admin') return;
    const newUser: UserAccount = {
      ...userData,
      id: `usr-${Date.now()}`,
      active: true,
      createdAt: new Date().toISOString(),
    };
    commitState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      auditLog: [
        createAuditEntry(
          currentUser,
          'CREATE_USER',
          newUser.email,
          `Menambahkan akun ${newUser.name} (${newUser.role})`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Akun ${newUser.name} berhasil ditambahkan.`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    commitState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, active: !u.active } : u
      ),
      auditLog: [
        createAuditEntry(
          currentUser,
          'TOGGLE_USER',
          userId,
          'Mengubah status aktif akun user'
        ),
        ...prev.auditLog,
      ],
    }));
  };

  const handleDeleteUser = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = state.users.find((u) => u.id === userId);
    commitState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      auditLog: [
        createAuditEntry(
          currentUser,
          'DELETE_USER',
          target?.email || userId,
          `Menghapus akun ${target?.name || userId}`
        ),
        ...prev.auditLog,
      ],
    }));
  };

  const handleResetDemoData = () => {
    if (currentUser.role !== 'super_admin') return;
    const fresh = resetErpStorage();
    setState(fresh);
    setActiveUserId(fresh.users[1].id);
    saveActiveUserId(fresh.users[1].id);
    setResetVersion((v) => v + 1);
    notify('Seluruh data demo manufaktur berhasil direset ke kondisi awal.');
  };

  // Exports
  const handleExportExcel = () => {
    const file = exportErpToExcel(state, currentUser);
    commitState((prev) => ({
      ...prev,
      auditLog: [
        createAuditEntry(
          currentUser,
          'EXPORT_EXCEL',
          file,
          `Mengunduh laporan Excel multi-sheet berkop ${state.kopLaporan.companyName}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Berhasil mengunduh ${file}`);
  };

  const handleExportPdf = () => {
    const file = exportErpToPdf(state, currentUser);
    commitState((prev) => ({
      ...prev,
      auditLog: [
        createAuditEntry(
          currentUser,
          'EXPORT_PDF',
          file,
          `Mengunduh laporan PDF berkop ${state.kopLaporan.companyName}`
        ),
        ...prev.auditLog,
      ],
    }));
    notify(`Berhasil mengunduh ${file}`);
  };

  const analytics = computeAnalyticsSummary(state);

  return (
    <div className="min-h-screen flex flex-col bg-hero-grid text-[#1C1917]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        onQuickSwitchRole={handleQuickSwitchRole}
        isOnline={isOnline}
        isInstalled={isInstalled}
        isIOS={isIOS}
        canNativeInstall={canNativeInstall}
        onInstallPwa={install}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'beranda' && (
              <HeroSection
                state={state}
                analytics={analytics}
                currentUser={currentUser}
                onNavigateTab={setActiveTab}
                onConfirmAiDraft={handleConfirmAiDraft}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'analitik' && (
              <AnalyticsDashboard
                state={state}
                onUpdateMachineStatus={handleUpdateMachineStatus}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'work-order' && (
              <WorkOrderModule
                workOrders={state.workOrders}
                boms={state.boms}
                currentUser={currentUser}
                onAddWorkOrder={handleAddWorkOrder}
                onUpdateWorkOrder={handleUpdateWorkOrder}
                onApproveScrap={handleApproveScrap}
                onDeleteWorkOrder={handleDeleteWorkOrder}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'bom' && (
              <BomModule
                boms={state.boms}
                currentUser={currentUser}
                onAddBom={handleAddBom}
                onDeleteBom={handleDeleteBom}
              />
            )}

            {activeTab === 'qc-downtime' && (
              <QcDowntimeModule
                qcLogs={state.qcLogs}
                downtimeLogs={state.downtimeLogs}
                machines={state.machines}
                workOrders={state.workOrders}
                currentUser={currentUser}
                onAddQcLog={handleAddQcLog}
                onDeleteQcLog={handleDeleteQcLog}
                onAddDowntimeLog={handleAddDowntimeLog}
                onDeleteDowntimeLog={handleDeleteDowntimeLog}
              />
            )}

            {activeTab === 'kop-logo' && (
              <KopSuratModule
                key={`kop-${resetVersion}`}
                kop={state.kopLaporan}
                currentUser={currentUser}
                onSaveKop={handleSaveKop}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />
            )}

            {activeTab === 'user-audit' && (
              <UserAuditModule
                users={state.users}
                auditLog={state.auditLog}
                currentUser={currentUser}
                onAddUser={handleAddUser}
                onToggleUserActive={handleToggleUserActive}
                onDeleteUser={handleDeleteUser}
                onResetDemoData={handleResetDemoData}
              />
            )}

            {activeTab === 'tampilan-asset' && (
              <TampilanAssetModule
                state={state}
                currentUser={currentUser}
                onNavigateTab={setActiveTab}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t-2 border-[#1C1917] bg-[#F8F7F4] px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-[1380px] flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#57534E]">
          <p>
            <strong className="font-pixel text-sm text-[#1C1917]">
              LvaraERPmanufacturing
            </strong>{' '}
            · Sistem ERP Manufaktur & Produksi Offline-First
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('analitik')}
              className="hover:text-[#B45309] font-medium cursor-pointer"
            >
              Analitik OEE
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('work-order')}
              className="hover:text-[#B45309] font-medium cursor-pointer"
            >
              Work Order
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kop-logo')}
              className="hover:text-[#B45309] font-medium cursor-pointer"
            >
              Kop & Logo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tampilan-asset')}
              className="hover:text-[#B45309] font-medium cursor-pointer"
            >
              Tampilan Asset
            </button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        users={state.users}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Non-blocking Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border-2 border-[#1C1917] bg-[#FEF3C7] px-4 py-2.5 text-xs font-bold text-[#1C1917] pixel-shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
