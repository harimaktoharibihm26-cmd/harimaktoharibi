import React, { useMemo, useState } from 'react';
import { Plus, Search, Lock, Pencil, Trash2, Eye, ShieldAlert, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import {
  KATEGORI_KASUS_LIST,
  PRIORITAS_KASUS_LIST,
  RUJUKAN_TUJUAN_LIST,
  STATUS_KASUS_LIST,
  type CounselingCase,
} from '../types/models';
import { exportTableToPDF, formatTanggalIndo, generateNomorKasus, todayISO } from '../utils/formatters';
import {
  AccessRestricted,
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  PaginationBar,
  StatusLabel,
  btnPrimaryClass,
  btnSecondaryClass,
  getStatusTone,
  inputClass,
} from '../components/UiPrimitives';

export const CasesPage: React.FC = () => {
  const { canViewConfidential, schoolProfile, appSettings, profile, role } = useAuth();
  const { cases, students, refreshCollection } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterKategori, setFilterKategori] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CounselingCase | null>(null);
  const [detail, setDetail] = useState<CounselingCase | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingCase | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyCase = () => ({
    nomorKasus: generateNomorKasus(
      appSettings.prefixKasus,
      cases.length,
      cases.map((c) => c.nomorKasus)
    ),
    tanggalKejadian: todayISO(),
    studentId: '',
    namaSiswa: '',
    kelas: 'VII-A',
    kategori: KATEGORI_KASUS_LIST[0] as string,
    deskripsi: '',
    sumberInformasi: '',
    prioritas: 'Sedang' as CounselingCase['prioritas'],
    langkahPenanganan: '',
    pihakTerlibat: '',
    status: 'Baru' as CounselingCase['status'],
    rujukanKepada: '',
    catatanRujukan: '',
    catatanRahasia: '',
    riwayatKomunikasi: '',
    hasilPenyelesaian: '',
    dokumentasi: '',
    tahunPelajaran: schoolProfile.tahunPelajaran,
  });

  const [form, setForm] = useState(emptyCase());

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases
      .filter((c) => {
        if (filterStatus !== 'ALL' && c.status !== filterStatus) return false;
        if (filterKategori !== 'ALL' && c.kategori !== filterKategori) return false;
        if (!q) return true;
        return (
          c.nomorKasus.toLowerCase().includes(q) ||
          c.namaSiswa.toLowerCase().includes(q) ||
          c.kategori.toLowerCase().includes(q) ||
          c.kelas.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.tanggalKejadian.localeCompare(a.tanggalKejadian));
  }, [cases, search, filterStatus, filterKategori]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  if (!canViewConfidential) {
    return (
      <div>
        <PageHeader title="Kasus & Rujukan" />
        <AccessRestricted />
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCase());
    setModalOpen(true);
  };

  const openEdit = (c: CounselingCase) => {
    setEditing(c);
    setForm({
      nomorKasus: c.nomorKasus,
      tanggalKejadian: c.tanggalKejadian,
      studentId: c.studentId || '',
      namaSiswa: c.namaSiswa,
      kelas: c.kelas,
      kategori: c.kategori,
      deskripsi: c.deskripsi || '',
      sumberInformasi: c.sumberInformasi || '',
      prioritas: c.prioritas,
      langkahPenanganan: c.langkahPenanganan || '',
      pihakTerlibat: c.pihakTerlibat || '',
      status: c.status,
      rujukanKepada: c.rujukanKepada || '',
      catatanRujukan: c.catatanRujukan || '',
      catatanRahasia: c.catatanRahasia || '',
      riwayatKomunikasi: c.riwayatKomunikasi || '',
      hasilPenyelesaian: c.hasilPenyelesaian || '',
      dokumentasi: c.dokumentasi || '',
      tahunPelajaran: c.tahunPelajaran || schoolProfile.tahunPelajaran,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      nomorKasus: truncateString(form.nomorKasus, 40),
      tanggalKejadian: truncateString(form.tanggalKejadian, 20),
      studentId: truncateString(form.studentId, 128),
      namaSiswa: truncateString(form.namaSiswa, 140),
      kelas: truncateString(form.kelas, 30),
      kategori: truncateString(form.kategori, 80),
      deskripsi: truncateString(form.deskripsi, 3000),
      sumberInformasi: truncateString(form.sumberInformasi, 150),
      prioritas: form.prioritas,
      langkahPenanganan: truncateString(form.langkahPenanganan, 3000),
      pihakTerlibat: truncateString(form.pihakTerlibat, 500),
      status: form.status,
      rujukanKepada: truncateString(form.rujukanKepada, 200),
      catatanRujukan: truncateString(form.catatanRujukan, 1500),
      catatanRahasia: truncateString(form.catatanRahasia, 3000),
      riwayatKomunikasi: truncateString(form.riwayatKomunikasi, 3000),
      hasilPenyelesaian: truncateString(form.hasilPenyelesaian, 2000),
      dokumentasi: truncateString(form.dokumentasi, 500),
      tahunPelajaran: truncateString(form.tahunPelajaran, 20),
    };
    try {
      if (editing) {
        await updateRecord('counseling_cases', editing.id, payload);
        await logActivity('Edit Kasus', 'Kasus & Rujukan', `Memperbarui ${payload.nomorKasus} (${payload.status})`, profile?.nama, role);
        showToast('Data kasus berhasil diperbarui.', 'success');
      } else {
        await createRecord('counseling_cases', payload);
        await logActivity('Catat Kasus Baru', 'Kasus & Rujukan', `Menambahkan kasus ${payload.nomorKasus}`, profile?.nama, role);
        showToast('Kasus baru berhasil dicatat secara rahasia.', 'success');
      }
      await refreshCollection('cases');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan kasus.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_cases', deleteTarget.id);
      await logActivity('Hapus Kasus', 'Kasus & Rujukan', deleteTarget.nomorKasus, profile?.nama, role);
      await refreshCollection('cases');
      showToast('Data kasus dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus kasus.', 'error');
    }
  };

  const handleExportPDF = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: 'Rekapitulasi Penanganan Kasus Siswa (RAHASIA)',
      subtitle: `Dokumen Terbatas Guru BK · Total: ${filtered.length} kasus`,
      headers: ['No', 'No. Kasus', 'Tanggal', 'Siswa', 'Kelas', 'Kategori', 'Prioritas', 'Rujukan', 'Status'],
      rows: filtered.map((c, i) => [
        i + 1,
        c.nomorKasus,
        formatTanggalIndo(c.tanggalKejadian),
        c.namaSiswa,
        c.kelas,
        c.kategori,
        c.prioritas,
        c.rujukanKepada || '-',
        c.status,
      ]),
      fileName: 'Rekap_Kasus_RAHASIA_SMPN53.pdf',
      orientation: 'landscape',
      showPrincipalSignature: false,
    });
  };

  return (
    <div>
      <PageHeader
        title="Kasus & Rujukan (Rahasia)"
        description="Pengelolaan kasus peserta didik, rujukan, dan catatan konseling rahasia khusus Guru BK & Super Admin."
        actions={
          <>
            <button onClick={handleExportPDF} className={btnSecondaryClass} disabled={filtered.length === 0}>
              <FileText className="w-4 h-4" />
              Unduh PDF
            </button>
            <button onClick={openCreate} className={btnPrimaryClass}>
              <Plus className="w-4 h-4" />
              Catat Kasus
            </button>
          </>
        }
      />

      <div className="mb-4 px-4 py-3 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/30 rounded-md flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-100">
        <Lock className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300" />
        <span>
          Modul ini dilindungi aturan keamanan database. Kepala Sekolah dan Wali Kelas tidak memiliki
          akses membaca isi kasus maupun catatan konseling rahasia.
        </span>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-white/15 grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari nomor kasus, nama siswa..."
              className="w-full pl-9 pr-3 py-2 text-sm glass-input rounded-xl focus:outline-none"
            />
          </div>
          <select value={filterKategori} onChange={(e) => { setFilterKategori(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
            <option value="ALL">Semua Kategori</option>
            {KATEGORI_KASUS_LIST.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
            <option value="ALL">Semua Status</option>
            {STATUS_KASUS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<ShieldAlert className="w-5 h-5" />}
            title="Belum ada catatan kasus"
            description="Catat permasalahan peserta didik yang memerlukan asesmen, penanganan, atau rujukan profesional."
            action={<button onClick={openCreate} className={btnPrimaryClass}><Plus className="w-4 h-4" />Catat Kasus Baru</button>}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3">No. Kasus</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Siswa / Kelas</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Prioritas</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {paginated.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 font-mono text-xs font-medium text-navy-900 dark:text-sky-300 whitespace-nowrap">{c.nomorKasus}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">{formatTanggalIndo(c.tanggalKejadian)}</td>
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-slate-900 dark:text-white">{c.namaSiswa}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{c.kelas}</div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">{c.kategori}</td>
                      <td className="px-4 py-2.5"><StatusLabel label={c.prioritas} tone={getStatusTone(c.prioritas)} /></td>
                      <td className="px-4 py-2.5"><StatusLabel label={c.status} tone={getStatusTone(c.status)} /></td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setDetail(c)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer" title="Detail"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => openEdit(c)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer" title="Edit"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteTarget(c)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Kasus ${editing.nomorKasus}` : 'Catat Kasus & Rujukan Baru'}
        maxWidth="4xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="case-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Kasus'}
            </button>
          </>
        }
      >
        <form id="case-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Nomor Kasus (Otomatis)" required />
            <input type="text" required value={form.nomorKasus} onChange={(e) => setForm({ ...form, nomorKasus: e.target.value })} className={`${inputClass} font-mono`} />
          </div>
          <div>
            <FieldLabel label="Tanggal Kejadian" required />
            <input type="date" required value={form.tanggalKejadian} onChange={(e) => setForm({ ...form, tanggalKejadian: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Pilih Siswa Terdaftar" />
            <select
              value={form.studentId}
              onChange={(e) => {
                const st = students.find((s) => s.id === e.target.value);
                setForm({ ...form, studentId: e.target.value, namaSiswa: st ? st.namaLengkap : form.namaSiswa, kelas: st ? st.kelas : form.kelas });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih siswa --</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.namaLengkap} ({s.kelas})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <FieldLabel label="Nama Siswa" required />
              <input type="text" required value={form.namaSiswa} onChange={(e) => setForm({ ...form, namaSiswa: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Kelas" required />
              <input type="text" required value={form.kelas} onChange={(e) => setForm({ ...form, kelas: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <FieldLabel label="Kategori Kasus" required />
            <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputClass}>
              {KATEGORI_KASUS_LIST.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel label="Prioritas" required />
              <select value={form.prioritas} onChange={(e) => setForm({ ...form, prioritas: e.target.value as CounselingCase['prioritas'] })} className={inputClass}>
                {PRIORITAS_KASUS_LIST.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel label="Status Penanganan" required />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CounselingCase['status'] })} className={inputClass}>
                {STATUS_KASUS_LIST.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>
          <div>
            <FieldLabel label="Sumber Informasi" />
            <input type="text" value={form.sumberInformasi} onChange={(e) => setForm({ ...form, sumberInformasi: e.target.value })} placeholder="Wali kelas / guru mapel / laporan siswa" className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Pihak yang Terlibat" />
            <input type="text" value={form.pihakTerlibat} onChange={(e) => setForm({ ...form, pihakTerlibat: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Deskripsi Permasalahan" />
            <textarea rows={3} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Langkah Penanganan" />
            <textarea rows={3} value={form.langkahPenanganan} onChange={(e) => setForm({ ...form, langkahPenanganan: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Rujukan Kepada (Opsional)" />
            <select value={form.rujukanKepada} onChange={(e) => setForm({ ...form, rujukanKepada: e.target.value })} className={inputClass}>
              <option value="">-- Tidak dirujuk --</option>
              {RUJUKAN_TUJUAN_LIST.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Dokumentasi / Lampiran" />
            <input type="text" value={form.dokumentasi} onChange={(e) => setForm({ ...form, dokumentasi: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Catatan Rujukan" />
            <textarea rows={2} value={form.catatanRujukan} onChange={(e) => setForm({ ...form, catatanRujukan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Catatan Konseling Rahasia (Terkunci)" />
            <textarea rows={3} value={form.catatanRahasia} onChange={(e) => setForm({ ...form, catatanRahasia: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Riwayat Komunikasi" />
            <textarea rows={2} value={form.riwayatKomunikasi} onChange={(e) => setForm({ ...form, riwayatKomunikasi: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Hasil Penyelesaian" />
            <textarea rows={2} value={form.hasilPenyelesaian} onChange={(e) => setForm({ ...form, hasilPenyelesaian: e.target.value })} className={inputClass} />
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail ? `${detail.nomorKasus} — ${detail.namaSiswa}` : ''} subtitle={detail ? `Kelas ${detail.kelas} · ${detail.kategori} · Status: ${detail.status}` : ''}>
        {detail && (
          <div className="space-y-3 text-sm">
            {[
              ['Tanggal Kejadian', formatTanggalIndo(detail.tanggalKejadian)],
              ['Sumber Informasi', detail.sumberInformasi],
              ['Prioritas', detail.prioritas],
              ['Pihak Terlibat', detail.pihakTerlibat],
              ['Deskripsi Permasalahan', detail.deskripsi],
              ['Langkah Penanganan', detail.langkahPenanganan],
              ['Rujukan Kepada', detail.rujukanKepada],
              ['Catatan Rujukan', detail.catatanRujukan],
              ['Catatan Konseling Rahasia', detail.catatanRahasia],
              ['Riwayat Komunikasi', detail.riwayatKomunikasi],
              ['Hasil Penyelesaian', detail.hasilPenyelesaian],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{k}</p>
                <p className="text-slate-800 dark:text-slate-100 whitespace-pre-line mt-0.5">{v || '-'}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Catatan Kasus"
        message={`Hapus kasus ${deleteTarget?.nomorKasus} atas nama ${deleteTarget?.namaSiswa}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
