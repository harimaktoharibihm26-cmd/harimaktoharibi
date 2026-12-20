import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  Users,
  MessageSquareHeart,
  ShieldAlert,
  BookOpenCheck,
  CalendarDays,
  ListChecks,
  Plus,
  ArrowRight,
  Database,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import { createRecord, logActivity, setSingletonRecord } from '../lib/firebase';
import {
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_APP_SETTING,
  type NavSectionId,
} from '../types/models';
import {
  BULAN_INDO,
  daysUntil,
  formatTanggalIndo,
  formatTimestampIndo,
  todayISO,
} from '../utils/formatters';
import {
  KALDIK_CATEGORY_META,
  getKaldikEventsForDate,
  getKaldikPrimaryCategory,
} from '../data/kaldik2627';
import {
  getAllBkSessions,
  getCurrentHariKerja,
  getGuruPiketForDay,
} from '../data/jadwalKbm2627';
import {
  DEFAULT_AKPD_QUESTIONS,
  RPL_PRESET_TEMPLATES,
  SAMPLE_CLASSES,
  SAMPLE_STUDENTS,
} from '../utils/rplTemplates';
import { PageHeader, StatusLabel, btnPrimaryClass, btnSecondaryClass, getStatusTone } from '../components/UiPrimitives';

const CHART_COLORS = ['#0284c7', '#1e3a5f', '#0d9488', '#6366f1', '#16a34a', '#d97706'];

