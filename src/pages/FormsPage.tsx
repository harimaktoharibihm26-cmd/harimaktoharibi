import React, { useMemo, useState } from 'react';
import {
  Plus,
  FileSpreadsheet,
  Printer,
  Pencil,
  Trash2,
  Lock,
  FileText,
  Download,
  Eye,
  BookOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import { FORMULIR_BK_LIST, type CounselingForm } from '../types/models';
import {
  FORMULIR_KONSELING_PDF_FILENAME,
  FORMULIR_KONSELING_PDF_URL,
  FORMULIR_PDF_CARAPAKAI,
  FORMULIR_PDF_TEMPLATES,
  getFormulirPdfTemplateByJenis,
  type FormulirPdfTemplate,
} from '../data/formulirKonselingPdf';
import { FormulirPrintSheet } from '../components/FormulirPrintSheet';
import {
  compareKelas,
  exportDocumentBlocksToPDF,
  formatTanggalIndo,
  todayISO,
} from '../utils/formatters';
import {
  AccessRestricted,
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

const FORM_FIELDS_BY_TYPE: Record<string, string[]> = {
  'Formulir Identitas Peserta Didik': ['Hobi / Minat', 'Cita-Cita', 'Prestasi', 'Kondisi Kesehatan', 'Catatan Khusus'],
  'Formulir Data Orang Tua/Wali': ['Nama Ayah', 'Pekerjaan Ayah', 'Nama Ibu', 'Pekerjaan Ibu', 'Kontak Darurat'],
  'Formulir Konseling Individual': ['Keluhan / Masalah Utama', 'Latar Belakang', 'Alternatif Solusi', 'Komitmen Siswa', 'Rencana Sesi Berikutnya'],
  'Formulir Konseling Kelompok': ['Nama Anggota Kelompok', 'Topik Pembahasan', 'Dinamika Kelompok', 'Kesepakatan Bersama', 'Tindak Lanjut'],
  'Formulir Konsultasi': ['Pihak yang Berkonsultasi', 'Jabatan / Hubungan', 'Pokok Konsultasi', 'Saran / Solusi', 'Tindak Lanjut'],
  'Formulir Asesmen Siswa': ['Instrumen Asesmen', 'Temuan Utama', 'Kekuatan Siswa', 'Kebutuhan Pendampingan', 'Rekomendasi'],
  'Formulir Pengaduan Siswa': ['Pelapor', 'Tanggal Kejadian', 'Kronologi Singkat', 'Bukti / Saksi', 'Tindakan Awal'],
  'Formulir Catatan Kejadian': ['Waktu & Tempat', 'Uraian Kejadian', 'Pihak Terlibat', 'Tindakan Guru', 'Status Akhir'],
  'Formulir Persetujuan Orang Tua': ['Tujuan Layanan / Kegiatan', 'Bentuk Persetujuan', 'Catatan Orang Tua', 'Kontak Konfirmasi'],
  'Formulir Kunjungan Rumah': ['Alamat Kunjungan', 'Pihak yang Ditemui', 'Gambaran Lingkungan Rumah', 'Hasil Wawancara', 'Kesepakatan'],
  'Formulir Rujukan': ['Tujuan Rujukan', 'Alasan Rujukan', 'Ringkasan Kondisi Siswa', 'Dokumen Pendukung', 'Tindak Lanjut'],
  'Formulir Evaluasi Layanan': ['Topik Layanan', 'Tingkat Kepahaman', 'Manfaat yang Dirasakan', 'Saran Peserta Didik'],
  ...Object.fromEntries(FORMULIR_PDF_TEMPLATES.map((t) => [t.jenisFormulir, t.fields])),
};

type FormsTab = 'paket' | 'arsip' | 'lainnya';

export const FormsPage: React.FC = () => {
  const { schoolProfile, isGuruBK, isWaliKelas, profile, role } = useAuth();
  const { forms, students, refreshCollection } = useData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<FormsTab>('paket');
  const [filterJenis, setFilterJenis] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CounselingForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingForm | null>(null);
  const [saving, setSaving] = useState(false);

  // Pratinjau cetak A4 template (F-01 s.d. F-09)
  const [previewTemplate, setPreviewTemplate] = useState<FormulirPdfTemplate | null>(null);
  const [previewPrefill, setPreviewPrefill] = useState<{
    namaSiswa?: string;
    kelas?: string;
    tanggal?: string;
    dataIsian?: Record<string, string>;
  } | undefined>(undefined);
  const [f07Class, setF07Class] = useState('');
  const [previewTopik, setPreviewTopik] = useState('');

  // Viewer PDF asli yang diunggah
  const [pdfViewerPage, setPdfViewerPage] = useState<number | null>(null);

  const [formState, setFormState] = useState({
    jenisFormulir: FORMULIR_PDF_TEMPLATES[0].jenisFormulir,
    nomorFormulir: '',
    studentId: '',
    namaSiswa: '',
    kelas: '',
    tanggal: todayISO(),
    ringkasan: '',
    isConfidential: true,
    dataIsian: {} as Record<string, string>,
  });

  const filtered = useMemo(
    () =>
      forms
        .filter((f) => filterJenis === 'ALL' || f.jenisFormulir === filterJenis)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [forms, filterJenis]
  );

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.kelas) set.add(s.kelas);
    });
    return Array.from(set).sort(compareKelas);
  }, [students]);

  const f07Students = useMemo(() => {
    if (!f07Class) return [];
    return students
      .filter((s) => s.kelas === f07Class && s.status === 'Aktif')
      .sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap, 'id'));
  }, [students, f07Class]);

  if (isWaliKelas) {
    return (
      <div>
        <PageHeader title="Formulir BK" />
        <AccessRestricted message="Akses arsip formulir BK dibatasi untuk Guru BK, Super Admin, dan Kepala Sekolah (non-rahasia)." />
      </div>
    );
  }

  const dynamicFields =
    FORM_FIELDS_BY_TYPE[formState.jenisFormulir] || ['Keterangan', 'Hasil', 'Tindak Lanjut'];

  const nextFormNumber = (jenis?: string) => {
    const tpl = jenis ? getFormulirPdfTemplateByJenis(jenis) : undefined;
    const prefix = tpl ? tpl.code : 'FRM';
    const year = new Date().getFullYear();
    let maxSeq = forms.length;
    for (const f of forms) {
      const m = (f.nomorFormulir || '').match(/(\d+)$/);
      if (m) {
        const n = Number(m[1]);
        if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
      }
    }
    return `${prefix}-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
  };

  const openCreate = (jenis?: string) => {
    const selectedJenis = jenis || FORMULIR_PDF_TEMPLATES[0].jenisFormulir;
    const tpl = getFormulirPdfTemplateByJenis(selectedJenis);
    setEditing(null);
    setFormState({
      jenisFormulir: selectedJenis,
      nomorFormulir: nextFormNumber(selectedJenis),
      studentId: '',
      namaSiswa: '',
      kelas: '',
      tanggal: todayISO(),
      ringkasan: '',
      isConfidential: tpl
        ? tpl.defaultConfidential
        : selectedJenis.includes('Konseling Individual') ||
          selectedJenis.includes('Pengaduan') ||
          selectedJenis.includes('Rujukan'),
      dataIsian: {},
    });
    setModalOpen(true);
  };

  const openEdit = (f: CounselingForm) => {
    setEditing(f);
    setFormState({
      jenisFormulir: f.jenisFormulir,
      nomorFormulir: f.nomorFormulir || '',
      studentId: f.studentId || '',
      namaSiswa: f.namaSiswa || '',
      kelas: f.kelas || '',
      tanggal: f.tanggal,
      ringkasan: f.ringkasan || '',
      isConfidential: f.isConfidential,
      dataIsian: f.dataIsian || {},
    });
    setModalOpen(true);
  };

  const openTemplatePreview = (tpl: FormulirPdfTemplate, savedRecord?: CounselingForm) => {
    setPreviewTemplate(tpl);
    setPreviewTopik(
      savedRecord?.dataIsian?.['Topik layanan'] ||
        savedRecord?.dataIsian?.['Topik layanan / kode RPL'] ||
        savedRecord?.dataIsian?.['Topik / tujuan'] ||
        ''
    );
    if (savedRecord) {
      setPreviewPrefill({
        namaSiswa: savedRecord.namaSiswa,
        kelas: savedRecord.kelas,
        tanggal: formatTanggalIndo(savedRecord.tanggal),
        dataIsian: savedRecord.dataIsian,
      });
      if (savedRecord.kelas && tpl.code === 'F-07') {
        setF07Class(savedRecord.kelas);
      }
    } else {
      setPreviewPrefill(undefined);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleanedMap: Record<string, string> = {};
    Object.entries(formState.dataIsian).forEach(([k, v]) => {
      cleanedMap[k] = truncateString(v, 1000);
    });
    const payload = {
      jenisFormulir: truncateString(formState.jenisFormulir, 120),
      nomorFormulir: truncateString(formState.nomorFormulir, 40),
      studentId: truncateString(formState.studentId, 128),
      namaSiswa: truncateString(formState.namaSiswa, 140),
      kelas: truncateString(formState.kelas, 30),
      tanggal: truncateString(formState.tanggal, 20),
      dataIsian: cleanedMap,
      ringkasan: truncateString(formState.ringkasan, 1500),
      isConfidential: formState.isConfidential,
    };
    try {
      if (editing) {
        await updateRecord('counseling_forms', editing.id, payload);
        await logActivity('Edit Formulir BK', 'Formulir BK', `${payload.jenisFormulir} - ${payload.namaSiswa}`, profile?.nama, role);
        showToast('Formulir berhasil diperbarui.', 'success');
      } else {
        await createRecord('counseling_forms', payload);
        await logActivity('Isi Formulir BK', 'Formulir BK', `${payload.jenisFormulir} - ${payload.namaSiswa}`, profile?.nama, role);
        showToast('Formulir BK berhasil disimpan.', 'success');
      }
      await refreshCollection('forms');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan formulir.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = (f: CounselingForm) => {
    const definedKeys = FORM_FIELDS_BY_TYPE[f.jenisFormulir] || [];
    const dataMap = f.dataIsian || {};
    const orderedKeys = [
      ...definedKeys.filter((k) => k in dataMap || definedKeys.includes(k)),
      ...Object.keys(dataMap).filter((k) => !definedKeys.includes(k)),
    ];
    const entries = orderedKeys.map((heading) => ({
      heading,
      content: dataMap[heading] || '-',
    }));
    exportDocumentBlocksToPDF({
      school: schoolProfile,
      title: f.jenisFormulir,
      subtitle: `Nomor: ${f.nomorFormulir || '-'} · Tanggal: ${formatTanggalIndo(f.tanggal)}`,
      metaRows: [
        { label: 'Nama Peserta Didik', value: f.namaSiswa || '-' },
        { label: 'Kelas', value: f.kelas || '-' },
        { label: 'Sifat Dokumen', value: f.isConfidential ? 'Rahasia' : 'Terbuka Internal' },
      ],
      sections: [
        ...entries,
        { heading: 'Ringkasan / Catatan Akhir', content: f.ringkasan || '-' },
      ],
      fileName: `${f.jenisFormulir.replace(/[|\s/]+/g, '_')}_${f.namaSiswa || 'BK'}.pdf`,
      showPrincipalSignature: !f.isConfidential,
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_forms', deleteTarget.id);
      await logActivity('Hapus Formulir BK', 'Formulir BK', `${deleteTarget.jenisFormulir} - ${deleteTarget.namaSiswa}`, profile?.nama, role);
      await refreshCollection('forms');
      showToast('Formulir dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus formulir.', 'error');
    }
  };

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Formulir BK Digital"
          description="9 formulir konseling siap cetak (F-01 s.d. F-09) dari dokumen PDF resmi serta 12 formulir administrasi BK."
          actions={
            <>
              <a
                href={FORMULIR_KONSELING_PDF_URL}
                download={FORMULIR_KONSELING_PDF_FILENAME}
                className={btnSecondaryClass}
              >
                <Download className="w-4 h-4" />
                Unduh PDF Asli (10 Hal.)
              </a>
              {isGuruBK && (
                <button onClick={() => openCreate()} className={btnPrimaryClass}>
                  <Plus className="w-4 h-4" />
                  Isi Formulir Baru
                </button>
              )}
            </>
          }
        />

        {/* Segmented tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl mb-5">
          <button
            onClick={() => setActiveTab('paket')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'paket'
                ? 'bg-white dark:bg-slate-900/85 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Formulir Konseling (F-01 s.d. F-09)
          </button>
          <button
            onClick={() => setActiveTab('arsip')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'arsip'
                ? 'bg-white dark:bg-slate-900/85 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Arsip Tersimpan ({forms.length})
          </button>
          <button
            onClick={() => setActiveTab('lainnya')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              activeTab === 'lainnya'
                ? 'bg-white dark:bg-slate-900/85 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Formulir Administrasi Lainnya (12)
          </button>
        </div>
      </div>

      {/* Pratinjau Cetak A4 Aktif (F-01 s.d. F-09) */}
      {previewTemplate && (
        <div className="mb-6">
          <div className="glass-card rounded-2xl p-4 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
            <div>
              <p className="text-xs font-semibold text-navy-900 dark:text-sky-300">
                Pratinjau Cetak A4 · {previewTemplate.code} (Halaman {previewTemplate.pageNumber})
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {previewTemplate.title}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {previewTemplate.code === 'F-07' && (
                <select
                  value={f07Class}
                  onChange={(e) => setF07Class(e.target.value)}
                  className="px-3 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
                >
                  <option value="">Lembar Kosong (36 baris)</option>
                  {classOptions.map((k) => (
                    <option key={k} value={k}>
                      Isi Otomatis Kelas {k}
                    </option>
                  ))}
                </select>
              )}
              {(previewTemplate.code === 'F-07' || previewTemplate.code === 'F-08') && (
                <input
                  type="text"
                  value={previewTopik}
                  onChange={(e) => setPreviewTopik(e.target.value)}
                  placeholder="Topik layanan / kode RPL..."
                  className="px-3 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100 w-52"
                />
              )}
              <button
                onClick={() => setPdfViewerPage(previewTemplate.pageNumber)}
                className={btnSecondaryClass}
              >
                <Eye className="w-4 h-4" />
                PDF Asli
              </button>
              <button onClick={() => window.print()} className={btnPrimaryClass}>
                <Printer className="w-4 h-4" />
                Cetak A4
              </button>
              <button
                onClick={() => {
                  setPreviewTemplate(null);
                  setPreviewPrefill(undefined);
                }}
                className={btnSecondaryClass}
                title="Tutup pratinjau"
              >
                <X className="w-4 h-4" />
                Tutup
              </button>
            </div>
          </div>

          <FormulirPrintSheet
            template={previewTemplate}
            school={schoolProfile}
            selectedClass={f07Class}
            classStudents={previewTemplate.code === 'F-07' ? f07Students : []}
            topik={previewTopik}
            prefill={previewPrefill}
          />
        </div>
      )}

      {/* TAB 1: Paket Formulir PDF (F-01 s.d. F-09) */}
      {activeTab === 'paket' && (
        <div className="space-y-5 no-print">
          {/* Cara Pakai & Info Dokumen */}
          <div className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Paket Formulir Konseling — {schoolProfile.namaSekolah} (9 Formulir Siap Cetak)
                </h2>
              </div>
              <ol className="list-decimal pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {FORMULIR_PDF_CARAPAKAI.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                Sumber dokumen: FORMULIR_KONSELING_SMPN_53_KOTA_BEKASI.pdf (10 halaman termasuk Daftar Isi di Hal. 1).
              </p>
            </div>
            <button
              onClick={() => setPdfViewerPage(1)}
              className={`${btnSecondaryClass} shrink-0 self-start lg:self-center`}
            >
              <FileText className="w-4 h-4" />
              Lihat Dokumen PDF Penuh
            </button>
          </div>

          {/* Grid 9 Formulir (F-01 s.d. F-09) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FORMULIR_PDF_TEMPLATES.map((tpl) => {
              const savedCount = forms.filter((f) => f.jenisFormulir === tpl.jenisFormulir).length;
              return (
                <div
                  key={tpl.code}
                  className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-navy-900 dark:text-sky-300">
                        {tpl.code}
                        {tpl.defaultConfidential && (
                          <Lock className="w-3 h-3 text-amber-600 dark:text-amber-300" aria-label="Rahasia" />
                        )}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Hal. {tpl.pageNumber}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {tpl.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {tpl.subtitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                      {tpl.category}
                      {savedCount > 0 && ` · ${savedCount} arsip tersimpan`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
                    <button
                      onClick={() => openTemplatePreview(tpl)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white glass-btn-primary rounded-lg cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Pratinjau & Cetak
                    </button>
                    {isGuruBK && (
                      <button
                        onClick={() => openCreate(tpl.jenisFormulir)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg glass-btn-secondary cursor-pointer"
                        title="Isi digital dan simpan ke database"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Isi Digital
                      </button>
                    )}
                    <button
                      onClick={() => setPdfViewerPage(tpl.pageNumber)}
                      className="inline-flex items-center justify-center p-1.5 text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                      title={`Buka halaman ${tpl.pageNumber} pada PDF asli`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Arsip Tersimpan */}
      {activeTab === 'arsip' && (
        <div className="glass-card rounded-2xl overflow-hidden no-print">
          <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex flex-wrap items-center gap-3">
            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100 max-w-md w-full"
            >
              <option value="ALL">Semua Jenis Formulir ({forms.length})</option>
              <optgroup label="Formulir Konseling (F-01 s.d. F-09)">
                {FORMULIR_PDF_TEMPLATES.map((t) => (
                  <option key={t.code} value={t.jenisFormulir}>
                    {t.jenisFormulir}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Formulir Administrasi Lainnya">
                {FORMULIR_BK_LIST.map((jf) => (
                  <option key={jf} value={jf}>
                    {jf}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<FileSpreadsheet className="w-5 h-5" />}
              title="Belum ada arsip formulir tersimpan"
              description="Klik 'Isi Digital' pada salah satu formulir F-01 s.d. F-09 atau buat formulir baru."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3">Nomor</th>
                    <th className="px-4 py-3">Jenis Formulir</th>
                    <th className="px-4 py-3">Siswa / Kelas</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filtered.map((f) => {
                    const tpl = getFormulirPdfTemplateByJenis(f.jenisFormulir);
                    return (
                      <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {f.nomorFormulir || '-'}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-1.5">
                            {f.jenisFormulir}
                            {f.isConfidential && <Lock className="w-3 h-3 text-amber-600 dark:text-amber-300" />}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">
                          {f.namaSiswa || '-'} {f.kelas ? `(${f.kelas})` : ''}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          {formatTanggalIndo(f.tanggal)}
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          {tpl && (
                            <button
                              onClick={() => openTemplatePreview(tpl, f)}
                              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer"
                              title="Pratinjau Format Asli A4"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDownloadPdf(f)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer"
                            title="Unduh PDF"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          {isGuruBK && (
                            <>
                              <button
                                onClick={() => openEdit(f)}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(f)}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 12 Formulir Administrasi Lainnya */}
      {activeTab === 'lainnya' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
          {FORMULIR_BK_LIST.map((jf, i) => (
            <button
              key={jf}
              onClick={() => openCreate(jf)}
              disabled={!isGuruBK}
              className="text-left p-4 glass-card glass-card-hover rounded-2xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="font-mono text-[10px] text-slate-400 dark:text-slate-400">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-xs font-medium text-slate-900 dark:text-white mt-1 leading-snug">
                {jf}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Modal Penampil File PDF Asli */}
      <Modal
        open={pdfViewerPage !== null}
        onClose={() => setPdfViewerPage(null)}
        title={`Dokumen PDF Formulir Konseling${pdfViewerPage ? ` — Halaman ${pdfViewerPage}` : ''}`}
        maxWidth="4xl"
        footer={
          <>
            <a
              href={FORMULIR_KONSELING_PDF_URL}
              download={FORMULIR_KONSELING_PDF_FILENAME}
              className={btnPrimaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF Lengkap (10 Hal.)
            </a>
            <button onClick={() => setPdfViewerPage(null)} className={btnSecondaryClass}>
              Tutup
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setPdfViewerPage(1)}
              className={`px-2.5 py-1 text-xs rounded-lg cursor-pointer border ${
                pdfViewerPage === 1
                  ? 'glass-btn-primary text-white border-transparent'
                  : 'glass-btn-secondary'
              }`}
            >
              Daftar Isi
            </button>
            {FORMULIR_PDF_TEMPLATES.map((t) => (
              <button
                key={t.code}
                onClick={() => setPdfViewerPage(t.pageNumber)}
                className={`px-2.5 py-1 text-xs font-mono rounded-lg cursor-pointer border ${
                  pdfViewerPage === t.pageNumber
                    ? 'glass-btn-primary text-white border-transparent'
                    : 'glass-btn-secondary'
                }`}
              >
                {t.code}
              </button>
            ))}
          </div>
          {pdfViewerPage !== null && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-white h-[70vh]">
              <iframe
                key={pdfViewerPage}
                src={`${FORMULIR_KONSELING_PDF_URL}#page=${pdfViewerPage}`}
                title="PDF Formulir Konseling SMP Negeri 53 Kota Bekasi"
                className="w-full h-full"
              />
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Jika pratinjau PDF tidak muncul di browser Anda, gunakan tombol &ldquo;Unduh PDF Lengkap&rdquo; atau fitur &ldquo;Pratinjau &amp; Cetak&rdquo; di setiap kartu formulir.
          </p>
        </div>
      </Modal>

      {/* Modal Isi / Edit Digital */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${formState.jenisFormulir}` : formState.jenisFormulir}
        maxWidth="2xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" form="bk-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Formulir'}
            </button>
          </>
        }
      >
        <form id="bk-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel label="Jenis Formulir" required />
              <select
                value={formState.jenisFormulir}
                onChange={(e) => {
                  const nextJenis = e.target.value;
                  const tpl = getFormulirPdfTemplateByJenis(nextJenis);
                  setFormState({
                    ...formState,
                    jenisFormulir: nextJenis,
                    isConfidential: editing
                      ? formState.isConfidential
                      : tpl
                      ? tpl.defaultConfidential
                      : nextJenis.includes('Konseling Individual') ||
                        nextJenis.includes('Pengaduan') ||
                        nextJenis.includes('Rujukan'),
                  });
                }}
                className={inputClass}
              >
                <optgroup label="Formulir Konseling (F-01 s.d. F-09)">
                  {FORMULIR_PDF_TEMPLATES.map((t) => (
                    <option key={t.code} value={t.jenisFormulir}>
                      {t.jenisFormulir}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Formulir Administrasi Lainnya">
                  {FORMULIR_BK_LIST.map((jf) => (
                    <option key={jf} value={jf}>
                      {jf}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <FieldLabel label="Nomor Formulir" />
              <input
                type="text"
                value={formState.nomorFormulir}
                onChange={(e) => setFormState({ ...formState, nomorFormulir: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <FieldLabel label="Tanggal" required />
              <input
                type="date"
                required
                value={formState.tanggal}
                onChange={(e) => setFormState({ ...formState, tanggal: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Kaitkan ke Siswa" />
              <select
                value={formState.studentId}
                onChange={(e) => {
                  const st = students.find((s) => s.id === e.target.value);
                  setFormState({
                    ...formState,
                    studentId: e.target.value,
                    namaSiswa: st ? st.namaLengkap : '',
                    kelas: st ? st.kelas : '',
                  });
                }}
                className={inputClass}
              >
                <option value="">-- Pilih siswa --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.namaLengkap} ({s.kelas})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <FieldLabel label="Nama Siswa / Inisial" />
                <input
                  type="text"
                  value={formState.namaSiswa}
                  onChange={(e) => setFormState({ ...formState, namaSiswa: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel label="Kelas" />
                <input
                  type="text"
                  value={formState.kelas}
                  onChange={(e) => setFormState({ ...formState, kelas: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-200 dark:border-white/15 space-y-3">
            {dynamicFields.map((label) => (
              <div key={label}>
                <FieldLabel label={label} />
                <textarea
                  rows={2}
                  value={formState.dataIsian[label] || ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      dataIsian: { ...formState.dataIsian, [label]: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
            ))}
            <div>
              <FieldLabel label="Ringkasan / Catatan Akhir" />
              <textarea
                rows={2}
                value={formState.ringkasan}
                onChange={(e) => setFormState({ ...formState, ringkasan: e.target.value })}
                className={inputClass}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.isConfidential}
                onChange={(e) =>
                  setFormState({ ...formState, isConfidential: e.target.checked })
                }
              />
              Simpan sebagai dokumen rahasia
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Formulir"
        message={`Hapus arsip ${deleteTarget?.jenisFormulir} (${deleteTarget?.nomorFormulir})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
