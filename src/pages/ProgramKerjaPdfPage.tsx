import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderInput,
  Info,
  Printer,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, logActivity } from '../lib/firebase';
import {
  ANGKET_20_ITEMS,
  PROGRAM_KERJA_CARAPAKAI,
  PROGRAM_KERJA_PDF_FILENAME,
  PROGRAM_KERJA_PDF_TOTAL_PAGES,
  PROGRAM_KERJA_PDF_URL,
  PROGRAM_KERJA_REFERENSI,
  PROGRAM_KERJA_SECTIONS,
  buildSmpProgramImportPayloads,
  type ProgramKerjaSheetId,
} from '../data/programKerjaPdf';
import { ProgramKerjaPrintSheet } from '../components/ProgramKerjaPrintSheet';
import {
  Modal,
  PageHeader,
  btnPrimaryClass,
  btnSecondaryClass,
} from '../components/UiPrimitives';
import type { NavSectionId } from '../types/models';

interface ProgramKerjaPdfPageProps {
  onNavigate?: (section: NavSectionId) => void;
}

interface PrintableCardConfig {
  sheetId: ProgramKerjaSheetId;
  code: string;
  title: string;
  pagesLabel: string;
  pdfPage: number;
  badge: string;
  badgeClass: string;
  description: string;
}

const PRINTABLE_CARDS: PrintableCardConfig[] = [
  {
    sheetId: 'A-01',
    code: 'A-01',
    title: 'Angket Kebutuhan Murid (20 Pernyataan)',
    pagesLabel: 'Hal. 2',
    pdfPage: 2,
    badge: 'Asesmen',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/30',
    description: 'Lembar angket 20 butir Ya/Tidak siap cetak untuk siswa (Pribadi, Sosial, Belajar, Karier). Dapat dimuat ke AKPD Digital.',
  },
  {
    sheetId: 'A-02',
    code: 'A-02',
    title: 'Rekap Angket dan Prioritas',
    pagesLabel: 'Hal. 3',
    pdfPage: 3,
    badge: 'Rekap',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/30',
    description: 'Format rekapitulasi jumlah Ya, persentase prioritas (≥50% Tinggi, 25–49% Sedang, <25% Rendah), serta kode RPL SD/SMP/SMA.',
  },
  {
    sheetId: 'P-01',
    code: 'P-01',
    title: 'Program Tahunan BK',
    pagesLabel: 'Hal. 4',
    pdfPage: 4,
    badge: 'Tahunan',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/30',
    description: 'Program induk satu tahun pelajaran (Rasional, Dasar, Tujuan, Komponen, Sarana, Biaya, Evaluasi) lengkap dengan pengesahan.',
  },
  {
    sheetId: 'P-03-GANJIL',
    code: 'P-03',
    title: 'Program Semester Ganjil — SMP / MTs',
    pagesLabel: 'Hal. 7',
    pdfPage: 7,
    badge: 'Utama SMP',
    badgeClass: 'bg-navy-50 text-navy-900 border-navy-200 dark:bg-blue-500/20 dark:text-blue-100 dark:border-blue-400/30',
    description: '9 kegiatan terstruktur bulan Juli–Desember (termasuk SMP-01, SMP-03, SMP-04, SMP-08, KEL-01) lengkap kolom tanda tangan.',
  },
  {
    sheetId: 'P-03-GENAP',
    code: 'P-03',
    title: 'Program Semester Genap — SMP / MTs',
    pagesLabel: 'Hal. 8',
    pdfPage: 8,
    badge: 'Utama SMP',
    badgeClass: 'bg-navy-50 text-navy-900 border-navy-200 dark:bg-blue-500/20 dark:text-blue-100 dark:border-blue-400/30',
    description: '9 kegiatan terstruktur bulan Januari–Juni (termasuk SMP-05, SMP-02, SMP-07, SMP-06, KEL-02, KON-01, PI-01).',
  },
  {
    sheetId: 'P-05',
    code: 'P-05',
    title: 'Format Program Semester Kosong',
    pagesLabel: 'Hal. 11',
    pdfPage: 11,
    badge: 'Templat',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/30',
    description: 'Tabel kosong 14 baris siap cetak A4 untuk penyusunan jadwal semester manual sesuai kebutuhan sekolah.',
  },
];

