import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Download,
  Eye,
  Printer,
  RefreshCw,
  Search,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, logActivity } from '../lib/firebase';
import {
  KALDIK_CATEGORY_META,
  KALDIK_EVENTS_2627,
  KALDIK_META,
  KALDIK_MONTHS_GANJIL,
  KALDIK_MONTHS_GENAP,
  KALDIK_PDF_FILENAME,
  KALDIK_PDF_URL,
  getKaldikEventsForDate,
  getKaldikPrimaryCategory,
  type KaldikCategory,
  type KaldikEvent,
  type KaldikSemester,
} from '../data/kaldik2627';
import { formatTanggalIndo, todayISO } from '../utils/formatters';
import {
  Modal,
  PageHeader,
  btnPrimaryClass,
  btnSecondaryClass,
} from '../components/UiPrimitives';

interface MonthGridProps {
  year: number;
  month: number; // 0-indexed
  label: string;
  onSelectDate: (iso: string, events: KaldikEvent[]) => void;
}

const MonthGrid: React.FC<MonthGridProps> = ({ year, month, label, onSelectDate }) => {
  const today = todayISO();
  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const list: ({ day: number; iso: string; isSunday: boolean; events: KaldikEvent[]; primary: KaldikCategory | null } | null)[] = [];
    for (let i = 0; i < firstDay; i++) list.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dow = new Date(year, month, d).getDay();
      list.push({
        day: d,
        iso,
        isSunday: dow === 0,
        events: getKaldikEventsForDate(iso, { highlightOnly: true }),
        primary: getKaldikPrimaryCategory(iso),
      });
    }
    return list;
  }, [year, month]);

  return (
    <div className="bg-white dark:bg-slate-900/75 border border-slate-300/80 dark:border-white/15 rounded-xl overflow-hidden shadow-xs print-break-avoid">
      <div className="bg-[#00b0b9] text-white text-[11px] font-bold tracking-wide text-center py-1.5">
        {label}
      </div>
      <div className="grid grid-cols-7 text-[10px] font-bold text-center border-b border-slate-200 dark:border-white/10">
        {['M', 'S', 'S', 'R', 'K', 'J', 'S'].map((d, i) => (
          <div
            key={`${d}-${i}`}
            className={`py-1 ${
              i === 0
                ? 'bg-red-600 text-white'
                : 'bg-[#d8f3f5] dark:bg-slate-800 text-slate-800 dark:text-slate-200'
            }`}
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 text-[11px] tabular-nums">
        {cells.map((cell, idx) => {
          if (!cell) {
            return (
              <div
                key={`e-${idx}`}
                className="h-7 border-b border-r border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]"
              />
            );
          }
          const isToday = cell.iso === today;
          const catStyle = cell.primary ? KALDIK_CATEGORY_META[cell.primary].cellClass : '';
          const title = cell.events.map((e) => e.kegiatan).join(' · ') || undefined;
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(cell.iso, cell.events)}
              title={title}
              className={`h-7 border-b border-r border-slate-200/70 dark:border-white/10 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                catStyle
                  ? catStyle
                  : cell.isSunday
                  ? 'bg-red-600/90 text-white font-semibold'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-white/10'
              } ${isToday ? 'ring-2 ring-inset ring-navy-900 dark:ring-sky-300' : ''}`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const KaldikPage: React.FC = () => {
  const { isGuruBK, profile, role, schoolProfile } = useAuth();
  const { agendas, refreshCollection } = useData();
  const { showToast } = useToast();

  const [semester, setSemester] = useState<KaldikSemester | 'ALL'>('Ganjil');
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<KaldikCategory | 'ALL'>('ALL');
  const [pdfPage, setPdfPage] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ iso: string; events: KaldikEvent[] } | null>(null);
  const [syncing, setSyncing] = useState(false);

  const visibleEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KALDIK_EVENTS_2627.filter((ev) => {
      if (semester !== 'ALL' && ev.semester !== semester) return false;
      if (filterCat !== 'ALL' && ev.category !== filterCat) return false;
      if (!q) return true;
      return (
        ev.kegiatan.toLowerCase().includes(q) ||
        ev.tanggalLabel.toLowerCase().includes(q)
      );
    });
  }, [semester, filterCat, search]);

  const monthsToShow = useMemo(() => {
    if (semester === 'Ganjil') return KALDIK_MONTHS_GANJIL;
    if (semester === 'Genap') return KALDIK_MONTHS_GENAP;
    return [...KALDIK_MONTHS_GANJIL, ...KALDIK_MONTHS_GENAP];
  }, [semester]);

  const existingSyncedSet = useMemo(() => {
    const s = new Set<string>();
    agendas.forEach((a) => {
      s.add(`${a.tanggal}__${a.namaKegiatan.toLowerCase()}`);
    });
    return s;
  }, [agendas]);

  const syncedCount = useMemo(() => {
    return KALDIK_EVENTS_2627.filter((ev) =>
      existingSyncedSet.has(`${ev.startDate}__${ev.kegiatan.toLowerCase()}`)
    ).length;
  }, [existingSyncedSet]);

  const handleSyncToAgenda = async () => {
    if (!isGuruBK) return;
    const toAdd = KALDIK_EVENTS_2627.filter(
      (ev) => !existingSyncedSet.has(`${ev.startDate}__${ev.kegiatan.toLowerCase()}`)
    );
    if (toAdd.length === 0) {
      showToast('Seluruh kegiatan Kaldik 2026/2027 sudah tersinkron di Agenda BK.', 'info');
      return;
    }
    setSyncing(true);
    try {
      for (const ev of toAdd) {
        await createRecord('counseling_agendas', {
          namaKegiatan: ev.kegiatan,
          tanggal: ev.startDate,
          waktu: ev.tanggalLabel,
          tempat: schoolProfile.namaSekolah,
          sasaranKelas: 'Seluruh Sekolah',
          deskripsi: `Kalender Pendidikan Semester ${ev.semester} TA ${KALDIK_META.tahunPelajaran} (${KALDIK_CATEGORY_META[ev.category].label}).${ev.catatan ? ' ' + ev.catatan : ''}`,
          status: 'Terjadwal',
        });
      }
      await logActivity(
        'Sinkronisasi Kaldik',
        'Kalender Pendidikan',
        `${toAdd.length} kegiatan Kaldik TA ${KALDIK_META.tahunPelajaran} ditambahkan ke Agenda BK.`,
        profile?.nama,
        role
      );
      await refreshCollection('agendas');
      showToast(`${toAdd.length} kegiatan Kaldik berhasil disinkronkan ke Agenda BK.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyinkronkan Kaldik.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Kalender Pendidikan TA 2026/2027"
        description={`${KALDIK_META.judul} · Semester Ganjil & Semester Genap`}
        actions={
          <>
            <button onClick={() => setPdfPage(semester === 'Genap' ? 2 : 1)} className={btnSecondaryClass}>
              <Eye className="w-4 h-4" />
              Lihat PDF Asli
            </button>
            <a
              href={KALDIK_PDF_URL}
              download={KALDIK_PDF_FILENAME}
              className={btnSecondaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF (2 Hal.)
            </a>
            <button onClick={() => window.print()} className={btnSecondaryClass}>
              <Printer className="w-4 h-4" />
              Cetak
            </button>
            {isGuruBK && (
              <button
                onClick={handleSyncToAgenda}
                disabled={syncing}
                className={btnPrimaryClass}
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Menyinkronkan...' : 'Sinkronkan ke Agenda BK'}
              </button>
            )}
          </>
        }
      />

      {/* Bar Kontrol Semester & Legenda Warna */}
      <div className="glass-card rounded-2xl p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/45 dark:bg-white/10 border border-white/70 dark:border-white/15 rounded-xl self-start">
          {([
            ['Ganjil', 'Semester Ganjil (Jul–Des 2026)'],
            ['Genap', 'Semester Genap (Jan–Jun 2027)'],
            ['ALL', 'Semua (12 Bulan)'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSemester(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                semester === key
                  ? 'bg-white dark:bg-slate-900/85 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-700 dark:text-slate-200">
          {(Object.keys(KALDIK_CATEGORY_META) as KaldikCategory[]).map((cat) => (
            <span key={cat} className="inline-flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-xs ${KALDIK_CATEGORY_META[cat].dotClass}`} />
              {KALDIK_CATEGORY_META[cat].label}
            </span>
          ))}
        </div>
      </div>

      {/* Ringkasan sinkronisasi */}
      <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 no-print">
        <span className="inline-flex items-center gap-1.5 glass-card rounded-xl px-3 py-1.5">
          <CalendarDays className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
          Total <strong className="text-slate-900 dark:text-white">{KALDIK_EVENTS_2627.length}</strong> agenda resmi (TA {KALDIK_META.tahunPelajaran})
        </span>
        <span className="inline-flex items-center gap-1.5 glass-card rounded-xl px-3 py-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
          <strong className="text-slate-900 dark:text-white">{syncedCount}</strong> / {KALDIK_EVENTS_2627.length} tersinkron ke Agenda BK
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="w-3.5 h-3.5" />
          Klik tanggal berwarna pada kalender untuk melihat detail kegiatan.
        </span>
      </div>

      {/* Dokumen Utama (Cetak-ready) */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 print-document">
        <div className="text-center mb-5 print-break-avoid">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white print:text-slate-900">
            {KALDIK_META.judul}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 print:text-slate-700 mt-0.5">
            TAHUN PELAJARAN {KALDIK_META.tahunPelajaran}
            {semester !== 'ALL' ? ` · SEMESTER ${semester.toUpperCase()}` : ' · SEMESTER GANJIL & GENAP'}
          </p>
        </div>

        {/* Grid Kalender Bulanan */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {monthsToShow.map((m) => (
            <MonthGrid
              key={m.label}
              year={m.year}
              month={m.month}
              label={m.label}
              onSelectDate={(iso, events) => setSelectedDay({ iso, events })}
            />
          ))}
        </div>

        {/* Filter Tabel Kegiatan */}
        <div className="flex flex-wrap items-center gap-3 mb-3 pt-4 border-t border-slate-200/70 dark:border-white/10 no-print">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kegiatan atau tanggal..."
              className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl focus:outline-none"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value as KaldikCategory | 'ALL')}
            className="px-3 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-xl bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">Semua Kategori</option>
            {(Object.keys(KALDIK_CATEGORY_META) as KaldikCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {KALDIK_CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>

        {/* Tabel Daftar Kegiatan Kaldik */}
        <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-white/10">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#00869e] text-white font-semibold">
              <tr>
                <th className="px-3.5 py-2.5 w-48">Tanggal</th>
                <th className="px-3.5 py-2.5">Kegiatan Sekolah</th>
                <th className="px-3.5 py-2.5 w-24">Semester</th>
                <th className="px-3.5 py-2.5 w-48 no-print">Kategori</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {visibleEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                  <td className="px-3.5 py-2 font-medium text-slate-800 dark:text-slate-100 print:text-slate-900 whitespace-nowrap tabular-nums">
                    {ev.tanggalLabel}
                  </td>
                  <td className="px-3.5 py-2 text-slate-900 dark:text-white print:text-slate-900">
                    <div className="font-medium">{ev.kegiatan}</div>
                    {ev.catatan && (
                      <div className="text-[11px] text-amber-700 dark:text-amber-300 print:text-slate-600 mt-0.5">
                        Catatan: {ev.catatan}
                      </div>
                    )}
                  </td>
                  <td className="px-3.5 py-2 text-slate-600 dark:text-slate-300 print:text-slate-700 whitespace-nowrap">
                    {ev.semester}
                  </td>
                  <td className="px-3.5 py-2 no-print">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${KALDIK_CATEGORY_META[ev.category].badgeClass}`}
                    >
                      {KALDIK_CATEGORY_META[ev.category].label}
                    </span>
                  </td>
                </tr>
              ))}
              {visibleEvents.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                    Tidak ada kegiatan yang cocok dengan pencarian/filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pengesahan sesuai dokumen Kaldik */}
        <div className="flex justify-end mt-8 pr-4 text-xs text-slate-800 dark:text-slate-200 print:text-slate-900 print-break-avoid">
          <div className="text-left w-60">
            <p>{KALDIK_META.kotaTanggal}</p>
            <p>{KALDIK_META.jabatan}</p>
            <div className="h-14" />
            <p className="font-bold underline">{KALDIK_META.kepalaSekolah}</p>
            <p className="font-mono text-[11px]">NIP. {KALDIK_META.nip}</p>
          </div>
        </div>
      </div>

      {/* Modal Detail Tanggal */}
      <Modal
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? `Kegiatan pada ${formatTanggalIndo(selectedDay.iso)}` : 'Detail Tanggal'}
        maxWidth="md"
        footer={
          <button onClick={() => setSelectedDay(null)} className={btnSecondaryClass}>
            Tutup
          </button>
        }
      >
        {selectedDay && selectedDay.events.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tidak ada agenda khusus Kalender Pendidikan pada tanggal ini (hari belajar efektif / akhir pekan).
          </p>
        ) : (
          <ul className="space-y-2.5">
            {selectedDay?.events.map((ev) => (
              <li
                key={ev.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/70 dark:bg-white/5"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${KALDIK_CATEGORY_META[ev.category].badgeClass}`}
                  >
                    {KALDIK_CATEGORY_META[ev.category].label}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Semester {ev.semester}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{ev.kegiatan}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{ev.tanggalLabel}</p>
                {ev.catatan && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1">{ev.catatan}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* Modal Penampil File PDF Asli */}
      <Modal
        open={pdfPage !== null}
        onClose={() => setPdfPage(null)}
        title={`Dokumen PDF Kalender Pendidikan TA 2026/2027${pdfPage ? ` — Halaman ${pdfPage}` : ''}`}
        maxWidth="4xl"
        footer={
          <>
            <a
              href={KALDIK_PDF_URL}
              download={KALDIK_PDF_FILENAME}
              className={btnPrimaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF Lengkap (2 Hal.)
            </a>
            <button onClick={() => setPdfPage(null)} className={btnSecondaryClass}>
              Tutup
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPdfPage(1)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer border ${
                pdfPage === 1 ? 'glass-btn-primary text-white border-transparent' : 'glass-btn-secondary'
              }`}
            >
              Hal. 1 — Semester Ganjil
            </button>
            <button
              onClick={() => setPdfPage(2)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer border ${
                pdfPage === 2 ? 'glass-btn-primary text-white border-transparent' : 'glass-btn-secondary'
              }`}
            >
              Hal. 2 — Semester Genap
            </button>
          </div>
          {pdfPage !== null && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-white h-[70vh]">
              <iframe
                key={pdfPage}
                src={`${KALDIK_PDF_URL}#page=${pdfPage}`}
                title="PDF Kalender Pendidikan SMPN 53 Kota Bekasi 2026/2027"
                className="w-full h-full"
              />
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Jika pratinjau PDF tidak muncul di browser Anda, gunakan tombol &ldquo;Unduh PDF Lengkap&rdquo;.
          </p>
        </div>
      </Modal>
    </div>
  );
};
