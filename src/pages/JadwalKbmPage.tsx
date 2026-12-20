import React, { useMemo, useState } from 'react';
import {
  Clock,
  Download,
  Eye,
  Printer,
  Search,
  Sparkles,
  Users,
  Info,
  ShieldCheck,
} from 'lucide-react';
import {
  CATATAN_PAGI,
  CATATAN_SIANG,
  HARI_KERJA_LIST,
  JADWAL_KBM_META,
  JADWAL_KBM_PDF_FILENAME,
  JADWAL_KBM_PDF_URL,
  JADWAL_PAGI_DAYS,
  JADWAL_SIANG_DAYS,
  KELAS_PAGI,
  KELAS_SIANG,
  TEACHER_CODES,
  TEACHER_CODE_MAP,
  WALI_KELAS_MAP,
  getAllBkSessions,
  getCurrentHariKerja,
  type DaySchedule,
  type HariKerja,
  type JadwalShift,
} from '../data/jadwalKbm2627';
import {
  Modal,
  PageHeader,
  btnPrimaryClass,
  btnSecondaryClass,
} from '../components/UiPrimitives';

type TabKey = 'Pagi' | 'Siang' | 'BK' | 'Direktori';

interface SelectedCellInfo {
  shift: JadwalShift;
  hari: HariKerja;
  jamKe: string;
  waktu: string;
  kelas: string;
  kode: string;
  namaGuru: string;
  mapel: string;
  waliKelas: string;
  isBk: boolean;
}