interface DashboardPageProps {
  onNavigate: (section: NavSectionId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { schoolProfile, profile, role, isGuruBK, isSuperAdmin, canViewConfidential, refreshConfig } = useAuth();
  const {
    loading,
    students,
    services,
    cases,
    followups,
    rpls,
    programs,
    akpdResponses,
    agendas,
    activityLogs,
    classes,
    akpdQuestions,
    refreshAll,
  } = useData();
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const [seeding, setSeeding] = useState(false);

  const chartColors = useMemo(
    () => ({
      grid: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(148,163,184,0.22)',
      tick: isDark ? '#cbd5e1' : '#475569',
      tickStrong: isDark ? '#e2e8f0' : '#334155',
      barSecondary: isDark ? '#60a5fa' : '#1e3a5f',
      tooltip: {
        fontSize: 12,
        borderRadius: 12,
        borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.85)',
        backgroundColor: isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)',
        color: isDark ? '#f8fafc' : '#0f172a',
        backdropFilter: 'blur(12px)',
      } as React.CSSProperties,
      tooltipItem: {
        color: isDark ? '#e2e8f0' : '#0f172a',
      } as React.CSSProperties,
    }),
    [isDark]
  );

  // 10 real KPI metrics computed directly from Firestore
  const kpis = useMemo(() => {
    const activeStudents = students.filter((s) => s.status === 'Aktif');
    const vii = activeStudents.filter((s) => s.tingkat === 'VII').length;
    const viii = activeStudents.filter((s) => s.tingkat === 'VIII').length;
    const ix = activeStudents.filter((s) => s.tingkat === 'IX').length;
    const kasusProses = cases.filter((c) => c.status !== 'Selesai').length;
    const kasusSelesai = cases.filter((c) => c.status === 'Selesai').length;
    return [
      { label: 'Total Seluruh Siswa', value: students.length, sub: `${activeStudents.length} aktif`, nav: 'data-siswa' as NavSectionId },
      { label: 'Siswa Kelas VII', value: vii, sub: 'Aktif', nav: 'rekap-kelas' as NavSectionId },
      { label: 'Siswa Kelas VIII', value: viii, sub: 'Aktif', nav: 'rekap-kelas' as NavSectionId },
      { label: 'Siswa Kelas IX', value: ix, sub: 'Aktif', nav: 'rekap-kelas' as NavSectionId },
      { label: 'Total Layanan BK', value: services.length, sub: 'Tercatat', nav: 'layanan-bk' as NavSectionId },
      {
        label: 'Total Kasus Siswa',
        value: canViewConfidential ? cases.length : null,
        sub: canViewConfidential ? 'Semua status' : 'Akses dibatasi',
        nav: 'kasus-rujukan' as NavSectionId,
      },
      {
        label: 'Kasus Dalam Proses',
        value: canViewConfidential ? kasusProses : null,
        sub: canViewConfidential ? 'Perlu tindak lanjut' : 'Akses dibatasi',
        nav: 'kasus-rujukan' as NavSectionId,
      },
      {
        label: 'Kasus Selesai',
        value: canViewConfidential ? kasusSelesai : null,
        sub: canViewConfidential ? 'Terselesaikan' : 'Akses dibatasi',
        nav: 'kasus-rujukan' as NavSectionId,
      },
      { label: 'Total RPL BK', value: rpls.length, sub: 'Perpustakaan', nav: 'rpl-daftar' as NavSectionId },
      { label: 'Total Program BK', value: programs.length, sub: 'Tahunan & Semester', nav: 'program-tahunan' as NavSectionId },
    ];
  }, [students, services, cases, rpls, programs, canViewConfidential]);

  // Chart 1: Layanan BK per bulan (current year)
  const layananPerBulan = useMemo(() => {
    const year = new Date().getFullYear();
    const counts = new Array(12).fill(0);
    services.forEach((s) => {
      if (s.tanggal && s.tanggal.startsWith(String(year))) {
        const m = Number(s.tanggal.slice(5, 7)) - 1;
        if (m >= 0 && m < 12) counts[m] += 1;
      }
    });
    return BULAN_INDO.map((name, idx) => ({
      bulan: name.slice(0, 3),
      jumlah: counts[idx],
    }));
  }, [services]);

  // Chart 2: Layanan berdasarkan jenis
  const layananPerJenis = useMemo(() => {
    const map: Record<string, number> = {};
    services.forEach((s) => {
      map[s.jenisLayanan] = (map[s.jenisLayanan] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [services]);

  // Chart 3: Penanganan kasus
  const statusKasusData = useMemo(() => {
    const statuses = ['Baru', 'Dalam asesmen', 'Dalam penanganan', 'Dalam pemantauan', 'Dirujuk', 'Selesai'];
    return statuses.map((st) => ({
      status: st.replace('Dalam ', ''),
      jumlah: cases.filter((c) => c.status === st).length,
    }));
  }, [cases]);

  // Chart 4: Perkembangan program BK
  const programStatusData = useMemo(() => {
    const list = ['Direncanakan', 'Berjalan', 'Terlaksana', 'Ditunda'];
    return list.map((st) => ({
      name: st,
      value: programs.filter((p) => p.statusPelaksanaan === st).length,
    }));
  }, [programs]);

  // Chart 5: Rekap kebutuhan AKPD
  const akpdData = useMemo(() => {
    if (akpdResponses.length === 0) {
      return [
        { bidang: 'Pribadi', skor: 0 },
        { bidang: 'Sosial', skor: 0 },
        { bidang: 'Belajar', skor: 0 },
        { bidang: 'Karier', skor: 0 },
      ];
    }
    const n = akpdResponses.length;
    const sum = { Pribadi: 0, Sosial: 0, Belajar: 0, Karier: 0 };
    akpdResponses.forEach((r) => {
      sum.Pribadi += Number(r.skorPribadi || 0);
      sum.Sosial += Number(r.skorSosial || 0);
      sum.Belajar += Number(r.skorBelajar || 0);
      sum.Karier += Number(r.skorKarier || 0);
    });
    return [
      { bidang: 'Pribadi', skor: Math.round((sum.Pribadi / n) * 10) / 10 },
      { bidang: 'Sosial', skor: Math.round((sum.Sosial / n) * 10) / 10 },
      { bidang: 'Belajar', skor: Math.round((sum.Belajar / n) * 10) / 10 },
      { bidang: 'Karier', skor: Math.round((sum.Karier / n) * 10) / 10 },
    ];
  }, [akpdResponses]);

  const upcomingAgendas = useMemo(
    () =>
      agendas
        .filter((a) => a.status !== 'Dibatalkan' && a.status !== 'Selesai')
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
        .slice(0, 5),
    [agendas]
  );

  const pendingFollowups = useMemo(
    () =>
      followups
        .filter((f) => f.status !== 'Selesai')
        .sort((a, b) => a.tanggalRencana.localeCompare(b.tanggalRencana))
        .slice(0, 5),
    [followups]
  );

  const jadwalHariIni = useMemo(() => {
    const hariAktif = getCurrentHariKerja() || 'Senin';
    const isWeekend = getCurrentHariKerja() === null;
    const sesi = getAllBkSessions().filter((s) => s.hari === hariAktif);
    const piket = getGuruPiketForDay(hariAktif);
    return { hariAktif, isWeekend, sesi, piket };
  }, []);

  // Mini calendar for current month
  const miniCalendar = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const agendaDays = new Set<number>();
    agendas.forEach((a) => {
      if (a.tanggal) {
        const [ay, am, ad] = a.tanggal.split('-').map(Number);
        if (ay === year && am - 1 === month) agendaDays.add(ad);
      }
    });
    return {
      label: `${BULAN_INDO[month]} ${year}`,
      year,
      month,
      today: now.getDate(),
      firstDay,
      daysInMonth,
      agendaDays,
    };
  }, [agendas]);

  const isEmptyDatabase =
    !loading &&
    students.length === 0 &&
    classes.length === 0 &&
    rpls.length === 0 &&
    akpdQuestions.length === 0;

  const handleSeedInitialData = async () => {
    if (!isGuruBK) return;
    setSeeding(true);
    try {
      await setSingletonRecord(
        'school_profile',
        'main',
        { ...DEFAULT_SCHOOL_PROFILE } as unknown as Record<string, unknown>,
        true
      );
      if (isSuperAdmin) {
        await setSingletonRecord(
          'app_settings',
          'main',
          { ...DEFAULT_APP_SETTING } as unknown as Record<string, unknown>,
          true
        );
      }
      // Seed classes
      for (const cls of SAMPLE_CLASSES) {
        await createRecord('classes', {
          ...cls,
          tahunPelajaran: schoolProfile.tahunPelajaran,
        });
      }
      // Seed 6 fictional demo students
      for (const st of SAMPLE_STUDENTS) {
        await createRecord('students', {
          ...st,
          tahunPelajaran: schoolProfile.tahunPelajaran,
        });
      }
      // Seed 4 Deep Learning RPL presets
      for (const tpl of RPL_PRESET_TEMPLATES) {
        await createRecord('counseling_rpl', {
          ...tpl,
          tahunPelajaran: schoolProfile.tahunPelajaran,
        });
      }
      // Seed 16 default AKPD questions
      for (let i = 0; i < DEFAULT_AKPD_QUESTIONS.length; i++) {
        await createRecord('akpd_questions', {
          ...DEFAULT_AKPD_QUESTIONS[i],
          opsiJawaban: 'Ya,Tidak',
          isActive: true,
          urutan: i + 1,
        });
      }
      // Seed 1 sample upcoming agenda
      await createRecord('counseling_agendas', {
        namaKegiatan: 'Rapat Koordinasi Program BK Semester Berjalan',
        tanggal: todayISO(),
        waktu: '09:00 - 10:30 WIB',
        tempat: 'Ruang BK SMP Negeri 53 Kota Bekasi',
        sasaranKelas: 'Semua Tingkat',
        deskripsi: 'Penyelarasan program bimbingan klasikal dan tindak lanjut hasil AKPD.',
        status: 'Terjadwal',
      });
      await logActivity(
        'Inisialisasi Awal',
        'Dashboard',
        'Memuat data awal kelas, siswa simulasi, template RPL, dan butir AKPD.',
        profile?.nama,
        role
      );
      await refreshConfig();
      await refreshAll();
      showToast('Data awal dan template simulasi berhasil disimpan ke database.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat data awal.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Dashboard Utama"
        description={`Ringkasan aktual data Bimbingan dan Konseling · ${schoolProfile.namaSekolah}`}
        actions={
          <>
            <button onClick={() => refreshAll()} className={btnSecondaryClass} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Segarkan Data
            </button>
            {isGuruBK && (
              <button onClick={() => onNavigate('layanan-bk')} className={btnPrimaryClass}>
                <Plus className="w-4 h-4" />
                Catat Layanan BK
              </button>
            )}
          </>
        }
      />

      {isEmptyDatabase && isGuruBK && (
        <div className="mb-6 p-5 glass-card rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100/80 text-sky-700 border border-sky-200/70 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Database Siap Digunakan
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Belum ada data tersimpan. Anda dapat mulai mengisi secara mandiri di setiap menu,
                atau memuat paket awal berisi profil sekolah, 6 kelas, 6 siswa simulasi (fiktif),
                4 template RPL Pembelajaran Mendalam, dan 16 butir pertanyaan AKPD.
              </p>
            </div>
          </div>
          <button
            onClick={handleSeedInitialData}
            disabled={seeding}
            className={btnPrimaryClass}
          >
            {seeding ? 'Memuat...' : 'Muat Paket Awal (Simulasi)'}
          </button>
        </div>
      )}

      {/* 10 KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        {kpis.map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate(item.nav)}
            className="text-left glass-card glass-card-hover rounded-2xl p-4 cursor-pointer group"
          >
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">{item.label}</p>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-sky-300 tabular-nums mt-1.5 transition-colors">
              {item.value === null ? '—' : loading ? '…' : item.value}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">{item.sub}</p>
          </button>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-12 gap-4 mb-4">
        <div className="lg:col-span-7 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Layanan BK per Bulan</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Akumulasi tahun berjalan ({new Date().getFullYear()})</p>
            </div>
            <MessageSquareHeart className="w-4 h-4 text-sky-600/80 dark:text-sky-300" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={layananPerBulan}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: chartColors.tick }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: chartColors.tick }} />
                <Tooltip contentStyle={chartColors.tooltip} itemStyle={chartColors.tooltipItem} />
                <Bar dataKey="jumlah" name="Jumlah Layanan" fill={isDark ? '#38bdf8' : '#0284c7'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Layanan Berdasarkan Jenis</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">6 jenis layanan terbanyak</p>
            </div>
            <Users className="w-4 h-4 text-slate-400 dark:text-slate-300" />
          </div>
          <div className="h-64">
            {layananPerJenis.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 dark:text-slate-300">
                Belum ada data layanan BK tercatat.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={layananPerJenis}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {layananPerJenis.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartColors.tooltip} itemStyle={chartColors.tooltipItem} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {layananPerJenis.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] text-slate-600 dark:text-slate-300">
              {layananPerJenis.map((item, idx) => (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-xs inline-block"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  {item.name} ({item.value})
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Penanganan Kasus</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Distribusi status kasus</p>
            </div>
            <ShieldAlert className="w-4 h-4 text-sky-600/80 dark:text-sky-300" />
          </div>
          {!canViewConfidential ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 text-center px-4">
              Ringkasan kasus bersifat rahasia dan hanya ditampilkan untuk Guru BK & Super Admin.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusKasusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: chartColors.tick }} />
                  <YAxis dataKey="status" type="category" width={82} tick={{ fontSize: 10, fill: chartColors.tickStrong }} />
                  <Tooltip contentStyle={chartColors.tooltip} itemStyle={chartColors.tooltipItem} />
                  <Bar dataKey="jumlah" name="Jumlah Kasus" fill={chartColors.barSecondary} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Pelaksanaan Program BK</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Status tahunan & semester</p>
            </div>
            <BookOpenCheck className="w-4 h-4 text-sky-600/80 dark:text-sky-300" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={programStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: chartColors.tick }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: chartColors.tick }} />
                <Tooltip contentStyle={chartColors.tooltip} itemStyle={chartColors.tooltipItem} />
                <Line type="monotone" dataKey="value" name="Program" stroke={isDark ? '#38bdf8' : '#0284c7'} strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Kebutuhan Siswa (AKPD)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Rata-rata skor dari {akpdResponses.length} responden</p>
            </div>
            <ListChecks className="w-4 h-4 text-sky-600/80 dark:text-sky-300" />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={akpdData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="bidang" tick={{ fontSize: 11, fill: chartColors.tick }} />
                <YAxis tick={{ fontSize: 10, fill: chartColors.tick }} />
                <Tooltip contentStyle={chartColors.tooltip} itemStyle={chartColors.tooltipItem} />
                <Bar dataKey="skor" name="Rata-rata Skor" fill={isDark ? '#2dd4bf' : '#0d9488'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Jadwal BK & Piket Hari Ini */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Jadwal BK &amp; Guru Piket {jadwalHariIni.isWeekend ? `(Pratinjau ${jadwalHariIni.hariAktif})` : `Hari ${jadwalHariIni.hariAktif}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Piket Pagi: <span className="font-medium text-slate-700 dark:text-slate-200">{jadwalHariIni.piket.pagi}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              Piket Siang: <span className="font-medium text-slate-700 dark:text-slate-200">{jadwalHariIni.piket.siang}</span>
            </p>
          </div>
          <button
            onClick={() => onNavigate('jadwal-kbm')}
            className="text-xs font-medium text-brand-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Lihat Jadwal KBM <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        {jadwalHariIni.sesi.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">Tidak ada jadwal tatap muka BK pada hari ini.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {jadwalHariIni.sesi.map((s) => (
              <button
                key={`${s.hari}-${s.kelas}-${s.kodeGuru}`}
                onClick={() => onNavigate('jadwal-kbm')}
                className="text-left px-3 py-2 rounded-xl border border-sky-200/80 dark:border-sky-400/30 bg-sky-50/70 dark:bg-sky-500/15 hover:bg-sky-100/80 dark:hover:bg-sky-500/25 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-800 dark:text-sky-200">Kelas {s.kelas}</span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    Jam {s.jamKe} ({s.waktu})
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-0.5">
                  [{s.kodeGuru}] {s.namaGuru}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Panels: Agenda, Tindak Lanjut, Kalender Mini, Aktivitas */}
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Agenda BK Terdekat</h2>
            <button
              onClick={() => onNavigate('agenda-bk')}
              className="text-xs font-medium text-brand-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Lihat semua <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {upcomingAgendas.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">Belum ada agenda mendatang.</p>
          ) : (
            <ul className="divide-y divide-slate-200/50 dark:divide-white/10">
              {upcomingAgendas.map((a) => (
                <li key={a.id} className="py-2.5">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{a.namaKegiatan}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    <span>{formatTanggalIndo(a.tanggal)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{a.waktu || a.tempat || a.sasaranKelas || '-'}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-4 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Tindak Lanjut Belum Selesai</h2>
            {canViewConfidential && (
              <button
                onClick={() => onNavigate('tindak-lanjut')}
                className="text-xs font-medium text-brand-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Kelola <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
          {!canViewConfidential ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
              Daftar tindak lanjut bersifat rahasia.
            </p>
          ) : pendingFollowups.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
              Tidak ada tindak lanjut tertunda.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/50 dark:divide-white/10">
              {pendingFollowups.map((f) => {
                const diff = daysUntil(f.tanggalRencana);
                return (
                  <li key={f.id} className="py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {f.namaSiswa} <span className="text-slate-600 dark:text-slate-300 font-normal">({f.kelas})</span>
                      </p>
                      <StatusLabel
                        label={diff < 0 ? 'Terlambat' : f.status}
                        tone={diff < 0 ? 'danger' : getStatusTone(f.status)}
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">{f.rencana}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Target: {formatTanggalIndo(f.tanggalRencana)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="lg:col-span-4 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-sky-600/80 dark:text-sky-300" />
              {miniCalendar.label}
            </h2>
            <button
              onClick={() => onNavigate('kalender-pendidikan')}
              className="text-xs font-medium text-brand-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Kaldik <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {Array.from({ length: miniCalendar.firstDay }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: miniCalendar.daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${miniCalendar.year}-${String(miniCalendar.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isToday = day === miniCalendar.today;
              const hasAgenda = miniCalendar.agendaDays.has(day);
              const kaldikEvents = getKaldikEventsForDate(iso, { highlightOnly: true });
              const kaldikCat = getKaldikPrimaryCategory(iso);
              const titleText = kaldikEvents.map((e) => e.kegiatan).join(' · ') || undefined;
              return (
                <button
                  key={day}
                  title={titleText}
                  onClick={() => onNavigate(kaldikEvents.length > 0 && !hasAgenda ? 'kalender-pendidikan' : 'agenda-bk')}
                  className={`h-8 rounded-lg flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                    isToday
                      ? 'glass-btn-primary text-white font-semibold'
                      : hasAgenda
                      ? 'bg-sky-100/80 text-sky-800 font-medium border border-sky-200/70 dark:bg-sky-500/25 dark:text-sky-200 dark:border-sky-400/35'
                      : kaldikCat
                      ? `${KALDIK_CATEGORY_META[kaldikCat].badgeClass} border font-medium`
                      : 'text-slate-700 hover:bg-white/65 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  <span>{day}</span>
                  {kaldikCat && !isToday && (
                    <span
                      className={`w-1 h-1 rounded-full absolute bottom-1 ${KALDIK_CATEGORY_META[kaldikCat].dotClass}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {isSuperAdmin && activityLogs.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10">
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-2">Aktivitas Terbaru</p>
              <ul className="space-y-1.5">
                {activityLogs
                  .slice()
                  .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
                  .slice(0, 3)
                  .map((log) => (
                    <li key={log.id} className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      <span className="font-medium text-slate-800 dark:text-slate-100">{log.action}</span> · {log.module} ·{' '}
                      <span className="text-slate-400 dark:text-slate-500">{formatTimestampIndo(log.createdAt)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
