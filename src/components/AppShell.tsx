import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Layers,
  History,
  MessageSquareHeart,
  ShieldAlert,
  ListChecks,
  CalendarDays,
  BookOpenCheck,
  Printer,
  Library,
  ClipboardList,
  BarChart3,
  CalendarRange,
  CalendarCheck2,
  FileSpreadsheet,
  FileText,
  Mail,
  FileBarChart2,
  Settings,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
  Bell,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import {
  DEFAULT_AVATAR_PATH,
  DEFAULT_LOGO_PATH,
  ROLE_LABELS,
  type NavSectionId,
} from '../types/models';
import { daysUntil, formatTanggalIndo } from '../utils/formatters';
import { ThemeToggle } from './ThemeToggle';

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  target?: NavSectionId;
  confidential?: boolean;
  children?: { id: NavSectionId; label: string; icon: React.ReactNode }[];
}

interface AppShellProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId, payload?: { studentId?: string; rplId?: string }) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeSection, onNavigate, children }) => {
  const { profile, role, schoolProfile, logout, canViewConfidential } = useAuth();
  const { students, rpls, cases, services, agendas, reports, followups } = useData();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    master: true,
    rpl: true,
    program: false,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navGroups: NavGroup[] = useMemo(
    () => [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, target: 'dashboard' },
      {
        id: 'master',
        label: 'Data Master',
        icon: <Users className="w-4 h-4" />,
        children: [
          { id: 'profil-sekolah', label: 'Profil Sekolah', icon: <Building2 className="w-3.5 h-3.5" /> },
          { id: 'data-siswa', label: 'Data Siswa', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'rekap-kelas', label: 'Rekap Kelas', icon: <Layers className="w-3.5 h-3.5" /> },
          { id: 'riwayat-siswa', label: 'Riwayat Siswa', icon: <History className="w-3.5 h-3.5" /> },
        ],
      },
      { id: 'layanan-bk', label: 'Layanan BK', icon: <MessageSquareHeart className="w-4 h-4" />, target: 'layanan-bk' },
      { id: 'kasus-rujukan', label: 'Kasus & Rujukan', icon: <ShieldAlert className="w-4 h-4" />, target: 'kasus-rujukan', confidential: true },
      { id: 'tindak-lanjut', label: 'Tindak Lanjut', icon: <ListChecks className="w-4 h-4" />, target: 'tindak-lanjut', confidential: true },
      { id: 'agenda-bk', label: 'Agenda BK', icon: <CalendarDays className="w-4 h-4" />, target: 'agenda-bk' },
      { id: 'jadwal-kbm', label: 'Jadwal KBM', icon: <CalendarCheck2 className="w-4 h-4" />, target: 'jadwal-kbm' },
      {
        id: 'rpl',
        label: 'RPL BK & Materi',
        icon: <BookOpenCheck className="w-4 h-4" />,
        children: [
          { id: 'rpl-siap-pakai', label: 'RPL Siap Pakai (PDF)', icon: <FileText className="w-3.5 h-3.5" /> },
          { id: 'rpl-generator', label: 'Generator RPL BK', icon: <BookOpenCheck className="w-3.5 h-3.5" /> },
          { id: 'rpl-cetak', label: 'Cetak RPL Otomatis', icon: <Printer className="w-3.5 h-3.5" /> },
          { id: 'rpl-daftar', label: 'Daftar Semua RPL', icon: <Library className="w-3.5 h-3.5" /> },
        ],
      },
      {
        id: 'program',
        label: 'Program Kerja BK',
        icon: <CalendarRange className="w-4 h-4" />,
        children: [
          { id: 'paket-program-bk', label: 'Paket Program Kerja (PDF)', icon: <FileText className="w-3.5 h-3.5" /> },
          { id: 'akpd-digital', label: 'AKPD Digital', icon: <ClipboardList className="w-3.5 h-3.5" /> },
          { id: 'akpd-rekap', label: 'Rekap & Prioritas', icon: <BarChart3 className="w-3.5 h-3.5" /> },
          { id: 'kalender-pendidikan', label: 'Kalender Pendidikan', icon: <CalendarDays className="w-3.5 h-3.5" /> },
          { id: 'program-tahunan', label: 'Program Tahunan', icon: <CalendarRange className="w-3.5 h-3.5" /> },
          { id: 'program-semester', label: 'Program Semester', icon: <CalendarCheck2 className="w-3.5 h-3.5" /> },
        ],
      },
      { id: 'formulir-bk', label: 'Formulir BK', icon: <FileSpreadsheet className="w-4 h-4" />, target: 'formulir-bk' },
      { id: 'surat-koordinasi', label: 'Surat & Koordinasi', icon: <Mail className="w-4 h-4" />, target: 'surat-koordinasi' },
      { id: 'laporan-evaluasi', label: 'Laporan & Evaluasi', icon: <FileBarChart2 className="w-4 h-4" />, target: 'laporan-evaluasi' },
      { id: 'pengaturan', label: 'Pengaturan Sistem', icon: <Settings className="w-4 h-4" />, target: 'pengaturan' },
    ],
    []
  );

  // Notifications: overdue/upcoming followups + upcoming agendas
  const notifications = useMemo(() => {
    const items: { id: string; title: string; subtitle: string; section: NavSectionId; urgent: boolean }[] = [];
    if (canViewConfidential) {
      followups
        .filter((f) => f.status !== 'Selesai')
        .forEach((f) => {
          const diff = daysUntil(f.tanggalRencana);
          if (diff <= 3) {
            items.push({
              id: `fu-${f.id}`,
              title: diff < 0 ? `Tindak lanjut terlambat (${Math.abs(diff)} hr)` : diff === 0 ? 'Tindak lanjut hari ini' : `Tindak lanjut ${diff} hari lagi`,
              subtitle: `${f.namaSiswa} (${f.kelas}) · ${f.rencana.slice(0, 50)}`,
              section: 'tindak-lanjut',
              urgent: diff <= 0,
            });
          }
        });
    }
    agendas
      .filter((a) => a.status === 'Terjadwal' || a.status === 'Berlangsung')
      .forEach((a) => {
        const diff = daysUntil(a.tanggal);
        if (diff >= 0 && diff <= 7) {
          items.push({
            id: `ag-${a.id}`,
            title: diff === 0 ? 'Agenda BK hari ini' : `Agenda ${diff} hari lagi`,
            subtitle: `${a.namaKegiatan} · ${formatTanggalIndo(a.tanggal)}`,
            section: 'agenda-bk',
            urgent: diff === 0,
          });
        }
      });
    return items.slice(0, 10);
  }, [followups, agendas, canViewConfidential]);

  // Global search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { category: string; title: string; subtitle: string; section: NavSectionId; payload?: { studentId?: string; rplId?: string } }[] = [];

    students
      .filter(
        (s) =>
          s.namaLengkap.toLowerCase().includes(q) ||
          (s.nis || '').toLowerCase().includes(q) ||
          (s.nisn || '').toLowerCase().includes(q) ||
          s.kelas.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .forEach((s) => {
        results.push({
          category: 'Siswa',
          title: s.namaLengkap,
          subtitle: `Kelas ${s.kelas} · NIS ${s.nis || '-'}`,
          section: 'riwayat-siswa',
          payload: { studentId: s.id },
        });
      });

    rpls
      .filter(
        (r) =>
          r.topik.toLowerCase().includes(q) ||
          r.bidangLayanan.toLowerCase().includes(q) ||
          r.kelas.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((r) => {
        results.push({
          category: 'RPL BK',
          title: r.topik,
          subtitle: `Kelas ${r.kelas} · ${r.semester} · ${r.bidangLayanan}`,
          section: 'rpl-cetak',
          payload: { rplId: r.id },
        });
      });

    if (canViewConfidential) {
      cases
        .filter(
          (c) =>
            c.nomorKasus.toLowerCase().includes(q) ||
            c.namaSiswa.toLowerCase().includes(q) ||
            c.kategori.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((c) => {
          results.push({
            category: 'Kasus',
            title: `${c.nomorKasus} — ${c.namaSiswa}`,
            subtitle: `${c.kategori} · ${c.status}`,
            section: 'kasus-rujukan',
          });
        });
    }

    services
      .filter(
        (sv) =>
          sv.topik.toLowerCase().includes(q) ||
          sv.jenisLayanan.toLowerCase().includes(q) ||
          sv.namaSasaran.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((sv) => {
        results.push({
          category: 'Layanan BK',
          title: sv.topik,
          subtitle: `${sv.jenisLayanan} · ${sv.kelas}`,
          section: 'layanan-bk',
        });
      });

    agendas
      .filter((a) => a.namaKegiatan.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((a) => {
        results.push({
          category: 'Agenda',
          title: a.namaKegiatan,
          subtitle: `${formatTanggalIndo(a.tanggal)} · ${a.status}`,
          section: 'agenda-bk',
        });
      });

    reports
      .filter((rp) => rp.judul.toLowerCase().includes(q) || rp.jenisLaporan.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((rp) => {
        results.push({
          category: 'Laporan',
          title: rp.judul,
          subtitle: rp.jenisLaporan,
          section: 'laporan-evaluasi',
        });
      });

    return results;
  }, [searchQuery, students, rpls, cases, services, agendas, reports, canViewConfidential]);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectNav = (id: NavSectionId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const activeLabel = useMemo(() => {
    for (const g of navGroups) {
      if (g.target === activeSection) return g.label;
      if (g.children) {
        const found = g.children.find((c) => c.id === activeSection);
        if (found) return found.label;
      }
    }
    return 'Dashboard';
  }, [activeSection, navGroups]);

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full glass-sidebar text-slate-800 dark:text-slate-100 select-none">
      {/* Brand header */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-900/10 dark:border-white/15 ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-white/95 p-1 shrink-0 overflow-hidden shadow-sm">
          <img
            src={schoolProfile.logoUrl || DEFAULT_LOGO_PATH}
            alt="Logo Sekolah"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = DEFAULT_LOGO_PATH;
            }}
          />
        </div>
        {(!collapsed || isMobile) && (
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold tracking-wide text-slate-900 dark:text-white leading-none">SIM-BK</p>
            <p className="text-[11px] text-slate-600 dark:text-sky-200/90 mt-1 truncate">SMP Negeri 53 Kota Bekasi</p>
          </div>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white rounded-md"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {navGroups.map((group) => {
          if (group.confidential && !canViewConfidential) return null;

          if (group.children) {
            const isChildActive = group.children.some((c) => c.id === activeSection);
            const isExpanded = expandedGroups[group.id] || isChildActive;
            return (
              <div key={group.id}>
                <button
                  onClick={() => {
                    if (collapsed && !isMobile) {
                      handleSelectNav(group.children![0].id);
                    } else {
                      toggleGroup(group.id);
                    }
                  }}
                  title={group.label}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
                    isChildActive
                      ? 'bg-slate-900/10 text-slate-950 border border-slate-900/10 dark:bg-white/15 dark:border-white/20 dark:text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200/85 dark:hover:bg-white/10 dark:hover:text-white border border-transparent'
                  } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
                >
                  <span className="shrink-0">{group.icon}</span>
                  {(!collapsed || isMobile) && (
                    <>
                      <span className="flex-1 text-left truncate whitespace-nowrap">{group.label}</span>
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-sky-200/75 shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 dark:text-sky-200/75 shrink-0" />
                      )}
                    </>
                  )}
                </button>
                {isExpanded && (!collapsed || isMobile) && (
                  <div className="mt-1 ml-4 pl-3 border-l border-slate-900/15 dark:border-white/15 space-y-0.5">
                    {group.children.map((child) => {
                      const active = activeSection === child.id;
                      return (
                        <button
                          key={child.id}
                          onClick={() => handleSelectNav(child.id)}
                          className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-sky-600/90 to-blue-600/90 border border-white/25 text-white font-medium shadow-sm'
                              : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200/80 dark:hover:bg-white/10 dark:hover:text-white border border-transparent'
                          }`}
                        >
                          <span className="shrink-0">{child.icon}</span>
                          <span className="truncate whitespace-nowrap">{child.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const active = activeSection === group.target;
          return (
            <button
              key={group.id}
              onClick={() => group.target && handleSelectNav(group.target)}
              title={group.label}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-sky-600/90 to-blue-600/90 border border-white/25 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200/85 dark:hover:bg-white/10 dark:hover:text-white border border-transparent'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <span className="shrink-0">{group.icon}</span>
              {(!collapsed || isMobile) && (
                <span className="flex-1 text-left truncate whitespace-nowrap">{group.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      {!isMobile && (
        <div className="px-2.5 py-3 border-t border-slate-900/10 dark:border-white/10">
          <button
            onClick={() => setCollapsed((v) => !v)}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:text-slate-950 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            title={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            {!collapsed && <span className="whitespace-nowrap">Perkecil Menu</span>}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex glass-canvas text-slate-900 dark:text-slate-100 relative">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 no-print z-30 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print flex">
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-[270px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Frosted Glass Top Header */}
        <header className="sticky top-0 z-30 h-16 glass-header px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-slate-950 hover:bg-white/60 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 rounded-xl"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate leading-tight">
                {activeLabel}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate hidden sm:block">
                {schoolProfile.namaSekolah} · TP {schoolProfile.tahunPelajaran} ({schoolProfile.semester})
              </p>
            </div>
          </div>

          {/* Global Search */}
          <div className="flex-1 max-w-md relative hidden md:block" ref={searchRef}>
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Cari siswa, NIS, kelas, RPL, kasus, agenda..."
              className="w-full pl-9 pr-3 py-1.5 text-sm glass-input rounded-xl focus:outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 glass-dropdown rounded-2xl max-h-80 overflow-y-auto z-50">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-center text-slate-500 dark:text-slate-400">
                    Tidak ada hasil untuk "{searchQuery}".
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/60 dark:divide-white/10">
                    {searchResults.map((res, idx) => (
                      <li key={`${res.category}-${idx}`}>
                        <button
                          onClick={() => {
                            onNavigate(res.section, res.payload);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {res.title}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">{res.category}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">{res.subtitle}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right controls: Theme Toggle + Notifications + Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 text-slate-700 hover:text-slate-950 hover:bg-white/60 dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                aria-label="Notifikasi kegiatan"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 text-[10px] font-semibold bg-red-600 text-white rounded-full flex items-center justify-center tabular-nums">
                    {notifications.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] glass-dropdown rounded-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200/60 dark:border-white/10">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Pengingat & Notifikasi</p>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-200/60 dark:divide-white/10">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-xs text-center text-slate-500 dark:text-slate-400">
                        Tidak ada tindak lanjut mendesak atau agenda 7 hari ke depan.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            onNavigate(n.section);
                            setNotifOpen(false);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <p
                            className={`text-xs font-semibold ${
                              n.urgent ? 'text-red-700 dark:text-red-400' : 'text-navy-900 dark:text-sky-300'
                            }`}
                          >
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">{n.subtitle}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-slate-300/70 dark:bg-white/15 mx-1 hidden sm:block" />

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-white/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <img
                  src={profile?.photoUrl || DEFAULT_AVATAR_PATH}
                  alt={profile?.nama || 'Profil'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-white/80 dark:border-white/25 shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR_PATH;
                  }}
                />
                <div className="text-left hidden sm:block min-w-0 max-w-[150px]">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate leading-tight">
                    {profile?.nama || 'Guru BK'}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{ROLE_LABELS[role]}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hidden sm:block" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 glass-dropdown rounded-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200/60 dark:border-white/10">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {profile?.nama || 'Pengguna'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{profile?.email}</p>
                    <p className="text-[11px] text-brand-700 dark:text-sky-300 font-medium mt-1">
                      {ROLE_LABELS[role]}
                      {profile?.assignedClass ? ` · Kelas ${profile.assignedClass}` : ''}
                    </p>
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={() => {
                        onNavigate('pengaturan');
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-xl cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5" />
                      Profil & Pengaturan
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-500/15 rounded-xl cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
