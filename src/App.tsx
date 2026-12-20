/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { LogOut, Clock } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { LoginView } from './components/LoginView';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { SchoolProfilePage } from './pages/SchoolProfilePage';
import { StudentsPage } from './pages/StudentsPage';
import { ClassRecapPage } from './pages/ClassRecapPage';
import { StudentHistoryPage } from './pages/StudentHistoryPage';
import { ServicesPage } from './pages/ServicesPage';
import { CasesPage } from './pages/CasesPage';
import { FollowupsPage } from './pages/FollowupsPage';
import { AgendaPage } from './pages/AgendaPage';
import { JadwalKbmPage } from './pages/JadwalKbmPage';
import { KaldikPage } from './pages/KaldikPage';
import { RplPage } from './pages/RplPage';
import { AkpdPage } from './pages/AkpdPage';
import { ProgramPage } from './pages/ProgramPage';
import { ProgramKerjaPdfPage } from './pages/ProgramKerjaPdfPage';
import { FormsPage } from './pages/FormsPage';
import { LettersPage } from './pages/LettersPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { DEFAULT_LOGO_PATH, type NavSectionId } from './types/models';

const NAV_STORAGE_KEY = 'simbk_nav_state_v1';

const VALID_SECTIONS = new Set<NavSectionId>([
  'dashboard',
  'profil-sekolah',
  'data-siswa',
  'rekap-kelas',
  'riwayat-siswa',
  'layanan-bk',
  'kasus-rujukan',
  'tindak-lanjut',
  'agenda-bk',
  'jadwal-kbm',
  'rpl-generator',
  'rpl-cetak',
  'rpl-daftar',
  'rpl-siap-pakai',
  'akpd-digital',
  'akpd-rekap',
  'kalender-pendidikan',
  'paket-program-bk',
  'program-tahunan',
  'program-semester',
  'formulir-bk',
  'surat-koordinasi',
  'laporan-evaluasi',
  'pengaturan',
]);

interface StoredNavState {
  activeSection?: string;
  selectedStudentId?: string;
  selectedRplId?: string;
}