export const JadwalKbmPage: React.FC = () => {
  const todayHari = getCurrentHariKerja();
  const [tab, setTab] = useState<TabKey>('Pagi');
  const [filterHari, setFilterHari] = useState<HariKerja | 'ALL'>('ALL');
  const [filterKelas, setFilterKelas] = useState<string>('ALL');
  const [filterGuru, setFilterGuru] = useState<string>('ALL');
  const [dirSearch, setDirSearch] = useState('');
  const [pdfPage, setPdfPage] = useState<number | null>(null);
  const [selectedCell, setSelectedCell] = useState<SelectedCellInfo | null>(null);

  const bkSessions = useMemo(() => getAllBkSessions(), []);

  const uniqueTeachers = useMemo(() => {
    const seen = new Set<string>();
    const list: { nama: string; isBk: boolean; kodes: string[] }[] = [];
    TEACHER_CODES.forEach((t) => {
      if (!seen.has(t.nama)) {
        seen.add(t.nama);
        list.push({
          nama: t.nama,
          isBk: Boolean(t.isBk),
          kodes: TEACHER_CODES.filter((x) => x.nama === t.nama).map((x) => x.kode),
        });
      }
    });
    return list;
  }, []);

  const activeDays: DaySchedule[] = useMemo(() => {
    const source = tab === 'Siang' ? JADWAL_SIANG_DAYS : JADWAL_PAGI_DAYS;
    if (filterHari === 'ALL') return source;
    return source.filter((d) => d.hari === filterHari);
  }, [tab, filterHari]);

  const activeKelasList: readonly string[] = tab === 'Siang' ? KELAS_SIANG : KELAS_PAGI;

  const visibleKelasIndexes = useMemo(() => {
    if (filterKelas === 'ALL' || !activeKelasList.includes(filterKelas)) {
      return activeKelasList.map((_, i) => i);
    }
    const idx = activeKelasList.indexOf(filterKelas);
    return idx >= 0 ? [idx] : activeKelasList.map((_, i) => i);
  }, [activeKelasList, filterKelas]);

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    if (!q) return TEACHER_CODES;
    return TEACHER_CODES.filter(
      (t) =>
        t.kode.toLowerCase().includes(q) ||
        t.nama.toLowerCase().includes(q) ||
        t.mapel.toLowerCase().includes(q)
    );
  }, [dirSearch]);

  const handleTabChange = (next: TabKey) => {
    setTab(next);
    setFilterKelas('ALL');
  };

  const renderScheduleTable = (shift: JadwalShift, days: DaySchedule[], kelasList: readonly string[]) => {
    const notes = shift === 'Pagi' ? CATATAN_PAGI : CATATAN_SIANG;
    const isFilteringGuru = filterGuru !== 'ALL';

    return (
      <div className="glass-card rounded-2xl p-4 sm:p-6 print-document print:text-slate-900">
        <div className="text-center mb-4 print-break-avoid">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white print:text-slate-900">
            {JADWAL_KBM_META.judul} — {JADWAL_KBM_META.sekolah}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 print:text-slate-700 mt-0.5">
            TAHUN PELAJARAN {JADWAL_KBM_META.tahunPelajaran} &bull; {JADWAL_KBM_META.semester} — SHIFT {shift.toUpperCase()} (
            {shift === 'Pagi' ? 'KELAS 8 & 9' : 'KELAS 7'})
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-300/80 dark:border-white/15">
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="px-2 py-2 border border-slate-400/50 w-16 text-center">Hari</th>
                <th className="px-1.5 py-2 border border-slate-400/50 w-10 text-center">Jam</th>
                <th className="px-2 py-2 border border-slate-400/50 w-24 text-center whitespace-nowrap">Waktu</th>
                {visibleKelasIndexes.map((idx) => (
                  <th key={kelasList[idx]} className="px-2 py-2 border border-slate-400/50 text-center min-w-[68px]">
                    {kelasList[idx]}
                  </th>
                ))}
                <th className="px-2.5 py-2 border border-slate-400/50 min-w-[140px] text-left">Guru Piket</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => {
                const isToday = day.hari === todayHari;
                return day.slots.map((slot, sIdx) => {
                  const isFirst = sIdx === 0;
                  const rowSpan = day.slots.length;
                  const isHighlightedRow = isToday ? 'bg-sky-50/40 dark:bg-sky-500/[0.06]' : '';

                  return (
                    <tr
                      key={`${day.hari}-${sIdx}`}
                      className={`${isHighlightedRow} ${slot.isBreak ? 'bg-amber-50/90 dark:bg-amber-500/15 print:bg-amber-50' : ''}`}
                    >
                      {isFirst && (
                        <td
                          rowSpan={rowSpan}
                          className={`px-2 py-2 border border-slate-300 dark:border-white/15 font-bold text-center align-middle ${
                            isToday
                              ? 'bg-sky-600 text-white print:bg-slate-200 print:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white print:bg-slate-100 print:text-slate-900'
                          }`}
                        >
                          <div>{day.hari}</div>
                          {isToday && (
                            <div className="text-[9px] font-medium uppercase tracking-wide mt-0.5 opacity-90 no-print">
                              Hari Ini
                            </div>
                          )}
                        </td>
                      )}

                      <td className="px-1.5 py-1.5 border border-slate-300 dark:border-white/15 text-center font-semibold tabular-nums text-slate-700 dark:text-slate-200 print:text-slate-900">
                        {slot.jamKe}
                      </td>
                      <td className="px-2 py-1.5 border border-slate-300 dark:border-white/15 text-center whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300 print:text-slate-800">
                        {slot.waktu}
                      </td>

                      {slot.specialLabel ? (
                        <td
                          colSpan={visibleKelasIndexes.length}
                          className={`px-3 py-1.5 border border-slate-300 dark:border-white/15 text-center font-bold tracking-wide ${
                            slot.isBreak
                              ? 'text-amber-900 dark:text-amber-200 print:text-slate-900'
                              : 'bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 print:bg-emerald-50 print:text-slate-900'
                          }`}
                        >
                          {slot.specialLabel}
                        </td>
                      ) : (
                        visibleKelasIndexes.map((kIdx) => {
                          const rawVal = slot.cells?.[kIdx] || '';
                          if (slot.isReligious) {
                            return (
                              <td
                                key={`${day.hari}-${sIdx}-${kIdx}`}
                                className={`px-1.5 py-1.5 border border-slate-300 dark:border-white/15 text-center text-[10px] font-semibold ${
                                  rawVal
                                    ? 'bg-slate-800 text-white dark:bg-slate-700 print:bg-slate-200 print:text-slate-900'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              >
                                {rawVal || ''}
                              </td>
                            );
                          }

                          const info = TEACHER_CODE_MAP[rawVal];
                          const isBk = Boolean(info?.isBk);
                          const matchesGuru = !isFilteringGuru || info?.nama === filterGuru;
                          const kelasName = kelasList[kIdx];

                          return (
                            <td
                              key={`${day.hari}-${sIdx}-${kIdx}`}
                              className={`p-0 border border-slate-300 dark:border-white/15 text-center transition-opacity ${
                                matchesGuru ? 'opacity-100' : 'opacity-25'
                              }`}
                            >
                              {rawVal && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedCell({
                                      shift,
                                      hari: day.hari,
                                      jamKe: slot.jamKe,
                                      waktu: slot.waktu,
                                      kelas: kelasName,
                                      kode: rawVal,
                                      namaGuru: info?.nama || rawVal,
                                      mapel: info?.mapel || '-',
                                      waliKelas: WALI_KELAS_MAP[kelasName] || '-',
                                      isBk,
                                    })
                                  }
                                  title={info ? `${info.mapel} — ${info.nama}` : rawVal}
                                  className={`w-full h-full px-1.5 py-1.5 cursor-pointer transition-colors ${
                                    isBk
                                      ? 'bg-sky-600 text-white font-bold hover:bg-sky-500 print:bg-sky-100 print:text-slate-900'
                                      : isFilteringGuru && matchesGuru
                                      ? 'bg-amber-200/80 text-slate-950 font-bold dark:bg-amber-400/30 dark:text-amber-100'
                                      : 'text-slate-900 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-white/10 print:text-slate-900'
                                  }`}
                                >
                                  <div className="font-mono font-bold leading-none">{rawVal}</div>
                                  {isBk && (
                                    <div className="text-[8.5px] font-semibold leading-tight mt-0.5 opacity-95">
                                      BK
                                    </div>
                                  )}
                                </button>
                              )}
                            </td>
                          );
                        })
                      )}

                      {isFirst && (
                        <td
                          rowSpan={rowSpan}
                          className="px-2.5 py-2 border border-slate-300 dark:border-white/15 align-middle bg-slate-50/70 dark:bg-white/[0.03] text-slate-800 dark:text-slate-200 print:text-slate-900"
                        >
                          <div className="font-semibold leading-snug">{day.guruPiket}</div>
                          {day.guruMenyambut && day.guruMenyambut.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/10 text-[10px] text-slate-600 dark:text-slate-400 print:text-slate-600">
                              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
                                Penyambut Siswa:
                              </div>
                              <ul className="space-y-0.5">
                                {day.guruMenyambut.map((g) => (
                                  <li key={g}>{g}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                });
              })}

              {/* Row Wali Kelas */}
              <tr className="bg-slate-100 dark:bg-slate-800/90 print:bg-slate-100 font-medium">
                <td
                  colSpan={3}
                  className="px-2.5 py-2 border border-slate-300 dark:border-white/15 text-center font-bold text-slate-900 dark:text-white print:text-slate-900"
                >
                  Wali Kelas
                </td>
                {visibleKelasIndexes.map((idx) => (
                  <td
                    key={`wk-${kelasList[idx]}`}
                    className="px-1.5 py-2 border border-slate-300 dark:border-white/15 text-center text-[10px] text-slate-800 dark:text-slate-200 print:text-slate-900 leading-tight"
                  >
                    {WALI_KELAS_MAP[kelasList[idx]] || '-'}
                  </td>
                ))}
                <td className="border border-slate-300 dark:border-white/15" />
              </tr>
            </tbody>
          </table>
        </div>

        {/* Catatan */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-[11px] text-slate-700 dark:text-slate-300 print:text-slate-800 print-break-avoid">
          <p className="font-bold text-slate-900 dark:text-white print:text-slate-900 mb-1">CATATAN:</p>
          <ol className="list-decimal pl-5 space-y-0.5 leading-relaxed">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ol>
        </div>

        {/* Pengesahan */}
        <div className="grid grid-cols-2 gap-6 mt-7 px-2 sm:px-8 text-xs text-slate-800 dark:text-slate-200 print:text-slate-900 print-break-avoid">
          <div>
            <p>Mengetahui,</p>
            <p>Kepala {JADWAL_KBM_META.sekolah}</p>
            <div className="h-14" />
            <p className="font-bold underline">{JADWAL_KBM_META.kepalaSekolah}</p>
            <p className="font-mono text-[11px]">NIP. {JADWAL_KBM_META.nipKepalaSekolah}</p>
          </div>
          <div className="sm:pl-20">
            <p>{JADWAL_KBM_META.kotaTanggal}</p>
            <p>Wakasek Kurikulum</p>
            <div className="h-14" />
            <p className="font-bold underline">{JADWAL_KBM_META.wakasekKurikulum}</p>
            <p className="font-mono text-[11px]">NIP. {JADWAL_KBM_META.nipWakasekKurikulum}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title="Jadwal KBM TA 2026/2027"
        description={`${JADWAL_KBM_META.semester} · Shift Pagi (Kelas 8 & 9) & Shift Siang (Kelas 7) · Seluruh sesi BK (Kode 5 & 6) disorot otomatis`}
        actions={
          <>
            <button
              onClick={() => setPdfPage(tab === 'Siang' ? 2 : 1)}
              className={btnSecondaryClass}
            >
              <Eye className="w-4 h-4" />
              Lihat PDF Asli
            </button>
            <a
              href={JADWAL_KBM_PDF_URL}
              download={JADWAL_KBM_PDF_FILENAME}
              className={btnSecondaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF (2 Hal.)
            </a>
            <button onClick={() => window.print()} className={btnPrimaryClass}>
              <Printer className="w-4 h-4" />
              Cetak
            </button>
          </>
        }
      />

      {/* Tabs & Filters */}
      <div className="glass-card rounded-2xl p-4 mb-5 flex flex-col gap-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/45 dark:bg-white/10 border border-white/70 dark:border-white/15 rounded-xl">
            {([
              ['Pagi', 'Shift Pagi (Kelas 8 & 9)'],
              ['Siang', 'Shift Siang (Kelas 7)'],
              ['BK', `Jadwal Guru BK (${bkSessions.length} Kelas)`],
              ['Direktori', 'Kode Guru & Wali Kelas'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => handleTabChange(key)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                  tab === key
                    ? 'bg-white dark:bg-slate-900/85 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="w-3 h-3 rounded-xs bg-sky-600 inline-block" />
            Sesi Bimbingan &amp; Konseling (Kode 5 &amp; 6)
          </span>
        </div>

        {(tab === 'Pagi' || tab === 'Siang') && (
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/60 dark:border-white/10">
            <select
              value={filterHari}
              onChange={(e) => setFilterHari(e.target.value as HariKerja | 'ALL')}
              className="px-3 py-1.5 text-xs border border-neutral-200 dark:border-white/15 rounded-xl bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Semua Hari (Senin–Jumat)</option>
              {HARI_KERJA_LIST.map((h) => (
                <option key={h} value={h}>
                  {h}
                  {h === todayHari ? ' (Hari Ini)' : ''}
                </option>
              ))}
            </select>

            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="px-3 py-1.5 text-xs border border-neutral-200 dark:border-white/15 rounded-xl bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Semua Kelas ({tab === 'Pagi' ? '8.1–9.3' : '7.1–7.4'})</option>
              {activeKelasList.map((k) => (
                <option key={k} value={k}>
                  Kelas {k}
                </option>
              ))}
            </select>

            <select
              value={filterGuru}
              onChange={(e) => setFilterGuru(e.target.value)}
              className="px-3 py-1.5 text-xs border border-neutral-200 dark:border-white/15 rounded-xl bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100 max-w-xs"
            >
              <option value="ALL">Sorot Semua Guru</option>
              {uniqueTeachers.map((t) => (
                <option key={t.nama} value={t.nama}>
                  [{t.kodes.join('/')}] {t.nama}
                  {t.isBk ? ' (BK)' : ''}
                </option>
              ))}
            </select>

            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 ml-auto">
              <Info className="w-3.5 h-3.5" />
              Klik kode guru pada tabel untuk melihat detail mapel &amp; wali kelas.
            </span>
          </div>
        )}
      </div>

      {/* Main Content */}
      {tab === 'Pagi' && renderScheduleTable('Pagi', activeDays, KELAS_PAGI)}
      {tab === 'Siang' && renderScheduleTable('Siang', activeDays, KELAS_SIANG)}

      {tab === 'BK' && (
        <div className="space-y-4 print-document print:text-slate-900">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { kode: '5', nama: 'Hari Maktoharibi, S.Pd.', badge: 'Shift Pagi · 6 Kelas (VIII & IX)' },
              { kode: '6', nama: 'Harjanti Setyorini, S.Psi.', badge: 'Shift Pagi & Siang · 5 Kelas (VII & 8.1)' },
            ].map((guru) => {
              const items = bkSessions.filter((s) => s.kodeGuru === guru.kode);
              return (
                <div key={guru.kode} className="glass-card rounded-2xl p-5 print-break-avoid">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-600 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0">
                        {guru.kode}
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white print:text-slate-900">
                          {guru.nama}
                        </h3>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 print:text-slate-600">
                          {guru.badge}
                        </p>
                      </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-sky-500 shrink-0 no-print" />
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#1e3a5f] text-white">
                        <tr>
                          <th className="px-3 py-2">Hari</th>
                          <th className="px-3 py-2">Waktu</th>
                          <th className="px-3 py-2 text-center">Kelas</th>
                          <th className="px-3 py-2">Wali Kelas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                        {items.map((item) => (
                          <tr
                            key={`${item.hari}-${item.kelas}`}
                            className={item.hari === todayHari ? 'bg-sky-50/80 dark:bg-sky-500/15' : ''}
                          >
                            <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white print:text-slate-900">
                              {item.hari}
                              {item.hari === todayHari && (
                                <span className="ml-1.5 text-[10px] font-medium text-sky-700 dark:text-sky-300 no-print">
                                  (Hari ini)
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-slate-700 dark:text-slate-200 print:text-slate-800 whitespace-nowrap tabular-nums">
                              Jam {item.jamKe} · {item.waktu}
                            </td>
                            <td className="px-3 py-2 text-center font-mono font-bold text-navy-900 dark:text-sky-300 print:text-slate-900">
                              {item.kelas}
                            </td>
                            <td className="px-3 py-2 text-slate-600 dark:text-slate-300 print:text-slate-700">
                              {item.waliKelas}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="glass-card rounded-2xl p-5 print-break-avoid">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white print:text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-300" />
              Jadwal Guru Piket Harian (Koordinasi Siswa)
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {HARI_KERJA_LIST.map((hari) => {
                const pagi = JADWAL_PAGI_DAYS.find((d) => d.hari === hari)?.guruPiket || '-';
                const siang = JADWAL_SIANG_DAYS.find((d) => d.hari === hari)?.guruPiket || '-';
                const isToday = hari === todayHari;
                return (
                  <div
                    key={hari}
                    className={`rounded-xl p-3 border text-xs ${
                      isToday
                        ? 'bg-sky-50/90 border-sky-300 dark:bg-sky-500/20 dark:border-sky-400/40'
                        : 'bg-white/60 border-slate-200/80 dark:bg-white/[0.04] dark:border-white/10'
                    }`}
                  >
                    <p className="font-bold text-slate-900 dark:text-white print:text-slate-900 mb-1.5">
                      {hari}
                      {isToday && (
                        <span className="ml-1.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300 no-print">
                          • Hari Ini
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Pagi</p>
                    <p className="text-slate-800 dark:text-slate-200 print:text-slate-900 mb-1.5">{pagi}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Siang</p>
                    <p className="text-slate-800 dark:text-slate-200 print:text-slate-900">{siang}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'Direktori' && (
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 glass-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Daftar Kode Guru &amp; Mata Pelajaran (2026/2027)
              </h3>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dirSearch}
                  onChange={(e) => setDirSearch(e.target.value)}
                  placeholder="Cari kode, nama guru, mapel..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs glass-input rounded-xl focus:outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/10">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#1e3a5f] text-white">
                  <tr>
                    <th className="px-3 py-2 w-16 text-center">Kode</th>
                    <th className="px-3 py-2">Nama Guru</th>
                    <th className="px-3 py-2">Mata Pelajaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filteredDirectory.map((t) => (
                    <tr
                      key={t.kode}
                      className={t.isBk ? 'bg-sky-50/80 dark:bg-sky-500/15' : 'hover:bg-slate-50/70 dark:hover:bg-white/5'}
                    >
                      <td className="px-3 py-2 text-center font-mono font-bold text-navy-900 dark:text-sky-300">
                        {t.kode}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">{t.nama}</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                        {t.isBk ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-600 text-white">
                            BK
                          </span>
                        ) : (
                          t.mapel
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredDirectory.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                        Tidak ada guru yang cocok dengan pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 glass-card rounded-2xl p-5 self-start">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600 dark:text-sky-300" />
              Daftar Wali Kelas (11 Rombel)
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Shift Pagi (Kelas 8 &amp; 9)
                </p>
                <div className="divide-y divide-slate-100 dark:divide-white/10 rounded-xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
                  {KELAS_PAGI.map((k) => (
                    <div key={k} className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="font-mono font-bold text-navy-900 dark:text-sky-300">{k}</span>
                      <span className="text-slate-800 dark:text-slate-200 text-right">{WALI_KELAS_MAP[k]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Shift Siang (Kelas 7)
                </p>
                <div className="divide-y divide-slate-100 dark:divide-white/10 rounded-xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
                  {KELAS_SIANG.map((k) => (
                    <div key={k} className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="font-mono font-bold text-navy-900 dark:text-sky-300">{k}</span>
                      <span className="text-slate-800 dark:text-slate-200 text-right">{WALI_KELAS_MAP[k]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Sesi */}
      <Modal
        open={Boolean(selectedCell)}
        onClose={() => setSelectedCell(null)}
        title={selectedCell ? `Detail Jadwal — Kelas ${selectedCell.kelas}` : 'Detail Jadwal'}
        maxWidth="md"
        footer={
          <button onClick={() => setSelectedCell(null)} className={btnSecondaryClass}>
            Tutup
          </button>
        }
      >
        {selectedCell && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Clock className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                <span>
                  {selectedCell.hari} · Shift {selectedCell.shift} · Jam ke-{selectedCell.jamKe} ({selectedCell.waktu})
                </span>
              </div>
              {selectedCell.isBk && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-600 text-white">
                  Sesi BK
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                <p className="text-slate-500 dark:text-slate-400">Kode Guru</p>
                <p className="font-mono text-base font-bold text-navy-900 dark:text-sky-300 mt-0.5">
                  {selectedCell.kode}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                <p className="text-slate-500 dark:text-slate-400">Mata Pelajaran</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCell.mapel}</p>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                <p className="text-slate-500 dark:text-slate-400">Guru Pengampu</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCell.namaGuru}</p>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                <p className="text-slate-500 dark:text-slate-400">Wali Kelas {selectedCell.kelas}</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCell.waliKelas}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Penampil File PDF Asli */}
      <Modal
        open={pdfPage !== null}
        onClose={() => setPdfPage(null)}
        title={`Dokumen PDF Jadwal KBM TA 2026/2027${pdfPage ? ` — Halaman ${pdfPage}` : ''}`}
        maxWidth="4xl"
        footer={
          <>
            <a
              href={JADWAL_KBM_PDF_URL}
              download={JADWAL_KBM_PDF_FILENAME}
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
              Hal. 1 — Shift Pagi (Kelas 8 &amp; 9)
            </button>
            <button
              onClick={() => setPdfPage(2)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer border ${
                pdfPage === 2 ? 'glass-btn-primary text-white border-transparent' : 'glass-btn-secondary'
              }`}
            >
              Hal. 2 — Shift Siang (Kelas 7)
            </button>
          </div>
          {pdfPage !== null && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-white h-[70vh]">
              <iframe
                key={pdfPage}
                src={`${JADWAL_KBM_PDF_URL}#page=${pdfPage}`}
                title="PDF Jadwal KBM SMPN 53 Kota Bekasi 2026/2027"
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
