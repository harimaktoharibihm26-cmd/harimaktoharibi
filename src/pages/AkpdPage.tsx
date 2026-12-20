import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Plus, Trash2, ClipboardList, CheckCircle2, FileText, Send, Link2, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString } from '../lib/firebase';
import {
  BIDANG_LAYANAN_LIST,
  type AkpdResponse,
  type BidangLayanan,
  type SemesterType,
} from '../types/models';
import { DEFAULT_AKPD_QUESTIONS } from '../utils/rplTemplates';
import { exportTableToPDF, formatTimestampIndo, inferTingkatFromKelas, todayISO } from '../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

interface AkpdPageProps {
  mode: 'digital' | 'rekap';
  publicMode?: boolean;
}

export const AkpdPage: React.FC<AkpdPageProps> = ({ mode, publicMode = false }) => {
  const { schoolProfile, isGuruBK, isStaff, profile, role } = useAuth();
  const { akpdQuestions, akpdResponses, akpdAnalyses, refreshCollection } = useData();
  const { isDark } = useTheme();
  const { showToast } = useToast();

  const [subTab, setSubTab] = useState<'isi' | 'bank'>('isi');
  const [qModal, setQModal] = useState(false);
  const [qForm, setQForm] = useState({
    kode: '',
    bidangLayanan: 'Pribadi' as BidangLayanan,
    pertanyaan: '',
  });
  const [submittedPublic, setSubmittedPublic] = useState(false);
  const [savingAnalysis, setSavingAnalysis] = useState(false);
  const [deleteRespTarget, setDeleteRespTarget] = useState<AkpdResponse | null>(null);

  // Student submission form
  const [responder, setResponder] = useState({
    namaSiswa: '',
    nis: '',
    kelas: 'VII-A',
    semester: schoolProfile.semester as SemesterType,
    tanggalPengisian: todayISO(),
  });
  const [answers, setAnswers] = useState<Record<string, 'Ya' | 'Tidak'>>({});
  const [submitting, setSubmitting] = useState(false);

  // Recap filters
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [filterSemester, setFilterSemester] = useState('ALL');

  const activeQuestions = useMemo(
    () =>
      akpdQuestions
        .filter((q) => q.isActive)
        .sort((a, b) => (a.urutan || 0) - (b.urutan || 0) || (a.kode || '').localeCompare(b.kode || '')),
    [akpdQuestions]
  );

  const handleSeedQuestions = async () => {
    try {
      for (let i = 0; i < DEFAULT_AKPD_QUESTIONS.length; i++) {
        await createRecord('akpd_questions', {
          ...DEFAULT_AKPD_QUESTIONS[i],
          opsiJawaban: 'Ya,Tidak',
          isActive: true,
          urutan: i + 1,
        });
      }
      await logActivity(
        'Muat Butir AKPD',
        'AKPD',
        `${DEFAULT_AKPD_QUESTIONS.length} butir pertanyaan AKPD standar dimuat`,
        profile?.nama,
        role
      );
      await refreshCollection('akpdQuestions');
      showToast('16 butir pertanyaan AKPD standar berhasil dimuat.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat pertanyaan.', 'error');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const kode = truncateString(qForm.kode || `AK-${akpdQuestions.length + 1}`, 20);
      await createRecord('akpd_questions', {
        kode,
        bidangLayanan: qForm.bidangLayanan,
        pertanyaan: truncateString(qForm.pertanyaan, 500),
        opsiJawaban: 'Ya,Tidak',
        isActive: true,
        urutan: akpdQuestions.length + 1,
      });
      await logActivity('Tambah Butir AKPD', 'AKPD', `${kode} (${qForm.bidangLayanan})`, profile?.nama, role);
      await refreshCollection('akpdQuestions');
      setQModal(false);
      setQForm({ kode: '', bidangLayanan: 'Pribadi', pertanyaan: '' });
      showToast('Butir AKPD ditambahkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah pertanyaan.', 'error');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      const target = akpdQuestions.find((q) => q.id === id);
      await deleteRecord('akpd_questions', id);
      await logActivity(
        'Hapus Butir AKPD',
        'AKPD',
        target ? `${target.kode} - ${target.pertanyaan}` : id,
        profile?.nama,
        role
      );
      await refreshCollection('akpdQuestions');
      showToast('Butir AKPD dihapus.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus.', 'error');
    }
  };

  const handleSubmitResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeQuestions.length === 0) {
      showToast('Belum ada butir pertanyaan AKPD aktif.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const scores = { Pribadi: 0, Sosial: 0, Belajar: 0, Karier: 0 };
      let totalYa = 0;
      const jawabanMap: Record<string, string> = {};
      activeQuestions.forEach((q) => {
        const val = answers[q.id] || 'Tidak';
        jawabanMap[q.kode || q.id] = val;
        if (val === 'Ya') {
          scores[q.bidangLayanan] += 1;
          totalYa += 1;
        }
      });
      await createRecord(
        'akpd_responses',
        {
          namaSiswa: truncateString(responder.namaSiswa, 140),
          nis: truncateString(responder.nis, 30),
          kelas: truncateString(responder.kelas, 30),
          tingkat: inferTingkatFromKelas(responder.kelas),
          semester: responder.semester,
          tahunPelajaran: schoolProfile.tahunPelajaran,
          tanggalPengisian: responder.tanggalPengisian,
          skorPribadi: scores.Pribadi,
          skorSosial: scores.Sosial,
          skorBelajar: scores.Belajar,
          skorKarier: scores.Karier,
          totalYa,
          totalButir: activeQuestions.length,
          jawabanMap,
        },
        { withTimestamps: 'createdOnly' }
      );
      if (isStaff) {
        await logActivity('Isi AKPD', 'AKPD Digital', `${responder.namaSiswa} (${responder.kelas})`, profile?.nama, role);
        await refreshCollection('akpdResponses');
      } else {
        setSubmittedPublic(true);
      }
      setResponder({ ...responder, namaSiswa: '', nis: '' });
      setAnswers({});
      showToast('Jawaban AKPD berhasil disimpan dan masuk ke rekap otomatis.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan jawaban AKPD.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?menu=akpd`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Tautan pengisian AKPD disalin ke clipboard.', 'info');
    } catch {
      showToast(url, 'info');
    }
  };

  // Filtered responses for analysis
  const kelasList = useMemo(
    () => Array.from(new Set(akpdResponses.map((r) => r.kelas))).sort(),
    [akpdResponses]
  );

  const filteredResp = useMemo(
    () =>
      akpdResponses.filter((r) => {
        if (filterKelas !== 'ALL' && r.kelas !== filterKelas) return false;
        if (filterSemester !== 'ALL' && r.semester !== filterSemester) return false;
        return true;
      }),
    [akpdResponses, filterKelas, filterSemester]
  );

  const analysis = useMemo(() => {
    const qCounts = { Pribadi: 0, Sosial: 0, Belajar: 0, Karier: 0 };
    activeQuestions.forEach((q) => {
      qCounts[q.bidangLayanan] += 1;
    });
    const totals = { Pribadi: 0, Sosial: 0, Belajar: 0, Karier: 0 };
    filteredResp.forEach((r) => {
      totals.Pribadi += Number(r.skorPribadi || 0);
      totals.Sosial += Number(r.skorSosial || 0);
      totals.Belajar += Number(r.skorBelajar || 0);
      totals.Karier += Number(r.skorKarier || 0);
    });
    const n = filteredResp.length || 1;
    const rows = BIDANG_LAYANAN_LIST.map((b) => {
      const denom = Math.max(1, qCounts[b]) * n;
      const pct = filteredResp.length === 0 ? 0 : Math.round((totals[b] / denom) * 1000) / 10;
      return {
        bidang: b,
        totalYa: totals[b],
        persen: pct,
        rataRata: filteredResp.length === 0 ? 0 : Math.round((totals[b] / n) * 100) / 100,
      };
    }).sort((a, b) => b.persen - a.persen);
    return rows;
  }, [filteredResp, activeQuestions]);

  const handleExportPdf = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: 'Analisis Rekapitulasi & Prioritas AKPD',
      subtitle: `Responden: ${filteredResp.length} siswa · Filter Kelas: ${filterKelas === 'ALL' ? 'Semua' : filterKelas}`,
      headers: ['Prioritas', 'Bidang Layanan', 'Total Jawaban Ya', 'Rata-rata Skor', 'Persentase Kebutuhan (%)'],
      rows: analysis.map((a, idx) => [idx + 1, a.bidang, a.totalYa, a.rataRata, `${a.persen}%`]),
      fileName: 'Analisis_AKPD_SMPN53.pdf',
    });
  };

  const handleSaveAnalysis = async () => {
    if (!isGuruBK || filteredResp.length === 0) return;
    setSavingAnalysis(true);
    try {
      const byBidang = (b: BidangLayanan) => analysis.find((x) => x.bidang === b)?.persen || 0;
      const top = analysis[0];
      await createRecord(
        'akpd_analysis',
        {
          tahunPelajaran: schoolProfile.tahunPelajaran,
          semester: (filterSemester === 'ALL' ? schoolProfile.semester : filterSemester) as SemesterType,
          filterKelas: filterKelas === 'ALL' ? 'Semua Kelas' : filterKelas,
          jumlahResponden: filteredResp.length,
          persenPribadi: byBidang('Pribadi'),
          persenSosial: byBidang('Sosial'),
          persenBelajar: byBidang('Belajar'),
          persenKarier: byBidang('Karier'),
          prioritasUtama: top?.bidang || 'Pribadi',
          rekomendasi: truncateString(
            `Prioritas utama layanan semester ini adalah bidang ${top?.bidang || '-'} (${top?.persen || 0}%). Disarankan memfokuskan bimbingan klasikal dan kelompok pada kebutuhan teratas.`,
            2000
          ),
        },
        { withTimestamps: 'createdOnly' }
      );
      await logActivity(
        'Simpan Analisis AKPD',
        'AKPD',
        `${filterKelas === 'ALL' ? 'Semua Kelas' : filterKelas} · Prioritas ${top?.bidang || '-'}`,
        profile?.nama,
        role
      );
      await refreshCollection('akpdAnalyses');
      showToast('Hasil analisis AKPD berhasil disimpan ke database.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan analisis AKPD.', 'error');
    } finally {
      setSavingAnalysis(false);
    }
  };

  const handleDeleteResponse = async () => {
    if (!deleteRespTarget) return;
    try {
      await deleteRecord('akpd_responses', deleteRespTarget.id);
      await logActivity(
        'Hapus Responden AKPD',
        'AKPD',
        `${deleteRespTarget.namaSiswa} (${deleteRespTarget.kelas})`,
        profile?.nama,
        role
      );
      await refreshCollection('akpdResponses');
      showToast('Data responden AKPD dihapus.', 'success');
      setDeleteRespTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus responden.', 'error');
    }
  };

  if (mode === 'rekap') {
    return (
      <div>
        <PageHeader
          title="Rekap Angket & Prioritas AKPD"
          description="Analisis otomatis kebutuhan peserta didik berdasarkan hasil Angket Kebutuhan Peserta Didik."
          actions={
            <>
              {isGuruBK && (
                <button
                  onClick={handleSaveAnalysis}
                  className={btnSecondaryClass}
                  disabled={filteredResp.length === 0 || savingAnalysis}
                >
                  <Save className="w-4 h-4" />
                  {savingAnalysis ? 'Menyimpan...' : 'Simpan Analisis'}
                </button>
              )}
              <button onClick={handleExportPdf} className={btnPrimaryClass} disabled={filteredResp.length === 0}>
                <FileText className="w-4 h-4" />
                Unduh PDF Analisis
              </button>
            </>
          }
        />

        <div className="glass-card rounded-2xl p-4 mb-5 flex flex-wrap gap-3">
          <select value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/70 dark:text-slate-100">
            <option value="ALL">Semua Kelas</option>
            {kelasList.map((k) => <option key={k} value={k}>Kelas {k}</option>)}
          </select>
          <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/70 dark:text-slate-100">
            <option value="ALL">Semua Semester</option>
            <option value="Ganjil">Ganjil</option>
            <option value="Genap">Genap</option>
          </select>
          <div className="flex items-center text-xs text-slate-600 dark:text-slate-300 ml-auto tabular-nums">
            Jumlah Responden: <strong className="ml-1 text-slate-900 dark:text-white">{filteredResp.length} siswa</strong>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 mb-5">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Grafik Persentase Kebutuhan per Bidang</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0'} />
                  <XAxis dataKey="bidang" tick={{ fontSize: 12, fill: isDark ? '#cbd5e1' : '#475569' }} />
                  <YAxis unit="%" tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 10,
                      backgroundColor: isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)',
                      borderColor: isDark ? 'rgba(255,255,255,0.16)' : '#e2e8f0',
                      color: isDark ? '#f8fafc' : '#0f172a',
                    }}
                    itemStyle={{ color: isDark ? '#e2e8f0' : '#0f172a' }}
                  />
                  <Bar dataKey="persen" name="Kebutuhan (%)" fill={isDark ? '#38bdf8' : '#0284c7'} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Urutan Prioritas Kebutuhan</h2>
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 dark:text-slate-300 border-b border-neutral-200 dark:border-white/10">
                <tr>
                  <th className="py-2 text-left">Peringkat</th>
                  <th className="py-2 text-left">Bidang</th>
                  <th className="py-2 text-right">Total Ya</th>
                  <th className="py-2 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {analysis.map((a, idx) => (
                  <tr key={a.bidang}>
                    <td className="py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">#{idx + 1}</td>
                    <td className="py-2.5 font-semibold text-slate-900 dark:text-white">{a.bidang}</td>
                    <td className="py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-200">{a.totalYa}</td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-navy-900 dark:text-sky-300">{a.persen}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredResp.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-4 pt-3 border-t border-slate-100 dark:border-white/10">
                Prioritas utama layanan semester ini adalah bidang <strong className="text-slate-900 dark:text-white">{analysis[0]?.bidang}</strong> ({analysis[0]?.persen}%).
              </p>
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-white/10">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Daftar Responden AKPD</h3>
          </div>
          {filteredResp.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="w-5 h-5" />}
              title="Belum ada responden AKPD"
              description="Silakan isi angket melalui menu AKPD Digital untuk melihat rekapitulasi otomatis."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-2.5">Nama Siswa</th>
                    <th className="px-4 py-2.5">Kelas</th>
                    <th className="px-4 py-2.5 text-right">Pribadi</th>
                    <th className="px-4 py-2.5 text-right">Sosial</th>
                    <th className="px-4 py-2.5 text-right">Belajar</th>
                    <th className="px-4 py-2.5 text-right">Karier</th>
                    {isGuruBK && <th className="px-4 py-2.5 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10 tabular-nums text-slate-800 dark:text-slate-200">
                  {filteredResp.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{r.namaSiswa}</td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.kelas}</td>
                      <td className="px-4 py-2.5 text-right">{r.skorPribadi}</td>
                      <td className="px-4 py-2.5 text-right">{r.skorSosial}</td>
                      <td className="px-4 py-2.5 text-right">{r.skorBelajar}</td>
                      <td className="px-4 py-2.5 text-right">{r.skorKarier}</td>
                      {isGuruBK && (
                        <td className="px-4 py-2.5 text-right">
                          <button
                            onClick={() => setDeleteRespTarget(r)}
                            className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-md cursor-pointer"
                            title="Hapus responden"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {akpdAnalyses.length > 0 && (
          <div className="mt-5 glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Riwayat Analisis AKPD Tersimpan ({akpdAnalyses.length})
            </h3>
            <ul className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
              {akpdAnalyses.slice(0, 8).map((an) => (
                <li key={an.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {an.filterKelas || 'Semua Kelas'} · Semester {an.semester} ({an.tahunPelajaran})
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      Prioritas: <strong className="text-navy-900 dark:text-sky-300">{an.prioritasUtama}</strong> · {an.jumlahResponden} responden
                    </span>
                  </div>
                  <span className="text-slate-400 dark:text-slate-500 tabular-nums">{formatTimestampIndo(an.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ConfirmDialog
          open={Boolean(deleteRespTarget)}
          title="Hapus Jawaban AKPD"
          message={`Hapus jawaban AKPD milik "${deleteRespTarget?.namaSiswa}" (${deleteRespTarget?.kelas})?`}
          onConfirm={handleDeleteResponse}
          onCancel={() => setDeleteRespTarget(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="AKPD Digital (Angket Kebutuhan Peserta Didik)"
        description="Kelola bank butir pertanyaan dan pengisian angket kebutuhan peserta didik berbasis bidang BK."
        actions={
          !publicMode && (
            <>
              <button onClick={copyLink} className={btnSecondaryClass}>
                <Link2 className="w-4 h-4" />
                Salin Tautan Angket
              </button>
              {isGuruBK && subTab === 'bank' && (
                <button onClick={() => setQModal(true)} className={btnPrimaryClass}>
                  <Plus className="w-4 h-4" />
                  Tambah Pertanyaan
                </button>
              )}
            </>
          )
        }
      />

      {submittedPublic && publicMode && (
        <div className="mb-5 p-4 bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-400/30 rounded-xl flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-100">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-300" />
          <span>Terima kasih! Jawaban AKPD Anda sudah terkirim kepada Guru BK {schoolProfile.namaSekolah}.</span>
        </div>
      )}

      {!publicMode && (
        <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl mb-5">
          <button onClick={() => setSubTab('isi')} className={`px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${subTab === 'isi' ? 'bg-white dark:bg-slate-900/80 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Form Pengisian Siswa</button>
          <button onClick={() => setSubTab('bank')} className={`px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${subTab === 'bank' ? 'bg-white dark:bg-slate-900/80 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Bank Pertanyaan ({activeQuestions.length})</button>
        </div>
      )}

      {subTab === 'bank' ? (
        <div className="glass-card rounded-2xl overflow-hidden">
          {activeQuestions.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="w-5 h-5" />}
              title="Bank pertanyaan AKPD masih kosong"
              description="Muat 16 butir pertanyaan standar atau tambahkan butir pertanyaan sesuai kebutuhan sekolah."
              action={isGuruBK && <button onClick={handleSeedQuestions} className={btnPrimaryClass}>Muat 16 Butir Standar</button>}
            />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/10">
              {activeQuestions.map((q) => (
                <li key={q.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-navy-900 dark:text-sky-300">{q.kode || '-'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Bidang {q.bidangLayanan}</span>
                    </div>
                    <p className="text-sm text-slate-900 dark:text-white mt-0.5">{q.pertanyaan}</p>
                  </div>
                  {isGuruBK && (
                    <button onClick={() => handleDeleteQuestion(q.id)} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-md cursor-pointer" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmitResponse} className="glass-card rounded-2xl p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 pb-5 border-b border-neutral-200 dark:border-white/10">
            <div className="lg:col-span-2">
              <FieldLabel label="Nama Lengkap Siswa" required />
              <input type="text" required value={responder.namaSiswa} onChange={(e) => setResponder({ ...responder, namaSiswa: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Nomor Induk (NIS)" />
              <input type="text" value={responder.nis} onChange={(e) => setResponder({ ...responder, nis: e.target.value })} className={`${inputClass} font-mono`} />
            </div>
            <div>
              <FieldLabel label="Kelas" required />
              <input type="text" required value={responder.kelas} onChange={(e) => setResponder({ ...responder, kelas: e.target.value })} placeholder="VII-A" className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Tanggal Pengisian" required />
              <input type="date" required value={responder.tanggalPengisian} onChange={(e) => setResponder({ ...responder, tanggalPengisian: e.target.value })} className={inputClass} />
            </div>
          </div>

          {activeQuestions.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="w-5 h-5" />}
              title="Belum ada butir pertanyaan"
              description="Buka tab Bank Pertanyaan untuk memuat 16 butir AKPD standar terlebih dahulu."
              action={isGuruBK && <button type="button" onClick={handleSeedQuestions} className={btnPrimaryClass}>Muat 16 Butir Standar</button>}
            />
          ) : (
            <>
              <div className="divide-y divide-slate-100 dark:divide-white/10">
                {activeQuestions.map((q, idx) => {
                  const ans = answers[q.id] || 'Tidak';
                  return (
                    <div key={q.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="pr-4">
                        <span className="text-xs font-mono text-slate-400 dark:text-slate-500 mr-2">{idx + 1}.</span>
                        <span className="text-sm text-slate-900 dark:text-slate-100">{q.pertanyaan}</span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-400 ml-2">({q.bidangLayanan})</span>
                      </div>
                      <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl shrink-0 self-start sm:self-auto">
                        {(['Ya', 'Tidak'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                              ans === opt
                                ? opt === 'Ya'
                                  ? 'bg-navy-900 dark:bg-sky-500 text-white'
                                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-white/10">
                <span className="text-xs text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Jawaban langsung masuk ke analisis prioritas BK.
                </span>
                <button type="submit" disabled={submitting} className={btnPrimaryClass}>
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Simpan Jawaban AKPD'}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      <Modal
        open={qModal}
        onClose={() => setQModal(false)}
        title="Tambah Pertanyaan AKPD"
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setQModal(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="akpd-q-form" className={btnPrimaryClass}>Simpan Pertanyaan</button>
          </>
        }
      >
        <form id="akpd-q-form" onSubmit={handleAddQuestion} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Kode Butir" />
              <input type="text" value={qForm.kode} onChange={(e) => setQForm({ ...qForm, kode: e.target.value })} placeholder="PR-05" className={`${inputClass} font-mono`} />
            </div>
            <div>
              <FieldLabel label="Bidang Layanan" required />
              <select value={qForm.bidangLayanan} onChange={(e) => setQForm({ ...qForm, bidangLayanan: e.target.value as BidangLayanan })} className={inputClass}>
                {BIDANG_LAYANAN_LIST.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <div>
            <FieldLabel label="Pernyataan / Pertanyaan" required />
            <textarea rows={3} required value={qForm.pertanyaan} onChange={(e) => setQForm({ ...qForm, pertanyaan: e.target.value })} className={inputClass} />
          </div>
        </form>
      </Modal>
    </div>
  );
};