function readStoredNavState(): StoredNavState {
  try {
    const raw = localStorage.getItem(NAV_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredNavState;
  } catch {
    return {};
  }
}

const MainApp: React.FC = () => {
  const { authReady, firebaseUser, isStaff, profile, logout, schoolProfile } = useAuth();
  const [activeSection, setActiveSection] = useState<NavSectionId>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('menu') === 'akpd') return 'akpd-digital';
    const stored = readStoredNavState().activeSection as NavSectionId | undefined;
    if (stored && VALID_SECTIONS.has(stored)) return stored;
    return 'dashboard';
  });
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(() => {
    const id = readStoredNavState().selectedStudentId;
    return typeof id === 'string' && id ? id : undefined;
  });
  const [selectedRplId, setSelectedRplId] = useState<string | undefined>(() => {
    const id = readStoredNavState().selectedRplId;
    return typeof id === 'string' && id ? id : undefined;
  });

  // Automatically persist active navigation context across reloads.
  useEffect(() => {
    try {
      localStorage.setItem(
        NAV_STORAGE_KEY,
        JSON.stringify({
          activeSection,
          selectedStudentId,
          selectedRplId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activeSection, selectedStudentId, selectedRplId]);

  // Warn before closing/reloading the browser tab while any form still has unsaved edits.
  useEffect(() => {
    const dirtyForms = new Set<HTMLFormElement>();

    const findTrackedForm = (target: EventTarget | null): HTMLFormElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      if (target.closest('[data-no-unsaved-guard]')) return null;
      return target.closest('form');
    };

    const handleMarkDirty = (e: Event) => {
      const form = findTrackedForm(e.target);
      if (form) dirtyForms.add(form);
    };

    const handleClearDirty = (e: Event) => {
      const form = findTrackedForm(e.target);
      if (form) dirtyForms.delete(form);
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      for (const form of Array.from(dirtyForms)) {
        if (!document.body.contains(form)) {
          dirtyForms.delete(form);
        }
      }
      if (dirtyForms.size > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    document.addEventListener('input', handleMarkDirty, true);
    document.addEventListener('change', handleMarkDirty, true);
    document.addEventListener('submit', handleClearDirty, true);
    document.addEventListener('reset', handleClearDirty, true);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('input', handleMarkDirty, true);
      document.removeEventListener('change', handleMarkDirty, true);
      document.removeEventListener('submit', handleClearDirty, true);
      document.removeEventListener('reset', handleClearDirty, true);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleNavigate = (
    section: NavSectionId,
    payload?: { studentId?: string; rplId?: string }
  ) => {
    if (payload?.studentId) setSelectedStudentId(payload.studentId);
    if (payload?.rplId) setSelectedRplId(payload.rplId);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen glass-canvas flex flex-col items-center justify-center p-6">
        <div className="glass-card rounded-3xl px-8 py-7 flex flex-col items-center text-center">
          <img
            src={DEFAULT_LOGO_PATH}
            alt="Logo SMP Negeri 53 Kota Bekasi"
            className="w-14 h-14 object-contain mb-4"
          />
          <p className="font-display text-sm font-semibold text-navy-900 dark:text-white">SIM-BK SMP Negeri 53 Kota Bekasi</p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Memuat sesi dan konfigurasi database...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <LoginView />;
  }

  // Newly signed-in users without assigned staff role can fill AKPD via shared link or wait for role approval
  if (!isStaff) {
    const isAkpdLink = new URLSearchParams(window.location.search).get('menu') === 'akpd';
    if (isAkpdLink) {
      return (
        <div className="min-h-screen glass-canvas">
          <header className="glass-header px-6 h-16 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <img src={schoolProfile.logoUrl || DEFAULT_LOGO_PATH} alt="Logo" className="w-9 h-9 object-contain" />
              <div>
                <p className="font-display text-sm font-semibold text-navy-900 dark:text-white">AKPD Digital</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{schoolProfile.namaSekolah}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <button onClick={() => logout()} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white cursor-pointer">
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          </header>
          <main className="max-w-4xl mx-auto p-4 sm:p-6">
            <AkpdPage key="akpd-public" mode="digital" publicMode />
          </main>
        </div>
      );
    }
    return (
      <div className="min-h-screen glass-canvas flex items-center justify-center p-6">
        <div className="max-w-lg w-full glass-card rounded-3xl p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50/90 text-amber-700 border border-amber-200/70 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/30 flex items-center justify-center mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Akun Menunggu Persetujuan</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            Akun <span className="font-mono text-slate-800 dark:text-slate-100">{profile?.email || firebaseUser.email}</span> telah
            terdaftar, tetapi belum ditetapkan perannya oleh Super Admin{' '}
            <strong className="text-slate-900 dark:text-white">{schoolProfile.namaSekolah}</strong>. Hubungi Guru BK ({schoolProfile.namaGuruBk})
            untuk aktivasi akses.
          </p>
          <button
            onClick={() => logout()}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white glass-btn-primary rounded-xl cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'profil-sekolah':
        return <SchoolProfilePage />;
      case 'data-siswa':
        return <StudentsPage onNavigate={handleNavigate} />;
      case 'rekap-kelas':
        return <ClassRecapPage />;
      case 'riwayat-siswa':
        return <StudentHistoryPage initialStudentId={selectedStudentId} />;
      case 'layanan-bk':
        return <ServicesPage />;
      case 'kasus-rujukan':
        return <CasesPage />;
      case 'tindak-lanjut':
        return <FollowupsPage />;
      case 'agenda-bk':
        return <AgendaPage onNavigate={handleNavigate} />;
      case 'jadwal-kbm':
        return <JadwalKbmPage />;
      case 'rpl-generator':
        return <RplPage mode="generator" onNavigate={handleNavigate} />;
      case 'rpl-cetak':
        return <RplPage mode="cetak" initialRplId={selectedRplId} onNavigate={handleNavigate} />;
      case 'rpl-daftar':
        return <RplPage mode="daftar" onNavigate={handleNavigate} />;
      case 'rpl-siap-pakai':
        return <RplPage mode="siap-pakai" onNavigate={handleNavigate} />;
      case 'akpd-digital':
        return <AkpdPage key="akpd-digital" mode="digital" />;
      case 'akpd-rekap':
        return <AkpdPage key="akpd-rekap" mode="rekap" />;
      case 'kalender-pendidikan':
        return <KaldikPage />;
      case 'paket-program-bk':
        return <ProgramKerjaPdfPage onNavigate={handleNavigate} />;
      case 'program-tahunan':
        return <ProgramPage key="program-tahunan" tipe="Tahunan" onNavigate={handleNavigate} />;
      case 'program-semester':
        return <ProgramPage key="program-semester" tipe="Semester" onNavigate={handleNavigate} />;
      case 'formulir-bk':
        return <FormsPage />;
      case 'surat-koordinasi':
        return <LettersPage />;
      case 'laporan-evaluasi':
        return <ReportsPage />;
      case 'pengaturan':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppShell activeSection={activeSection} onNavigate={handleNavigate}>
      {renderPage()}
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DataProvider>
              <MainApp />
            </DataProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