const PDF_JUMP_ITEMS = [
  { label: 'Hal. 1 · Cover', page: 1 },
  { label: 'A-01 (2)', page: 2 },
  { label: 'A-02 (3)', page: 3 },
  { label: 'P-01 (4)', page: 4 },
  { label: 'P-02 SD (5–6)', page: 5 },
  { label: 'P-03 SMP (7–8)', page: 7 },
  { label: 'P-04 SMA (9–10)', page: 9 },
  { label: 'P-05 Kosong (11)', page: 11 },
];

export const ProgramKerjaPdfPage: React.FC<ProgramKerjaPdfPageProps> = ({ onNavigate }) => {
  const { isGuruBK, profile, role, schoolProfile } = useAuth();
  const { programs, akpdQuestions, refreshCollection } = useData();
  const { showToast } = useToast();

  const [activeSheet, setActiveSheet] = useState<ProgramKerjaSheetId | null>(null);
  const [pdfPage, setPdfPage] = useState<number | null>(null);
  const [importingPrograms, setImportingPrograms] = useState(false);
  const [importingAkpd, setImportingAkpd] = useState(false);

  const importPayloads = useMemo(
    () => buildSmpProgramImportPayloads(schoolProfile.tahunPelajaran || '2026/2027', schoolProfile.namaSekolah),
    [schoolProfile.tahunPelajaran, schoolProfile.namaSekolah]
  );

  const existingProgramKeys = useMemo(() => {
    const s = new Set<string>();
    programs.forEach((p) => {
      s.add(`${p.tipeProgram}__${p.semester || 'Tahunan'}__${p.jenisKegiatan.trim().toLowerCase()}`);
    });
    return s;
  }, [programs]);

  const syncedProgramCount = useMemo(
    () =>
      importPayloads.filter((item) =>
        existingProgramKeys.has(`${item.tipeProgram}__${item.semester || 'Tahunan'}__${item.jenisKegiatan.trim().toLowerCase()}`)
      ).length,
    [importPayloads, existingProgramKeys]
  );

  const existingQuestionSet = useMemo(() => {
    const s = new Set<string>();
    akpdQuestions.forEach((q) => s.add(q.pertanyaan.trim().toLowerCase()));
    return s;
  }, [akpdQuestions]);

  const syncedQuestionCount = useMemo(
    () => ANGKET_20_ITEMS.filter((it) => existingQuestionSet.has(it.pernyataan.trim().toLowerCase())).length,
    [existingQuestionSet]
  );

  const handleImportPrograms = async () => {
    if (!isGuruBK) return;
    const toAdd = importPayloads.filter(
      (item) =>
        !existingProgramKeys.has(
          `${item.tipeProgram}__${item.semester || 'Tahunan'}__${item.jenisKegiatan.trim().toLowerCase()}`
        )
    );
    if (toAdd.length === 0) {
      showToast('Seluruh kegiatan P-01 dan P-03 (SMP/MTs) sudah tersedia di database.', 'info');
      return;
    }
    setImportingPrograms(true);
    try {
      for (const payload of toAdd) {
        await createRecord('counseling_programs', payload);
      }
      await logActivity(
        'Impor Paket Program Kerja',
        'Program Kerja BK',
        `${toAdd.length} kegiatan dari P-01 & P-03 (SMP/MTs) diimpor ke Program Tahunan & Semester.`,
        profile?.nama,
        role
      );
      await refreshCollection('programs');
      showToast(`${toAdd.length} kegiatan P-01 & P-03 berhasil diimpor ke Program Kerja BK.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengimpor program kerja.', 'error');
    } finally {
      setImportingPrograms(false);
    }
  };

  const handleImportAkpdQuestions = async () => {
    if (!isGuruBK) return;
    const toAdd = ANGKET_20_ITEMS.filter(
      (item) => !existingQuestionSet.has(item.pernyataan.trim().toLowerCase())
    );
    if (toAdd.length === 0) {
      showToast('Seluruh 20 butir Angket A-01 sudah tersedia di AKPD Digital.', 'info');
      return;
    }
    setImportingAkpd(true);
    try {
      for (const item of toAdd) {
        await createRecord('akpd_questions', {
          kode: item.kode,
          pertanyaan: item.pernyataan,
          bidangLayanan: item.bidang,
          opsiJawaban: 'Ya, Tidak',
          isActive: true,
          urutan: item.no,
        });
      }
      await logActivity(
        'Impor Angket A-01',
        'AKPD Digital',
        `${toAdd.length} butir pertanyaan Angket A-01 dimuat ke AKPD Digital.`,
        profile?.nama,
        role
      );
      await refreshCollection('akpdQuestions');
      showToast(`${toAdd.length} butir Angket A-01 berhasil dimuat ke AKPD Digital.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat butir Angket A-01.', 'error');
    } finally {
      setImportingAkpd(false);
    }
  };

  const refSections = useMemo(
    () => PROGRAM_KERJA_SECTIONS.filter((s) => s.code === 'P-02' || s.code === 'P-04'),
    []
  );

  const activeCardMeta = PRINTABLE_CARDS.find((c) => c.sheetId === activeSheet) || null;

  return (
    <div>
      <PageHeader
        title="Paket Program Kerja BK (PDF)"
        description={`Dokumen lengkap ${PROGRAM_KERJA_PDF_TOTAL_PAGES} halaman (A-01, A-02, P-01 s.d. P-05) siap cetak dan impor untuk ${schoolProfile.namaSekolah}.`}
        actions={
          <>
            <button onClick={() => setPdfPage(1)} className={btnSecondaryClass}>
              <Eye className="w-4 h-4" />
              Lihat PDF Asli ({PROGRAM_KERJA_PDF_TOTAL_PAGES} Hal.)
            </button>
            <a
              href={PROGRAM_KERJA_PDF_URL}
              download={PROGRAM_KERJA_PDF_FILENAME}
              className={btnSecondaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF Lengkap
            </a>
            {isGuruBK && (
              <button
                onClick={handleImportPrograms}
                disabled={importingPrograms}
                className={btnPrimaryClass}
              >
                <FolderInput className={`w-4 h-4 ${importingPrograms ? 'animate-pulse' : ''}`} />
                {importingPrograms ? 'Mengimpor...' : 'Impor P-01 & P-03 ke Database'}
              </button>
            )}
          </>
        }
      />

      {/* Ringkasan sinkronisasi */}
      <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 no-print">
        <span className="inline-flex items-center gap-1.5 glass-card rounded-xl px-3 py-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
          <strong className="text-slate-900 dark:text-white">{syncedProgramCount}</strong> / {importPayloads.length} kegiatan P-01 &amp; P-03 ada di database
        </span>
        <span className="inline-flex items-center gap-1.5 glass-card rounded-xl px-3 py-1.5">
          <ClipboardList className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" />
          <strong className="text-slate-900 dark:text-white">{syncedQuestionCount}</strong> / {ANGKET_20_ITEMS.length} butir Angket A-01 di AKPD Digital
        </span>
        {isGuruBK && (
          <button
            onClick={handleImportAkpdQuestions}
            disabled={importingAkpd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-sky-200 dark:border-sky-400/30 bg-sky-50/90 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-500/30 transition-colors cursor-pointer disabled:opacity-60"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {importingAkpd ? 'Memuat butir...' : 'Muat 20 Butir A-01 ke AKPD Digital'}
          </button>
        )}
      </div>

      {/* Cara Pakai & Dasar Acuan */}
      <div className="glass-card rounded-2xl p-5 mb-5 no-print">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/20 border border-amber-200/80 dark:border-amber-400/30 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Cara Pakai (3 Menit)
            </h3>
            <ol className="list-decimal pl-5 mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {PROGRAM_KERJA_CARAPAKAI.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-2.5 text-[11px] italic text-slate-500 dark:text-slate-400 leading-relaxed">
              {PROGRAM_KERJA_REFERENSI}
            </p>
          </div>
        </div>
      </div>

      {/* Pratinjau Cetak A4 Aktif */}
      {activeSheet && activeCardMeta && (
        <div className="mb-6">
          <div className="glass-card rounded-2xl p-3.5 mb-3 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                Pratinjau Cetak A4 — {activeCardMeta.code} | {activeCardMeta.title}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Identitas sekolah, tahun ajaran, dan tanda tangan terisi otomatis dari Profil Sekolah.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeSheet === 'A-01' && isGuruBK && (
                <button
                  onClick={handleImportAkpdQuestions}
                  disabled={importingAkpd}
                  className={btnSecondaryClass}
                >
                  <ClipboardList className="w-4 h-4" />
                  {importingAkpd ? 'Memuat...' : 'Muat ke AKPD Digital'}
                </button>
              )}
              {activeSheet === 'P-01' && onNavigate && (
                <button onClick={() => onNavigate('program-tahunan')} className={btnSecondaryClass}>
                  Buka Program Tahunan
                </button>
              )}
              {(activeSheet === 'P-03-GANJIL' || activeSheet === 'P-03-GENAP') && onNavigate && (
                <button onClick={() => onNavigate('program-semester')} className={btnSecondaryClass}>
                  Buka Program Semester
                </button>
              )}
              <button onClick={() => setPdfPage(activeCardMeta.pdfPage)} className={btnSecondaryClass}>
                <Eye className="w-4 h-4" />
                PDF Asli ({activeCardMeta.pagesLabel})
              </button>
              <button onClick={() => window.print()} className={btnPrimaryClass}>
                <Printer className="w-4 h-4" />
                Cetak A4
              </button>
              <button
                onClick={() => setActiveSheet(null)}
                className="p-2 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 cursor-pointer"
                aria-label="Tutup pratinjau cetak"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <ProgramKerjaPrintSheet sheetId={activeSheet} school={schoolProfile} />
        </div>
      )}

      {/* Grid Kartu Bagian Utama (A-01, A-02, P-01, P-03, P-05) */}
      <div className="no-print">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Bagian Siap Cetak &amp; Pakai untuk {schoolProfile.namaSekolah}
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {PRINTABLE_CARDS.map((card) => {
            const isSelected = activeSheet === card.sheetId;
            return (
              <div
                key={card.sheetId}
                className={`glass-card rounded-2xl p-5 flex flex-col justify-between transition-all ${
                  isSelected ? 'ring-2 ring-sky-500/70 dark:ring-sky-400/70' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-xs font-bold text-navy-900 dark:text-sky-300 bg-white/70 dark:bg-white/10 px-2.5 py-1 rounded-lg border border-slate-200/70 dark:border-white/15">
                      {card.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${card.badgeClass}`}>
                        {card.badge}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{card.pagesLabel}</span>
                    </div>
                  </div>
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {card.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-200/60 dark:border-white/10">
                  <button
                    onClick={() => {
                      setActiveSheet(card.sheetId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'glass-btn-primary text-white'
                        : 'bg-slate-900/90 hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white'
                    }`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Pratinjau &amp; Cetak
                  </button>
                  <button
                    onClick={() => setPdfPage(card.pdfPage)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-white/15 bg-white/60 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    PDF Asli
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Referensi Jenjang Lain (P-02 SD/MI & P-04 SMA/MA/SMK) */}
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Referensi Jenjang Lain di Dalam File PDF Asli
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {refSections.map((sec) => (
            <div
              key={sec.code}
              className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {sec.code} — {sec.title}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">({sec.pagesLabel})</span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {sec.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPdfPage(sec.pageStart)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-white/15 bg-white/70 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-white/15 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Buka
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Penampil PDF Asli */}
      <Modal
        open={pdfPage !== null}
        onClose={() => setPdfPage(null)}
        title={`Dokumen PDF Paket Program Kerja BK${pdfPage ? ` — Halaman ${pdfPage} dari ${PROGRAM_KERJA_PDF_TOTAL_PAGES}` : ''}`}
        maxWidth="4xl"
        footer={
          <>
            <a
              href={PROGRAM_KERJA_PDF_URL}
              download={PROGRAM_KERJA_PDF_FILENAME}
              className={btnPrimaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF Lengkap ({PROGRAM_KERJA_PDF_TOTAL_PAGES} Hal.)
            </a>
            <button onClick={() => setPdfPage(null)} className={btnSecondaryClass}>
              Tutup
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {PDF_JUMP_ITEMS.map((item) => (
              <button
                key={item.page}
                onClick={() => setPdfPage(item.page)}
                className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg cursor-pointer border transition-colors ${
                  pdfPage === item.page
                    ? 'glass-btn-primary text-white border-transparent'
                    : 'glass-btn-secondary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {pdfPage !== null && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-white h-[70vh]">
              <iframe
                key={pdfPage}
                src={`${PROGRAM_KERJA_PDF_URL}#page=${pdfPage}`}
                title="PDF Paket Program Kerja BK SMPN 53 Kota Bekasi"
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
