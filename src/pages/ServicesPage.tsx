import React, { useMemo, useState } from 'react';
import { Plus, Search, Download, FileText, Pencil, Trash2, Eye, MessageSquareHeart, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import {
  BIDANG_LAYANAN_LIST,
  JENIS_LAYANAN_LIST,
  type BidangLayanan,
  type CounselingService,
  type SemesterType,
} from '../types/models';
import { exportTableToPDF, exportToExcel, formatTanggalIndo, getMonthKey, todayISO } from '../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  PaginationBar,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

const emptyService = (tahun: string, semester: SemesterType) => ({
  tanggal: todayISO(),
  jenisLayanan: 'Bimbingan Klasikal',
  bidangLayanan: 'Pribadi' as BidangLayanan,
  studentId: '',
  namaSasaran: '',
  kelas: 'VII-A',
  topik: '',
  tujuan: '',
  deskripsi: '',
  hasil: '',
  evaluasi: '',
  tindakLanjut: '',
  dokumentasi: '',
  tahunPelajaran: tahun,
  semester,
  isConfidential: false,
});

export const ServicesPage: React.FC = () => {
  const { schoolProfile, isGuruBK, profile, role } = useAuth();
  const { services, students, classes, refreshCollection } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('ALL');
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [filterDateStart, setFilterDateStart] = useState('');
  const [filterDateEnd, setFilterDateEnd] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CounselingService | null>(null);
  const [form, setForm] = useState(emptyService(schoolProfile.tahunPelajaran, schoolProfile.semester));
  const [detail, setDetail] = useState<CounselingService | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingService | null>(null);
  const [saving, setSaving] = useState(false);

  const classOptions = useMemo(() => {
    const s = new Set<string>(['Semua Kelas']);
    classes.forEach((c) => s.add(c.namaKelas));
    students.forEach((st) => s.add(st.kelas));
    services.forEach((sv) => s.add(sv.kelas));
    return Array.from(s).sort();
  }, [classes, students, services]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services
      .filter((sv) => {
        if (filterJenis !== 'ALL' && sv.jenisLayanan !== filterJenis) return false;
        if (filterKelas !== 'ALL' && sv.kelas !== filterKelas) return false;
        if (filterDateStart && sv.tanggal < filterDateStart) return false;
        if (filterDateEnd && sv.tanggal > filterDateEnd) return false;
        if (!q) return true;
        return (
          sv.topik.toLowerCase().includes(q) ||
          sv.namaSasaran.toLowerCase().includes(q) ||
          sv.jenisLayanan.toLowerCase().includes(q) ||
          sv.kelas.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [services, search, filterJenis, filterKelas, filterDateStart, filterDateEnd]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyService(schoolProfile.tahunPelajaran, schoolProfile.semester));
    setModalOpen(true);
  };

  const openEdit = (sv: CounselingService) => {
    setEditing(sv);
    setForm({
      tanggal: sv.tanggal,
      jenisLayanan: sv.jenisLayanan,
      bidangLayanan: sv.bidangLayanan,
      studentId: sv.studentId || '',
      namaSasaran: sv.namaSasaran,
      kelas: sv.kelas,
      topik: sv.topik,
      tujuan: sv.tujuan || '',
      deskripsi: sv.deskripsi || '',
      hasil: sv.hasil || '',
      evaluasi: sv.evaluasi || '',
      tindakLanjut: sv.tindakLanjut || '',
      dokumentasi: sv.dokumentasi || '',
      tahunPelajaran: sv.tahunPelajaran || schoolProfile.tahunPelajaran,
      semester: sv.semester || schoolProfile.semester,
      isConfidential: sv.isConfidential,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      tanggal: truncateString(form.tanggal, 20),
      bulan: getMonthKey(form.tanggal),
      jenisLayanan: truncateString(form.jenisLayanan, 80),
      bidangLayanan: form.bidangLayanan,
      studentId: truncateString(form.studentId, 128),
      namaSasaran: truncateString(form.namaSasaran, 200),
      kelas: truncateString(form.kelas, 40),
      topik: truncateString(form.topik, 200),
      tujuan: truncateString(form.tujuan, 1000),
      deskripsi: truncateString(form.deskripsi, 3000),
      hasil: truncateString(form.hasil, 2000),
      evaluasi: truncateString(form.evaluasi, 1500),
      tindakLanjut: truncateString(form.tindakLanjut, 1500),
      dokumentasi: truncateString(form.dokumentasi, 500),
      tahunPelajaran: truncateString(form.tahunPelajaran, 20),
      semester: form.semester,
      isConfidential: form.isConfidential,
    };
    try {
      if (editing) {
        await updateRecord('counseling_services', editing.id, payload);
        await logActivity('Edit Layanan BK', 'Layanan BK', `${payload.jenisLayanan}: ${payload.topik}`, profile?.nama, role);
        showToast('Layanan BK berhasil diperbarui.', 'success');
      } else {
        await createRecord('counseling_services', payload);
        await logActivity('Tambah Layanan BK', 'Layanan BK', `${payload.jenisLayanan}: ${payload.topik}`, profile?.nama, role);
        showToast('Layanan BK berhasil dicatat.', 'success');
      }
      await refreshCollection('services');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan layanan BK.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_services', deleteTarget.id);
      await logActivity('Hapus Layanan BK', 'Layanan BK', deleteTarget.topik, profile?.nama, role);
      await refreshCollection('services');
      showToast('Layanan BK dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus layanan.', 'error');
    }
  };

  const handleExportExcel = () => {
    exportToExcel(
      filtered.map((sv, i) => ({
        No: i + 1,
        Tanggal: sv.tanggal,
        'Jenis Layanan': sv.jenisLayanan,
        Bidang: sv.bidangLayanan,
        'Nama Sasaran': sv.namaSasaran,
        Kelas: sv.kelas,
        Topik: sv.topik,
        Hasil: sv.hasil || '',
        'Tindak Lanjut': sv.tindakLanjut || '',
      })),
      'Layanan BK',
      'Laporan_Layanan_BK_SMPN53.xlsx'
    );
  };

  const handleExportPDF = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: 'Laporan Pelaksanaan Layanan BK',
      subtitle: `Total: ${filtered.length} layanan · TP ${schoolProfile.tahunPelajaran}`,
      headers: ['No', 'Tanggal', 'Jenis Layanan', 'Bidang', 'Sasaran', 'Kelas', 'Topik', 'Hasil'],
      rows: filtered.map((sv, i) => [
        i + 1,
        formatTanggalIndo(sv.tanggal),
        sv.jenisLayanan,
        sv.bidangLayanan,
        sv.namaSasaran,
        sv.kelas,
        sv.topik,
        (sv.hasil || '-').slice(0, 80),
      ]),
      fileName: 'Laporan_Layanan_BK_SMPN53.pdf',
      orientation: 'landscape',
    });
  };

  return (
    <div>
      <PageHeader
        title="Layanan Bimbingan dan Konseling"
        description="Pencatatan seluruh 11 jenis layanan BK pada bidang Pribadi, Sosial, Belajar, dan Karier."
        actions={
          <>
            <button onClick={handleExportExcel} className={btnSecondaryClass} disabled={filtered.length === 0}>
              <Download className="w-4 h-4" />
              Excel
            </button>
            <button onClick={handleExportPDF} className={btnSecondaryClass} disabled={filtered.length === 0}>
              <FileText className="w-4 h-4" />
              PDF
            </button>
            {isGuruBK && (
              <button onClick={openCreate} className={btnPrimaryClass}>
                <Plus className="w-4 h-4" />
                Catat Layanan
              </button>
            )}
          </>
        }
      />

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-white/15 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari topik, sasaran, jenis layanan..."
              className="w-full pl-9 pr-3 py-2 text-sm glass-input rounded-xl focus:outline-none"
            />
          </div>
          <select
            value={filterJenis}
            onChange={(e) => {
              setFilterJenis(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75"
          >
            <option value="ALL">Semua Jenis Layanan</option>
            {JENIS_LAYANAN_LIST.map((j) => (
              <option key={j} value={j}>{j}</option>
            ))}
          </select>
          <select
            value={filterKelas}
            onChange={(e) => {
              setFilterKelas(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75"
          >
            <option value="ALL">Semua Kelas</option>
            {classOptions.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={filterDateStart}
              onChange={(e) => {
                setFilterDateStart(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg"
              title="Tanggal awal"
            />
            <span className="text-slate-400 dark:text-slate-400 text-xs">-</span>
            <input
              type="date"
              value={filterDateEnd}
              onChange={(e) => {
                setFilterDateEnd(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg"
              title="Tanggal akhir"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<MessageSquareHeart className="w-5 h-5" />}
            title="Belum ada catatan layanan BK"
            description="Catat pelaksanaan bimbingan klasikal, konseling individual, konsultasi, dan layanan lainnya."
            action={
              isGuruBK && (
                <button onClick={openCreate} className={btnPrimaryClass}>
                  <Plus className="w-4 h-4" />
                  Catat Layanan Pertama
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Jenis & Bidang</th>
                    <th className="px-4 py-3">Topik Layanan</th>
                    <th className="px-4 py-3">Sasaran / Kelas</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {paginated.map((sv) => (
                    <tr key={sv.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {formatTanggalIndo(sv.tanggal)}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                          {sv.jenisLayanan}
                          {sv.isConfidential && <Lock className="w-3 h-3 text-amber-600" />}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">Bidang {sv.bidangLayanan}</div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 max-w-xs truncate">{sv.topik}</td>
                      <td className="px-4 py-2.5 text-xs">
                        <div className="text-slate-900 dark:text-white font-medium truncate max-w-[180px]">{sv.namaSasaran}</div>
                        <div className="text-slate-500 dark:text-slate-400">{sv.kelas}</div>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setDetail(sv)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer"
                            title="Detail"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isGuruBK && (
                            <>
                              <button
                                onClick={() => openEdit(sv)}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(sv)}
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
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
        title={editing ? 'Edit Layanan BK' : 'Catat Layanan BK Baru'}
        maxWidth="4xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="service-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Layanan'}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Tanggal Kegiatan" required />
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Jenis Layanan" required />
            <select
              value={form.jenisLayanan}
              onChange={(e) =>
                setForm({
                  ...form,
                  jenisLayanan: e.target.value,
                  isConfidential: e.target.value === 'Konseling Individual' ? true : form.isConfidential,
                })
              }
              className={inputClass}
            >
              {JENIS_LAYANAN_LIST.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel label="Bidang Layanan" required />
            <select
              value={form.bidangLayanan}
              onChange={(e) => setForm({ ...form, bidangLayanan: e.target.value as BidangLayanan })}
              className={inputClass}
            >
              {BIDANG_LAYANAN_LIST.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel label="Tautkan ke Siswa (Opsional)" />
            <select
              value={form.studentId}
              onChange={(e) => {
                const st = students.find((s) => s.id === e.target.value);
                setForm({
                  ...form,
                  studentId: e.target.value,
                  namaSasaran: st ? st.namaLengkap : form.namaSasaran,
                  kelas: st ? st.kelas : form.kelas,
                });
              }}
              className={inputClass}
            >
              <option value="">-- Layanan kelompok / klasikal --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.namaLengkap} ({s.kelas})</option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel label="Nama Siswa atau Kelompok" required />
            <input
              type="text"
              required
              value={form.namaSasaran}
              onChange={(e) => setForm({ ...form, namaSasaran: e.target.value })}
              placeholder="Contoh: Seluruh siswa VII-A / Nama siswa"
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kelas" required />
            <input
              type="text"
              required
              value={form.kelas}
              onChange={(e) => setForm({ ...form, kelas: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Topik Layanan" required />
            <input
              type="text"
              required
              value={form.topik}
              onChange={(e) => setForm({ ...form, topik: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Tujuan Layanan" />
            <textarea rows={2} value={form.tujuan} onChange={(e) => setForm({ ...form, tujuan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Deskripsi Pelaksanaan" />
            <textarea rows={3} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Hasil Layanan" />
            <textarea rows={2} value={form.hasil} onChange={(e) => setForm({ ...form, hasil: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Evaluasi" />
            <textarea rows={2} value={form.evaluasi} onChange={(e) => setForm({ ...form, evaluasi: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Tindak Lanjut" />
            <textarea rows={2} value={form.tindakLanjut} onChange={(e) => setForm({ ...form, tindakLanjut: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Tautan Dokumentasi / Catatan Lampiran" />
            <input type="text" value={form.dokumentasi} onChange={(e) => setForm({ ...form, dokumentasi: e.target.value })} placeholder="URL Drive atau keterangan berkas" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isConfidential}
                onChange={(e) => setForm({ ...form, isConfidential: e.target.checked })}
              />
              Layanan bersifat rahasia (disembunyikan dari Kepala Sekolah dan Wali Kelas)
            </label>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.topik || 'Detail Layanan'} subtitle={detail ? `${detail.jenisLayanan} · ${formatTanggalIndo(detail.tanggal)}` : ''}>
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
              <div><p className="text-xs text-slate-500 dark:text-slate-400">Bidang</p><p className="font-medium">{detail.bidangLayanan}</p></div>
              <div><p className="text-xs text-slate-500 dark:text-slate-400">Sasaran / Kelas</p><p className="font-medium">{detail.namaSasaran} ({detail.kelas})</p></div>
            </div>
            {[
              ['Tujuan Layanan', detail.tujuan],
              ['Deskripsi Pelaksanaan', detail.deskripsi],
              ['Hasil Layanan', detail.hasil],
              ['Evaluasi', detail.evaluasi],
              ['Tindak Lanjut', detail.tindakLanjut],
              ['Dokumentasi', detail.dokumentasi],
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
        title="Hapus Layanan BK"
        message={`Hapus catatan layanan "${deleteTarget?.topik}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
