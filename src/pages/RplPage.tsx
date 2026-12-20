import React, { useEffect, useMemo, useState } from 'react';
import {
  Save,
  Printer,
  FileText,
  Copy,
  Pencil,
  Trash2,
  Search,
  BookOpenCheck,
  Library,
  Plus,
  Download,
  Eye,
  BookOpen,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import {
  BIDANG_LAYANAN_LIST,
  JENIS_LAYANAN_LIST,
  type BidangLayanan,
  type CounselingRpl,
  type NavSectionId,
  type SemesterType,
  type TingkatKelas,
} from '../types/models';
import { exportDocumentBlocksToPDF } from '../utils/formatters';
import { RPL_PRESET_TEMPLATES } from '../utils/rplTemplates';
import {
  RPL_SIAP_PAKAI_CARAPAKAI,
  RPL_SIAP_PAKAI_PDF_FILENAME,
  RPL_SIAP_PAKAI_PDF_URL,
  RPL_SIAP_PAKAI_REFERENSI,
  RPL_SIAP_PAKAI_TEMPLATES,
  rplTemplateToFirestorePayload,
  type RplPdfTemplate,
} from '../data/rplSiapPakaiPdf';
import { RplPdfPrintSheet } from '../components/RplPdfPrintSheet';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  SchoolLetterhead,
  SchoolSignatureBlock,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

interface RplPageProps {
  mode: 'generator' | 'cetak' | 'daftar' | 'siap-pakai';
  initialRplId?: string;
  onNavigate: (section: NavSectionId, payload?: { rplId?: string }) => void;
}

const emptyRplForm = (tahun: string, semester: SemesterType) => ({
  kelas: 'VII' as TingkatKelas,
  semester,
  bidangLayanan: 'Pribadi' as BidangLayanan,
  jenisLayanan: 'Bimbingan Klasikal',
  topik: '',
  alokasiWaktu: '1 x 40 Menit',
  tahunPelajaran: tahun,
  rasional: '',
  tujuanLayanan: '',
  dimensiProfilLulusan:
    'Keimanan dan ketakwaan terhadap Tuhan YME, Kemandirian, Penalaran kritis, Kolaborasi, Komunikasi.',
  materiLayanan: '',
  pendekatanMetode:
    'Pendekatan Pembelajaran Mendalam (Deep Learning), diskusi kelompok reflektif, studi kasus, dan curah pendapat.',
  mediaSumber: 'Slide presentasi, lembar kerja peserta didik, papan tulis, dan sumber belajar relevan.',
  langkahKegiatan:
    'A. Pendahuluan (7 Menit)\n- Salam, doa, presensi, ice breaking, penyampaian tujuan layanan.\nB. Kegiatan Inti (26 Menit)\n- Eksplorasi topik, diskusi kolaboratif, penugasan bermakna.\nC. Penutup (7 Menit)\n- Kesimpulan bersama, refleksi, penguatan, doa penutup.',
  pengalamanMemahami: '',
  pengalamanMengaplikasi: '',
  pengalamanMerefleksi: '',
  prinsipPembelajaran:
    'Berkesadaran (sadar akan kebutuhan diri), Bermakna (terhubung dengan kehidupan nyata), dan Menggembirakan (suasana aman dan interaktif).',
  asesmenAwal: '',
  asesmenProses: '',
  asesmenHasil: '',
  refleksiSiswa: '',
  evaluasiLayanan: '',
  tindakLanjut: '',
});

export const RplPage: React.FC<RplPageProps> = ({ mode, initialRplId, onNavigate }) => {
  const { schoolProfile, isGuruBK, profile, role } = useAuth();
  const { rpls, refreshCollection } = useData();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyRplForm(schoolProfile.tahunPelajaran, schoolProfile.semester));
  const [saving, setSaving] = useState(false);

  // Print selector state
  const [printKelas, setPrintKelas] = useState<TingkatKelas>('VII');
  const [printSemester, setPrintSemester] = useState<SemesterType>(schoolProfile.semester);
  const [printRplId, setPrintRplId] = useState(initialRplId || '');

  // Library filters
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [filterSemester, setFilterSemester] = useState('ALL');
  const [filterBidang, setFilterBidang] = useState('ALL');
  const [deleteTarget, setDeleteTarget] = useState<CounselingRpl | null>(null);

  // Ready-to-use PDF templates state
  const [pdfFilterKelas, setPdfFilterKelas] = useState('ALL');
  const [pdfFilterBidang, setPdfFilterBidang] = useState('ALL');
  const [previewPdfTpl, setPreviewPdfTpl] = useState<RplPdfTemplate | null>(null);
  const [pdfViewerPage, setPdfViewerPage] = useState<number | null>(null);
  const [importingPdf, setImportingPdf] = useState(false);

  useEffect(() => {
    if (initialRplId) {
      const found = rpls.find((r) => r.id === initialRplId);
      if (found) {
        setPrintKelas(found.kelas);
        setPrintSemester(found.semester);
        setPrintRplId(found.id);
      }
    }
  }, [initialRplId, rpls]);

  const printableTopics = useMemo(
    () => rpls.filter((r) => r.kelas === printKelas && r.semester === printSemester),
    [rpls, printKelas, printSemester]
  );

  const selectedPrintRpl = useMemo(() => {
    return printableTopics.find((r) => r.id === printRplId) || rpls.find((r) => r.id === printRplId) || printableTopics[0] || null;
  }, [printableTopics, rpls, printRplId]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rpls.filter((r) => {
      if (filterKelas !== 'ALL' && r.kelas !== filterKelas) return false;
      if (filterSemester !== 'ALL' && r.semester !== filterSemester) return false;
      if (filterBidang !== 'ALL' && r.bidangLayanan !== filterBidang) return false;
      if (!q) return true;
      return (
        r.topik.toLowerCase().includes(q) ||
        r.bidangLayanan.toLowerCase().includes(q) ||
        r.jenisLayanan.toLowerCase().includes(q)
      );
    });
  }, [rpls, search, filterKelas, filterSemester, filterBidang]);

  const applyAutoTemplate = () => {
    const topik = form.topik || `Pengembangan Diri Bidang ${form.bidangLayanan}`;
    setForm((prev) => ({
      ...prev,
      topik,
      rasional: `Layanan ${prev.jenisLayanan} bidang ${prev.bidangLayanan} disusun berdasarkan kebutuhan perkembangan peserta didik kelas ${prev.kelas} semester ${prev.semester} SMP Negeri 53 Kota Bekasi untuk membekali pemahaman dan keterampilan hidup pada topik "${topik}".`,
      tujuanLayanan: `1. Peserta didik memahami konsep utama terkait "${topik}".\n2. Peserta didik mampu menganalisis penerapan "${topik}" dalam kehidupan sekolah sehari-hari.\n3. Peserta didik berkomitmen mempraktikkan sikap positif sesuai hasil refleksi layanan.`,
      materiLayanan: `1. Pengantar dan urgensi "${topik}" bagi remaja SMP.\n2. Faktor pendukung dan tantangan yang sering dihadapi.\n3. Langkah-langkah praktis dan strategi menghadapi situasi nyata.\n4. Nilai karakter dan komitmen penerapan positif.`,
      pengalamanMemahami: `Peserta didik mengeksplorasi fenomena nyata terkait "${topik}" melalui pemantik visual, cerita kasus, dan tanya jawab terbuka.`,
      pengalamanMengaplikasi: `Peserta didik bekerja secara kolaboratif mempraktikkan solusi dan menyusun rencana aksi sederhana yang relevan dengan topik "${topik}".`,
      pengalamanMerefleksi: `Peserta didik menilai pemahaman dan sikap pribadi, lalu menuliskan satu komitmen konkret setelah mengikuti layanan.`,
      asesmenAwal: `Pertanyaan pemantik awal untuk mengetahui persepsi dan pengalaman peserta didik mengenai "${topik}".`,
      asesmenProses: `Observasi keaktifan diskusi, kolaborasi, dan respons positif peserta didik selama pelaksanaan layanan.`,
      asesmenHasil: `Lembar kerja peserta didik dan angket evaluasi singkat ketercapaian tujuan layanan (pemahaman, perasaan, dan rencana tindakan).`,
      refleksiSiswa: `Hal baru apa yang saya pelajari dari topik "${topik}"? Langkah nyata apa yang akan saya lakukan mulai minggu ini?`,
      evaluasiLayanan: `Menganalisis keterlaksanaan langkah kegiatan, kesesuaian waktu, media, serta tingkat keterlibatan peserta didik.`,
      tindakLanjut: `Peserta didik yang membutuhkan pendampingan lebih mendalam akan ditindaklanjuti melalui layanan konseling individual atau bimbingan kelompok.`,
    }));
    showToast('Draf RPL Pembelajaran Mendalam otomatis berhasil diisi.', 'info');
  };

  const handleSaveRpl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGuruBK) return;
    setSaving(true);
    const payload = {
      kelas: form.kelas,
      semester: form.semester,
      bidangLayanan: form.bidangLayanan,
      jenisLayanan: truncateString(form.jenisLayanan, 80),
      topik: truncateString(form.topik, 220),
      alokasiWaktu: truncateString(form.alokasiWaktu, 60),
      tahunPelajaran: truncateString(form.tahunPelajaran, 20),
      rasional: truncateString(form.rasional, 2000),
      tujuanLayanan: truncateString(form.tujuanLayanan, 2000),
      dimensiProfilLulusan: truncateString(form.dimensiProfilLulusan, 1000),
      materiLayanan: truncateString(form.materiLayanan, 4000),
      pendekatanMetode: truncateString(form.pendekatanMetode, 1500),
      mediaSumber: truncateString(form.mediaSumber, 1500),
      langkahKegiatan: truncateString(form.langkahKegiatan, 4000),
      pengalamanMemahami: truncateString(form.pengalamanMemahami, 2000),
      pengalamanMengaplikasi: truncateString(form.pengalamanMengaplikasi, 2000),
      pengalamanMerefleksi: truncateString(form.pengalamanMerefleksi, 2000),
      prinsipPembelajaran: truncateString(form.prinsipPembelajaran, 1500),
      asesmenAwal: truncateString(form.asesmenAwal, 1500),
      asesmenProses: truncateString(form.asesmenProses, 1500),
      asesmenHasil: truncateString(form.asesmenHasil, 1500),
      refleksiSiswa: truncateString(form.refleksiSiswa, 1500),
      evaluasiLayanan: truncateString(form.evaluasiLayanan, 1500),
      tindakLanjut: truncateString(form.tindakLanjut, 1500),
    };
    try {
      let savedId = editingId || '';
      if (editingId) {
        await updateRecord('counseling_rpl', editingId, payload);
        await logActivity('Edit RPL BK', 'RPL BK', payload.topik, profile?.nama, role);
        showToast('RPL BK berhasil diperbarui.', 'success');
      } else {
        savedId = await createRecord('counseling_rpl', payload);
        await logActivity('Buat RPL BK', 'RPL BK', payload.topik, profile?.nama, role);
        showToast('RPL BK berhasil disimpan ke perpustakaan.', 'success');
      }
      await refreshCollection('rpls');
      const wasEditing = Boolean(editingId);
      setEditingId(null);
      if (!wasEditing) {
        setForm(emptyRplForm(schoolProfile.tahunPelajaran, schoolProfile.semester));
      }
      setPrintKelas(payload.kelas);
      setPrintSemester(payload.semester);
      setPrintRplId(savedId);
      onNavigate('rpl-cetak', { rplId: savedId });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan RPL.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadIntoEditor = (r: CounselingRpl) => {
    setEditingId(r.id);
    setForm({
      kelas: r.kelas,
      semester: r.semester,
      bidangLayanan: r.bidangLayanan,
      jenisLayanan: r.jenisLayanan,
      topik: r.topik,
      alokasiWaktu: r.alokasiWaktu,
      tahunPelajaran: r.tahunPelajaran || schoolProfile.tahunPelajaran,
      rasional: r.rasional || '',
      tujuanLayanan: r.tujuanLayanan || '',
      dimensiProfilLulusan: r.dimensiProfilLulusan || '',
      materiLayanan: r.materiLayanan || '',
      pendekatanMetode: r.pendekatanMetode || '',
      mediaSumber: r.mediaSumber || '',
      langkahKegiatan: r.langkahKegiatan || '',
      pengalamanMemahami: r.pengalamanMemahami || '',
      pengalamanMengaplikasi: r.pengalamanMengaplikasi || '',
      pengalamanMerefleksi: r.pengalamanMerefleksi || '',
      prinsipPembelajaran: r.prinsipPembelajaran || '',
      asesmenAwal: r.asesmenAwal || '',
      asesmenProses: r.asesmenProses || '',
      asesmenHasil: r.asesmenHasil || '',
      refleksiSiswa: r.refleksiSiswa || '',
      evaluasiLayanan: r.evaluasiLayanan || '',
      tindakLanjut: r.tindakLanjut || '',
    });
    onNavigate('rpl-generator');
  };

  const handleDuplicate = async (r: CounselingRpl) => {
    try {
      const { id: _id, createdBy: _cb, createdAt: _ca, updatedAt: _ua, ...rest } = r;
      await createRecord('counseling_rpl', {
        ...rest,
        topik: truncateString(`${r.topik} (Salinan)`, 220),
      });
      await logActivity('Duplikasi RPL BK', 'RPL BK', `${r.topik} (Salinan)`, profile?.nama, role);
      await refreshCollection('rpls');
      showToast('RPL berhasil diduplikasi.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menduplikasi RPL.', 'error');
    }
  };

  const handleSeedTemplates = async () => {
    try {
      for (const tpl of RPL_PRESET_TEMPLATES) {
        await createRecord('counseling_rpl', {
          ...tpl,
          tahunPelajaran: schoolProfile.tahunPelajaran,
        });
      }
      await logActivity('Muat Template RPL', 'RPL BK', `${RPL_PRESET_TEMPLATES.length} template RPL dimuat`, profile?.nama, role);
      await refreshCollection('rpls');
      showToast('4 contoh RPL BK Pembelajaran Mendalam berhasil dimuat.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat template.', 'error');
    }
  };

  const filteredPdfTemplates = useMemo(
    () =>
      RPL_SIAP_PAKAI_TEMPLATES.filter((t) => {
        if (pdfFilterKelas !== 'ALL' && t.kelas !== pdfFilterKelas) return false;
        if (pdfFilterBidang !== 'ALL' && t.bidangLayanan !== pdfFilterBidang) return false;
        return true;
      }),
    [pdfFilterKelas, pdfFilterBidang]
  );

  const isTemplateImported = (tpl: RplPdfTemplate) => {
    const targetTopik = `${tpl.code} | ${tpl.topik}`.toLowerCase();
    return rpls.some(
      (r) =>
        r.topik.toLowerCase() === targetTopik ||
        r.topik.toLowerCase() === tpl.topik.toLowerCase() ||
        r.topik.toLowerCase().startsWith(tpl.code.toLowerCase())
    );
  };

  const handleImportSinglePdfTemplate = async (tpl: RplPdfTemplate) => {
    if (!isGuruBK) return;
    if (isTemplateImported(tpl)) {
      showToast(`${tpl.code} sudah tersimpan di Perpustakaan RPL.`, 'info');
      return;
    }
    setImportingPdf(true);
    try {
      const payload = rplTemplateToFirestorePayload(tpl, schoolProfile.tahunPelajaran);
      await createRecord('counseling_rpl', payload);
      await logActivity('Impor RPL PDF', 'RPL BK', payload.topik, profile?.nama, role);
      await refreshCollection('rpls');
      showToast(`${tpl.code} "${tpl.topik}" berhasil disimpan ke Perpustakaan RPL.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan RPL.', 'error');
    } finally {
      setImportingPdf(false);
    }
  };

  const handleImportAllPdfTemplates = async () => {
    if (!isGuruBK) return;
    const toImport = RPL_SIAP_PAKAI_TEMPLATES.filter((t) => !isTemplateImported(t));
    if (toImport.length === 0) {
      showToast('Seluruh 8 RPL siap pakai sudah tersimpan di Perpustakaan.', 'info');
      return;
    }
    setImportingPdf(true);
    try {
      for (const tpl of toImport) {
        const payload = rplTemplateToFirestorePayload(tpl, schoolProfile.tahunPelajaran);
        await createRecord('counseling_rpl', payload);
      }
      await logActivity(
        'Impor Paket RPL PDF',
        'RPL BK',
        `${toImport.length} RPL siap pakai (SMP-01 s.d. SMP-08) diimpor ke perpustakaan.`,
        profile?.nama,
        role
      );
      await refreshCollection('rpls');
      showToast(`${toImport.length} RPL siap pakai berhasil disimpan ke Perpustakaan.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengimpor paket RPL.', 'error');
    } finally {
      setImportingPdf(false);
    }
  };

  const handleOpenPdfTemplateInGenerator = (tpl: RplPdfTemplate) => {
    const payload = rplTemplateToFirestorePayload(tpl, schoolProfile.tahunPelajaran);
    setEditingId(null);
    setForm(payload);
    onNavigate('rpl-generator');
  };

  const handleDownloadPdf = (r: CounselingRpl) => {
    exportDocumentBlocksToPDF({
      school: schoolProfile,
      title: 'Rencana Pelaksanaan Layanan (RPL) BK',
      subtitle: `Pendekatan Pembelajaran Mendalam · Kelas ${r.kelas} / Semester ${r.semester}`,
      metaRows: [
        { label: 'Satuan Pendidikan', value: schoolProfile.namaSekolah },
        { label: 'Tahun Pelajaran', value: r.tahunPelajaran || schoolProfile.tahunPelajaran },
        { label: 'Kelas / Semester', value: `${r.kelas} / ${r.semester}` },
        { label: 'Bidang Layanan', value: r.bidangLayanan },
        { label: 'Jenis Layanan', value: r.jenisLayanan },
        { label: 'Topik Layanan', value: r.topik },
        { label: 'Alokasi Waktu', value: r.alokasiWaktu },
      ],
      sections: [
        { heading: 'A. Rasional', content: r.rasional || '-' },
        { heading: 'B. Capaian / Tujuan Layanan', content: r.tujuanLayanan || '-' },
        { heading: 'C. Dimensi Profil Lulusan', content: r.dimensiProfilLulusan || '-' },
        { heading: 'D. Materi Layanan', content: r.materiLayanan || '-' },
        { heading: 'E. Pendekatan, Metode, Media & Sumber Belajar', content: `Pendekatan & Metode:\n${r.pendekatanMetode || '-'}\n\nMedia & Sumber:\n${r.mediaSumber || '-'}` },
        { heading: 'F. Prinsip Pembelajaran Mendalam', content: r.prinsipPembelajaran || '-' },
        { heading: 'G. Pengalaman Belajar', content: `1. Memahami:\n${r.pengalamanMemahami || '-'}\n\n2. Mengaplikasi:\n${r.pengalamanMengaplikasi || '-'}\n\n3. Merefleksi:\n${r.pengalamanMerefleksi || '-'}` },
        { heading: 'H. Langkah-Langkah Kegiatan', content: r.langkahKegiatan || '-' },
        { heading: 'I. Asesmen, Refleksi & Evaluasi', content: `Asesmen Awal:\n${r.asesmenAwal || '-'}\n\nAsesmen Proses:\n${r.asesmenProses || '-'}\n\nAsesmen Hasil:\n${r.asesmenHasil || '-'}\n\nRefleksi Peserta Didik:\n${r.refleksiSiswa || '-'}\n\nEvaluasi Layanan:\n${r.evaluasiLayanan || '-'}\n\nTindak Lanjut:\n${r.tindakLanjut || '-'}` },
      ],
      fileName: `RPL_${r.kelas}_${r.semester}_${r.topik.slice(0, 30).replace(/\s+/g, '_')}.pdf`,
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_rpl', deleteTarget.id);
      await logActivity('Hapus RPL BK', 'RPL BK', deleteTarget.topik, profile?.nama, role);
      await refreshCollection('rpls');
      showToast('RPL BK dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus RPL.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title={
          mode === 'siap-pakai'
            ? 'RPL BK Siap Pakai (PDF)'
            : mode === 'generator'
            ? editingId ? 'Edit RPL BK' : 'Generator RPL BK'
            : mode === 'cetak'
            ? 'Cetak RPL BK Otomatis'
            : 'Daftar Semua RPL BK'
        }
        description="Penyusunan, paket siap pakai (SMP-01 s.d. SMP-08), dan cetak otomatis Rencana Pelaksanaan Layanan (RPL) BK berpendekatan Pembelajaran Mendalam."
        actions={
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl no-print">
            <button onClick={() => onNavigate('rpl-siap-pakai')} className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${mode === 'siap-pakai' ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>RPL Siap Pakai (8)</button>
            <button onClick={() => onNavigate('rpl-generator')} className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${mode === 'generator' ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Generator</button>
            <button onClick={() => onNavigate('rpl-cetak')} className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${mode === 'cetak' ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Cetak Otomatis</button>
            <button onClick={() => onNavigate('rpl-daftar')} className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${mode === 'daftar' ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Perpustakaan ({rpls.length})</button>
          </div>
        }
      />

      {/* MODE: RPL SIAP PAKAI (PDF SMP-01 s.d. SMP-08) */}
      {mode === 'siap-pakai' && (
        <div className="space-y-5">
          {previewPdfTpl && (
            <div className="mb-6">
              <div className="glass-card rounded-2xl p-4 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
                <div>
                  <p className="text-xs font-semibold text-navy-900 dark:text-sky-300">
                    Pratinjau Cetak A4 (2 Halaman + Lampiran 1–3) · {previewPdfTpl.code} (Hal. {previewPdfTpl.pageStart}–{previewPdfTpl.pageEnd})
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {previewPdfTpl.topik} · Kelas {previewPdfTpl.kelas} / Semester {previewPdfTpl.semester}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setPdfViewerPage(previewPdfTpl.pageStart)}
                    className={btnSecondaryClass}
                  >
                    <Eye className="w-4 h-4" />
                    PDF Asli
                  </button>
                  {isGuruBK && (
                    <button
                      onClick={() => handleImportSinglePdfTemplate(previewPdfTpl)}
                      disabled={importingPdf || isTemplateImported(previewPdfTpl)}
                      className={btnSecondaryClass}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isTemplateImported(previewPdfTpl) ? 'Sudah Tersimpan' : 'Simpan ke Perpustakaan'}
                    </button>
                  )}
                  <button onClick={() => window.print()} className={btnPrimaryClass}>
                    <Printer className="w-4 h-4" />
                    Cetak A4
                  </button>
                  <button onClick={() => setPreviewPdfTpl(null)} className={btnSecondaryClass}>
                    <X className="w-4 h-4" />
                    Tutup
                  </button>
                </div>
              </div>
              <RplPdfPrintSheet template={previewPdfTpl} school={schoolProfile} />
            </div>
          )}

          <div className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Paket 8 RPL BK Siap Pakai — Lengkap dengan Lembar Kerja & Evaluasi (17 Hal.)
                </h2>
              </div>
              <ol className="list-decimal pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {RPL_SIAP_PAKAI_CARAPAKAI.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                {RPL_SIAP_PAKAI_REFERENSI}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button onClick={() => setPdfViewerPage(1)} className={btnSecondaryClass}>
                <Eye className="w-4 h-4" />
                Lihat PDF Asli
              </button>
              <a
                href={RPL_SIAP_PAKAI_PDF_URL}
                download={RPL_SIAP_PAKAI_PDF_FILENAME}
                className={btnSecondaryClass}
              >
                <Download className="w-4 h-4" />
                Unduh PDF (17 Hal.)
              </a>
              {isGuruBK && (
                <button
                  onClick={handleImportAllPdfTemplates}
                  disabled={importingPdf}
                  className={btnPrimaryClass}
                >
                  <Save className="w-4 h-4" />
                  {importingPdf ? 'Menyimpan...' : 'Impor Semua ke Perpustakaan'}
                </button>
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center gap-3 no-print">
            <select
              value={pdfFilterKelas}
              onChange={(e) => setPdfFilterKelas(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Semua Kelas</option>
              <option value="VII">Kelas VII</option>
              <option value="VIII">Kelas VIII</option>
              <option value="IX">Kelas IX</option>
            </select>
            <select
              value={pdfFilterBidang}
              onChange={(e) => setPdfFilterBidang(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Semua Bidang</option>
              {BIDANG_LAYANAN_LIST.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-auto tabular-nums">
              Menampilkan {filteredPdfTemplates.length} dari {RPL_SIAP_PAKAI_TEMPLATES.length} RPL
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 no-print">
            {filteredPdfTemplates.map((tpl) => {
              const saved = isTemplateImported(tpl);
              return (
                <div
                  key={tpl.code}
                  className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-bold text-navy-900 dark:text-sky-300">
                        {tpl.code}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        Hal. {tpl.pageStart}–{tpl.pageEnd}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {tpl.topik}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                      Kelas {tpl.kelas} · Semester {tpl.semester} · {tpl.bidangLayanan}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {tpl.waktu} · {tpl.bentuk}
                    </p>
                    {saved && (
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 mt-2">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tersimpan di Perpustakaan
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200/60 dark:border-white/10">
                    <button
                      onClick={() => {
                        setPreviewPdfTpl(tpl);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white glass-btn-primary rounded-lg cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Pratinjau A4
                    </button>
                    {isGuruBK && !saved && (
                      <button
                        onClick={() => handleImportSinglePdfTemplate(tpl)}
                        disabled={importingPdf}
                        className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                        title="Simpan ke Perpustakaan RPL"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                    )}
                    {isGuruBK && (
                      <button
                        onClick={() => handleOpenPdfTemplateInGenerator(tpl)}
                        className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-lg cursor-pointer"
                        title="Ubah di Generator RPL"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setPdfViewerPage(tpl.pageStart)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                      title={`Buka halaman ${tpl.pageStart} di PDF asli`}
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

      {/* MODE: GENERATOR */}
      {mode === 'generator' && (
        <form onSubmit={handleSaveRpl} className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-white/15">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">1. Identitas Layanan & Pengaturan RPL</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Isi identitas lalu gunakan tombol susun otomatis untuk mengisi kerangka Pembelajaran Mendalam.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyRplForm(schoolProfile.tahunPelajaran, schoolProfile.semester));
                }}
                className={btnSecondaryClass}
              >
                Kosongkan Form
              </button>
              <button type="button" onClick={applyAutoTemplate} className={btnSecondaryClass}>
                <BookOpenCheck className="w-4 h-4" />
                Susun Draf Otomatis
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <FieldLabel label="Kelas" required />
              <select value={form.kelas} onChange={(e) => setForm({ ...form, kelas: e.target.value as TingkatKelas })} className={inputClass}>
                <option value="VII">Kelas VII</option>
                <option value="VIII">Kelas VIII</option>
                <option value="IX">Kelas IX</option>
              </select>
            </div>
            <div>
              <FieldLabel label="Semester" required />
              <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value as SemesterType })} className={inputClass}>
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
            <div>
              <FieldLabel label="Bidang Layanan" required />
              <select value={form.bidangLayanan} onChange={(e) => setForm({ ...form, bidangLayanan: e.target.value as BidangLayanan })} className={inputClass}>
                {BIDANG_LAYANAN_LIST.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel label="Jenis Layanan" required />
              <select value={form.jenisLayanan} onChange={(e) => setForm({ ...form, jenisLayanan: e.target.value })} className={inputClass}>
                {JENIS_LAYANAN_LIST.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel label="Alokasi Waktu" required />
              <input type="text" required value={form.alokasiWaktu} onChange={(e) => setForm({ ...form, alokasiWaktu: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Tahun Pelajaran" />
              <input type="text" value={form.tahunPelajaran} onChange={(e) => setForm({ ...form, tahunPelajaran: e.target.value })} className={`${inputClass} font-mono`} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <FieldLabel label="Topik Layanan" required />
              <input type="text" required value={form.topik} onChange={(e) => setForm({ ...form, topik: e.target.value })} placeholder="Contoh: Stop Perundungan: Membangun Empati di Sekolah" className={inputClass} />
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-white/15 grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <FieldLabel label="2. Rasional" />
              <textarea rows={2} value={form.rasional} onChange={(e) => setForm({ ...form, rasional: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="3. Capaian / Tujuan Layanan" />
              <textarea rows={3} value={form.tujuanLayanan} onChange={(e) => setForm({ ...form, tujuanLayanan: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="4. Dimensi Profil Lulusan" />
              <textarea rows={3} value={form.dimensiProfilLulusan} onChange={(e) => setForm({ ...form, dimensiProfilLulusan: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel label="5. Materi Layanan" />
              <textarea rows={4} value={form.materiLayanan} onChange={(e) => setForm({ ...form, materiLayanan: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="6. Pendekatan & Metode" />
              <textarea rows={2} value={form.pendekatanMetode} onChange={(e) => setForm({ ...form, pendekatanMetode: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="7. Media & Sumber Belajar" />
              <textarea rows={2} value={form.mediaSumber} onChange={(e) => setForm({ ...form, mediaSumber: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel label="8. Langkah-Langkah Kegiatan" />
              <textarea rows={5} value={form.langkahKegiatan} onChange={(e) => setForm({ ...form, langkahKegiatan: e.target.value })} className={inputClass} />
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-white/15 grid sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel label="9. Pengalaman Belajar: Memahami" />
              <textarea rows={3} value={form.pengalamanMemahami} onChange={(e) => setForm({ ...form, pengalamanMemahami: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="10. Pengalaman Belajar: Mengaplikasi" />
              <textarea rows={3} value={form.pengalamanMengaplikasi} onChange={(e) => setForm({ ...form, pengalamanMengaplikasi: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="11. Pengalaman Belajar: Merefleksi" />
              <textarea rows={3} value={form.pengalamanMerefleksi} onChange={(e) => setForm({ ...form, pengalamanMerefleksi: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-3">
              <FieldLabel label="Prinsip Pembelajaran (Berkesadaran, Bermakna, Menggembirakan)" />
              <textarea rows={2} value={form.prinsipPembelajaran} onChange={(e) => setForm({ ...form, prinsipPembelajaran: e.target.value })} className={inputClass} />
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-white/15 grid sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel label="Asesmen Awal" />
              <textarea rows={2} value={form.asesmenAwal} onChange={(e) => setForm({ ...form, asesmenAwal: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Asesmen Proses" />
              <textarea rows={2} value={form.asesmenProses} onChange={(e) => setForm({ ...form, asesmenProses: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Asesmen Hasil" />
              <textarea rows={2} value={form.asesmenHasil} onChange={(e) => setForm({ ...form, asesmenHasil: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Refleksi Peserta Didik" />
              <textarea rows={2} value={form.refleksiSiswa} onChange={(e) => setForm({ ...form, refleksiSiswa: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Evaluasi Layanan" />
              <textarea rows={2} value={form.evaluasiLayanan} onChange={(e) => setForm({ ...form, evaluasiLayanan: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Tindak Lanjut" />
              <textarea rows={2} value={form.tindakLanjut} onChange={(e) => setForm({ ...form, tindakLanjut: e.target.value })} className={inputClass} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-200 dark:border-white/15">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyRplForm(schoolProfile.tahunPelajaran, schoolProfile.semester));
                }}
                className={btnSecondaryClass}
              >
                Batal Edit
              </button>
            )}
            <button type="submit" disabled={saving || !isGuruBK} className={btnPrimaryClass}>
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Perbarui RPL BK' : 'Simpan RPL BK'}
            </button>
          </div>
        </form>
      )}

      {/* MODE: CETAK OTOMATIS */}
      {mode === 'cetak' && (
        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-4 grid sm:grid-cols-4 gap-3 items-end no-print">
            <div>
              <FieldLabel label="1. Pilih Kelas" />
              <select value={printKelas} onChange={(e) => { setPrintKelas(e.target.value as TingkatKelas); setPrintRplId(''); }} className={inputClass}>
                <option value="VII">Kelas VII</option>
                <option value="VIII">Kelas VIII</option>
                <option value="IX">Kelas IX</option>
              </select>
            </div>
            <div>
              <FieldLabel label="2. Pilih Semester" />
              <select value={printSemester} onChange={(e) => { setPrintSemester(e.target.value as SemesterType); setPrintRplId(''); }} className={inputClass}>
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
            <div>
              <FieldLabel label="3. Pilih Topik RPL" />
              <select value={selectedPrintRpl?.id || ''} onChange={(e) => setPrintRplId(e.target.value)} className={inputClass}>
                {printableTopics.length === 0 ? (
                  <option value="">Tidak ada RPL di filter ini</option>
                ) : (
                  printableTopics.map((r) => (
                    <option key={r.id} value={r.id}>{r.topik}</option>
                  ))
                )}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()} disabled={!selectedPrintRpl} className={`${btnSecondaryClass} flex-1`}>
                <Printer className="w-4 h-4" />
                Cetak
              </button>
              <button onClick={() => selectedPrintRpl && handleDownloadPdf(selectedPrintRpl)} disabled={!selectedPrintRpl} className={`${btnPrimaryClass} flex-1`}>
                <FileText className="w-4 h-4" />
                PDF A4
              </button>
            </div>
          </div>

          {!selectedPrintRpl ? (
            <div className="glass-card rounded-2xl">
              <EmptyState
                icon={<Printer className="w-5 h-5" />}
                title="Belum ada RPL pada kelas & semester ini"
                description="Buat RPL baru melalui Generator atau muat contoh RPL pada menu Perpustakaan."
              />
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-md p-8 sm:p-12 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
              <SchoolLetterhead school={schoolProfile} />
              <div className="text-center mb-6">
                <h2 className="text-base font-bold uppercase tracking-wide text-slate-900">
                  Rencana Pelaksanaan Layanan (RPL) Bimbingan dan Konseling
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Pendekatan Pembelajaran Mendalam · Tahun Pelajaran {selectedPrintRpl.tahunPelajaran || schoolProfile.tahunPelajaran}
                </p>
              </div>

              <table className="w-full text-xs border border-slate-300 mb-5">
                <tbody>
                  {[
                    ['Satuan Pendidikan', schoolProfile.namaSekolah],
                    ['Kelas / Semester', `${selectedPrintRpl.kelas} / ${selectedPrintRpl.semester}`],
                    ['Bidang / Jenis Layanan', `${selectedPrintRpl.bidangLayanan} · ${selectedPrintRpl.jenisLayanan}`],
                    ['Topik Layanan', selectedPrintRpl.topik],
                    ['Alokasi Waktu', selectedPrintRpl.alokasiWaktu],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-b border-neutral-200 last:border-b-0">
                      <td className="px-3 py-1.5 font-semibold bg-slate-50 w-48 border-r border-neutral-200">{k}</td>
                      <td className="px-3 py-1.5 text-slate-900">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-4 text-xs text-slate-800 leading-relaxed">
                {[
                  ['A. Rasional', selectedPrintRpl.rasional],
                  ['B. Capaian / Tujuan Layanan', selectedPrintRpl.tujuanLayanan],
                  ['C. Dimensi Profil Lulusan', selectedPrintRpl.dimensiProfilLulusan],
                  ['D. Materi Layanan', selectedPrintRpl.materiLayanan],
                  ['E. Pendekatan & Metode', selectedPrintRpl.pendekatanMetode],
                  ['F. Media & Sumber Belajar', selectedPrintRpl.mediaSumber],
                  ['G. Prinsip Pembelajaran Mendalam', selectedPrintRpl.prinsipPembelajaran],
                  [
                    'H. Pengalaman Belajar',
                    `• Memahami:\n${selectedPrintRpl.pengalamanMemahami || '-'}\n\n• Mengaplikasi:\n${selectedPrintRpl.pengalamanMengaplikasi || '-'}\n\n• Merefleksi:\n${selectedPrintRpl.pengalamanMerefleksi || '-'}`,
                  ],
                  ['I. Langkah-Langkah Kegiatan', selectedPrintRpl.langkahKegiatan],
                  [
                    'J. Asesmen, Refleksi & Evaluasi',
                    `• Asesmen Awal: ${selectedPrintRpl.asesmenAwal || '-'}\n• Asesmen Proses: ${selectedPrintRpl.asesmenProses || '-'}\n• Asesmen Hasil: ${selectedPrintRpl.asesmenHasil || '-'}\n• Refleksi Peserta Didik: ${selectedPrintRpl.refleksiSiswa || '-'}\n• Evaluasi Layanan: ${selectedPrintRpl.evaluasiLayanan || '-'}\n• Tindak Lanjut: ${selectedPrintRpl.tindakLanjut || '-'}`,
                  ],
                ].map(([h, c]) => (
                  <div key={h} className="print-break-avoid">
                    <h3 className="font-bold text-navy-900 bg-slate-100 px-2.5 py-1 rounded-xs mb-1.5">{h}</h3>
                    <p className="whitespace-pre-line px-1">{c || '-'}</p>
                  </div>
                ))}
              </div>

              <SchoolSignatureBlock school={schoolProfile} />
            </div>
          )}
        </div>
      )}

      {/* MODE: DAFTAR SEMUA RPL */}
      {mode === 'daftar' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-neutral-200 dark:border-white/15 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul atau topik RPL..." className="w-full pl-9 pr-3 py-2 text-sm glass-input rounded-xl focus:outline-none" />
            </div>
            <select value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
              <option value="ALL">Semua Kelas</option>
              <option value="VII">Kelas VII</option>
              <option value="VIII">Kelas VIII</option>
              <option value="IX">Kelas IX</option>
            </select>
            <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
              <option value="ALL">Semua Semester</option>
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
            <select value={filterBidang} onChange={(e) => setFilterBidang(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
              <option value="ALL">Semua Bidang</option>
              {BIDANG_LAYANAN_LIST.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {filteredList.length === 0 ? (
            <EmptyState
              icon={<Library className="w-5 h-5" />}
              title="Perpustakaan RPL masih kosong"
              description="Buat RPL baru atau muat 4 contoh RPL BK Pembelajaran Mendalam siap pakai."
              action={
                isGuruBK && (
                  <>
                    <button onClick={handleSeedTemplates} className={btnSecondaryClass}>Muat 4 Contoh RPL</button>
                    <button onClick={() => onNavigate('rpl-generator')} className={btnPrimaryClass}><Plus className="w-4 h-4" />Buat RPL Baru</button>
                  </>
                )
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {filteredList.map((r) => (
                <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/55 dark:hover:bg-white/10 transition-colors">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{r.topik}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span>Kelas {r.kelas}</span>
                      <span aria-hidden="true">·</span>
                      <span>Semester {r.semester}</span>
                      <span aria-hidden="true">·</span>
                      <span>Bidang {r.bidangLayanan}</span>
                      <span aria-hidden="true">·</span>
                      <span>{r.jenisLayanan}</span>
                      <span aria-hidden="true">·</span>
                      <span>{r.alokasiWaktu}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => onNavigate('rpl-cetak', { rplId: r.id })} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer" title="Pratinjau & Cetak"><Printer className="w-4 h-4" /></button>
                    <button onClick={() => handleDownloadPdf(r)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer" title="Unduh PDF"><FileText className="w-4 h-4" /></button>
                    {isGuruBK && (
                      <>
                        <button onClick={() => handleLoadIntoEditor(r)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer" title="Edit"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDuplicate(r)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer" title="Duplikasi"><Copy className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteTarget(r)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Penampil File PDF Asli */}
      <Modal
        open={pdfViewerPage !== null}
        onClose={() => setPdfViewerPage(null)}
        title={`Dokumen PDF RPL BK Siap Pakai${pdfViewerPage ? ` — Halaman ${pdfViewerPage}` : ''}`}
        maxWidth="4xl"
        footer={
          <>
            <a
              href={RPL_SIAP_PAKAI_PDF_URL}
              download={RPL_SIAP_PAKAI_PDF_FILENAME}
              className={btnPrimaryClass}
            >
              <Download className="w-4 h-4" />
              Unduh PDF Lengkap (17 Hal.)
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
            {RPL_SIAP_PAKAI_TEMPLATES.map((t) => (
              <button
                key={t.code}
                onClick={() => setPdfViewerPage(t.pageStart)}
                className={`px-2.5 py-1 text-xs font-mono rounded-lg cursor-pointer border ${
                  pdfViewerPage !== null && pdfViewerPage >= t.pageStart && pdfViewerPage <= t.pageEnd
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
                src={`${RPL_SIAP_PAKAI_PDF_URL}#page=${pdfViewerPage}`}
                title="PDF RPL BK SMP/MTs Siap Pakai"
                className="w-full h-full"
              />
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Jika pratinjau PDF tidak muncul di browser Anda, gunakan tombol &ldquo;Unduh PDF Lengkap&rdquo; atau fitur &ldquo;Pratinjau A4&rdquo; di setiap kartu RPL.
          </p>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus RPL BK"
        message={`Hapus RPL "${deleteTarget?.topik}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
