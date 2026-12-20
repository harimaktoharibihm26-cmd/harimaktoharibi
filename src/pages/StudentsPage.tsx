import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Upload,
  Download,
  FileText,
  Pencil,
  Trash2,
  Eye,
  History,
  Users,
  ArrowUpDown,
  Database,
  Printer,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import {
  countMissingSeedStudents,
  countOldClasses,
  countOldStudents,
  replaceWithSeedStudents250,
} from '../data/importSeedStudents';
import type { NavSectionId, Student, TingkatKelas } from '../types/models';
import {
  compareKelas,
  downloadStudentTemplate,
  exportTableToPDF,
  exportToExcel,
  formatTanggalIndo,
  inferTingkatFromKelas,
  parseStudentsExcel,
} from '../utils/formatters';
import {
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

interface StudentsPageProps {
  onNavigate: (section: NavSectionId, payload?: { studentId?: string }) => void;
}

const emptyStudent = (tahunPelajaran: string): Omit<Student, 'id' | 'createdBy'> => ({
  nis: '',
  nisn: '',
  namaLengkap: '',
  jenisKelamin: 'L',
  tempatLahir: 'Bekasi',
  tanggalLahir: '',
  alamat: '',
  namaOrangTua: '',
  hpOrangTua: '',
  kelas: 'VII-A',
  tingkat: 'VII',
  tahunPelajaran,
  status: 'Aktif',
  catatanUmum: '',
});

export const StudentsPage: React.FC<StudentsPageProps> = ({ onNavigate }) => {
  const { schoolProfile, isGuruBK, profile, role } = useAuth();
  const { students, classes, refreshCollection } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [filterGender, setFilterGender] = useState('ALL');
  const [sortAsc, setSortAsc] = useState(true);
  const [viewMode, setViewMode] = useState<'per-kelas' | 'tabel'>('per-kelas');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState(emptyStudent(schoolProfile.tahunPelajaran));
  const [saving, setSaving] = useState(false);

  const [detailStudent, setDetailStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [importing, setImporting] = useState(false);
  const [importingSeed, setImportingSeed] = useState(false);
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);

  const missingSeedCount = useMemo(
    () => (isGuruBK ? countMissingSeedStudents(students) : 0),
    [isGuruBK, students]
  );
  const oldStudentCount = useMemo(
    () => (isGuruBK ? countOldStudents(students) : 0),
    [isGuruBK, students]
  );
  const oldClassCount = useMemo(
    () => (isGuruBK ? countOldClasses(classes) : 0),
    [isGuruBK, classes]
  );
  const needsSeedSync = missingSeedCount > 0 || oldStudentCount > 0 || oldClassCount > 0;

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    classes.forEach((c) => set.add(c.namaKelas));
    students.forEach((s) => set.add(s.kelas));
    if (set.size === 0) ['VII-A', 'VII-B', 'VIII-A', 'VIII-B', 'IX-A', 'IX-B'].forEach((k) => set.add(k));
    return Array.from(set).sort(compareKelas);
  }, [classes, students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        if (filterKelas !== 'ALL' && s.kelas !== filterKelas) return false;
        if (filterGender !== 'ALL' && s.jenisKelamin !== filterGender) return false;
        if (!q) return true;
        return (
          s.namaLengkap.toLowerCase().includes(q) ||
          (s.nis || '').toLowerCase().includes(q) ||
          (s.nisn || '').toLowerCase().includes(q) ||
          s.kelas.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortAsc
          ? a.namaLengkap.localeCompare(b.namaLengkap)
          : b.namaLengkap.localeCompare(a.namaLengkap)
      );
  }, [students, search, filterKelas, filterGender, sortAsc]);

  const groupedByClass = useMemo(() => {
    const map = new Map<string, Student[]>();
    for (const s of filtered) {
      const list = map.get(s.kelas) || [];
      list.push(s);
      map.set(s.kelas, list);
    }
    return Array.from(map.entries())
      .sort(([ka], [kb]) => compareKelas(ka, kb))
      .map(([kelas, items]) => ({
        kelas,
        items,
        laki: items.filter((i) => i.jenisKelamin === 'L').length,
        perempuan: items.filter((i) => i.jenisKelamin === 'P').length,
      }));
  }, [filtered]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyStudent(schoolProfile.tahunPelajaran));
    setModalOpen(true);
  };

  const openEdit = (st: Student) => {
    setEditing(st);
    setForm({
      nis: st.nis || '',
      nisn: st.nisn || '',
      namaLengkap: st.namaLengkap,
      jenisKelamin: st.jenisKelamin,
      tempatLahir: st.tempatLahir || '',
      tanggalLahir: st.tanggalLahir || '',
      alamat: st.alamat || '',
      namaOrangTua: st.namaOrangTua || '',
      hpOrangTua: st.hpOrangTua || '',
      kelas: st.kelas,
      tingkat: st.tingkat,
      tahunPelajaran: st.tahunPelajaran,
      status: st.status,
      catatanUmum: st.catatanUmum || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      nis: truncateString(form.nis, 30),
      nisn: truncateString(form.nisn, 30),
      namaLengkap: truncateString(form.namaLengkap, 140),
      jenisKelamin: form.jenisKelamin,
      tempatLahir: truncateString(form.tempatLahir, 80),
      tanggalLahir: truncateString(form.tanggalLahir, 20),
      alamat: truncateString(form.alamat, 300),
      namaOrangTua: truncateString(form.namaOrangTua, 120),
      hpOrangTua: truncateString(form.hpOrangTua, 30),
      kelas: truncateString(form.kelas, 30),
      tingkat: inferTingkatFromKelas(form.kelas) as TingkatKelas,
      tahunPelajaran: truncateString(form.tahunPelajaran, 20),
      status: form.status,
      catatanUmum: truncateString(form.catatanUmum, 500),
    };
    try {
      if (editing) {
        await updateRecord('students', editing.id, payload);
        await logActivity('Edit Siswa', 'Data Siswa', `Memperbarui ${payload.namaLengkap}`, profile?.nama, role);
        showToast('Data siswa berhasil diperbarui.', 'success');
      } else {
        await createRecord('students', payload);
        await logActivity('Tambah Siswa', 'Data Siswa', `Menambahkan ${payload.namaLengkap} (${payload.kelas})`, profile?.nama, role);
        showToast('Data siswa berhasil ditambahkan.', 'success');
      }
      await refreshCollection('students');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan data siswa.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('students', deleteTarget.id);
      await logActivity('Hapus Siswa', 'Data Siswa', `Menghapus ${deleteTarget.namaLengkap}`, profile?.nama, role);
      await refreshCollection('students');
      showToast('Data siswa dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus siswa.', 'error');
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      const rows = await parseStudentsExcel(file, schoolProfile.tahunPelajaran);
      if (rows.length === 0) {
        showToast('Tidak ada baris siswa valid ditemukan di file Excel.', 'error');
        return;
      }
      for (const r of rows.slice(0, 200)) {
        await createRecord('students', {
          nis: truncateString(r.nis, 30),
          nisn: truncateString(r.nisn, 30),
          namaLengkap: truncateString(r.namaLengkap, 140),
          jenisKelamin: r.jenisKelamin || 'L',
          tempatLahir: truncateString(r.tempatLahir, 80),
          tanggalLahir: truncateString(r.tanggalLahir, 20),
          alamat: truncateString(r.alamat, 300),
          namaOrangTua: truncateString(r.namaOrangTua, 120),
          hpOrangTua: truncateString(r.hpOrangTua, 30),
          kelas: truncateString(r.kelas, 30),
          tingkat: inferTingkatFromKelas(r.kelas || 'VII-A'),
          tahunPelajaran: truncateString(r.tahunPelajaran || schoolProfile.tahunPelajaran, 20),
          status: r.status || 'Aktif',
          catatanUmum: '',
        });
      }
      await refreshCollection('students');
      await logActivity('Impor Siswa', 'Data Siswa', `Mengimpor ${rows.length} data siswa dari Excel`, profile?.nama, role);
      showToast(`Berhasil mengimpor ${Math.min(rows.length, 200)} data siswa.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal membaca file Excel.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleReplaceWithSeed250 = async () => {
    setConfirmReplaceOpen(false);
    setImportingSeed(true);
    try {
      const res = await replaceWithSeedStudents250({
        existingStudents: students,
        existingClasses: classes,
        tahunPelajaran: schoolProfile.tahunPelajaran,
        userName: profile?.nama,
        userRole: role,
      });
      await Promise.all([refreshCollection('classes'), refreshCollection('students')]);
      showToast(
        `Selesai: ${res.deletedStudents} siswa lama dihapus, ${res.addedStudents} siswa baru ditambahkan (${res.skippedStudents} sudah ada).`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui data 250 siswa.', 'error');
    } finally {
      setImportingSeed(false);
    }
  };

  const handleExportClassPDF = (kelas: string, items: Student[]) => {
    exportTableToPDF({
      school: schoolProfile,
      title: `Daftar Peserta Didik Kelas ${kelas}`,
      subtitle: `Tahun Pelajaran ${schoolProfile.tahunPelajaran} · Total: ${items.length} Siswa`,
      headers: ['No', 'NIS', 'NISN', 'Nama Lengkap', 'JK', 'Orang Tua/Wali', 'No HP', 'Status'],
      rows: items.map((s, i) => [
        i + 1,
        s.nis || '-',
        s.nisn || '-',
        s.namaLengkap,
        s.jenisKelamin,
        s.namaOrangTua || '-',
        s.hpOrangTua || '-',
        s.status,
      ]),
      fileName: `Daftar_Siswa_Kelas_${kelas}.pdf`,
      orientation: 'landscape',
    });
  };

  const handleExportExcel = () => {
    exportToExcel(
      filtered.map((s, i) => ({
        No: i + 1,
        NIS: s.nis || '',
        NISN: s.nisn || '',
        'Nama Lengkap': s.namaLengkap,
        JK: s.jenisKelamin,
        'Tempat Lahir': s.tempatLahir || '',
        'Tanggal Lahir': s.tanggalLahir || '',
        Alamat: s.alamat || '',
        'Nama Orang Tua/Wali': s.namaOrangTua || '',
        'No HP Orang Tua': s.hpOrangTua || '',
        Kelas: s.kelas,
        'Tahun Pelajaran': s.tahunPelajaran,
        Status: s.status,
      })),
      'Data Siswa',
      `Data_Siswa_${schoolProfile.tahunPelajaran.replace('/', '-')}.xlsx`
    );
  };

  const handleExportPDF = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: 'Daftar Data Peserta Didik',
      subtitle: `Tahun Pelajaran ${schoolProfile.tahunPelajaran} · Kelas: ${filterKelas === 'ALL' ? 'Semua' : filterKelas}`,
      headers: ['No', 'NIS', 'NISN', 'Nama Lengkap', 'JK', 'Kelas', 'Orang Tua/Wali', 'No HP', 'Status'],
      rows: filtered.map((s, i) => [
        i + 1,
        s.nis || '-',
        s.nisn || '-',
        s.namaLengkap,
        s.jenisKelamin,
        s.kelas,
        s.namaOrangTua || '-',
        s.hpOrangTua || '-',
        s.status,
      ]),
      fileName: `Data_Siswa_SMPN53_${filterKelas}.pdf`,
      orientation: 'landscape',
    });
  };

  return (
    <div>
      <PageHeader
        title="Data Siswa"
        description="Pengelolaan data induk peserta didik kelas VII, VIII, dan IX terintegrasi."
        actions={
          <>
            {isGuruBK && (
              <>
                {needsSeedSync && (
                  <button
                    onClick={() => setConfirmReplaceOpen(true)}
                    disabled={importingSeed}
                    className={btnSecondaryClass}
                  >
                    <Database className="w-4 h-4" />
                    {importingSeed ? 'Menyinkronkan...' : 'Hapus Lama & Muat 250'}
                  </button>
                )}
                <button onClick={downloadStudentTemplate} className={btnSecondaryClass}>
                  <Download className="w-4 h-4" />
                  Template Excel
                </button>
                <label className={`${btnSecondaryClass} cursor-pointer`}>
                  <Upload className="w-4 h-4" />
                  {importing ? 'Mengimpor...' : 'Impor Excel'}
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportExcel} className="hidden" disabled={importing} />
                </label>
              </>
            )}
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
                Tambah Siswa
              </button>
            )}
          </>
        }
      />

      <div className="glass-card rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama siswa, NIS, NISN, atau kelas..."
              className="w-full pl-9 pr-3 py-2 text-sm glass-input rounded-xl focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl">
              {([
                ['per-kelas', 'Per Kelas'],
                ['tabel', 'Semua Tabel'],
              ] as const).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === mode
                      ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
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
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <select
              value={filterGender}
              onChange={(e) => {
                setFilterGender(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75"
            >
              <option value="ALL">Semua JK</option>
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title="Belum ada data siswa"
            description="Tambahkan peserta didik satu per satu atau impor massal menggunakan file Excel sesuai template."
            action={
              isGuruBK && (
                <button onClick={openCreate} className={btnPrimaryClass}>
                  <Plus className="w-4 h-4" />
                  Tambah Siswa Pertama
                </button>
              )
            }
          />
        ) : viewMode === 'per-kelas' ? (
          <div className="p-4 space-y-5 bg-white/20">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 px-1">
              <span>
                Menampilkan <strong className="text-slate-900 dark:text-white tabular-nums">{filtered.length}</strong> siswa dalam{' '}
                <strong className="text-slate-900 dark:text-white tabular-nums">{groupedByClass.length}</strong> kelas.
              </span>
              <button
                type="button"
                onClick={() => setSortAsc((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200 hover:text-navy-900 dark:hover:text-white cursor-pointer"
              >
                Urut Nama {sortAsc ? 'A–Z' : 'Z–A'} <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
            {groupedByClass.map((group) => (
              <section
                key={group.kelas}
                className="glass-card rounded-2xl overflow-hidden"
              >
                <div className="px-4 py-3 bg-gradient-to-r from-navy-900/90 to-brand-900/85 backdrop-blur-md text-white flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Kelas {group.kelas}</h3>
                    <p className="text-[11px] text-neutral-300 tabular-nums">
                      Total: {group.items.length} siswa · Laki-laki: {group.laki} · Perempuan: {group.perempuan}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExportClassPDF(group.kelas, group.items)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    PDF Kelas {group.kelas}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                      <tr>
                        <th className="px-4 py-2.5 w-12">No</th>
                        <th className="px-4 py-2.5">NIS / NISN</th>
                        <th className="px-4 py-2.5">Nama Lengkap</th>
                        <th className="px-4 py-2.5">JK</th>
                        <th className="px-4 py-2.5">Orang Tua / Wali</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                      {group.items.map((s, idx) => (
                        <tr key={s.id} className="hover:bg-white/55 dark:hover:bg-white/10 transition-colors">
                          <td className="px-4 py-2 text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                          <td className="px-4 py-2 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            <div>{s.nis || '-'}</div>
                            <div className="text-slate-400 dark:text-slate-400">{s.nisn || '-'}</div>
                          </td>
                          <td className="px-4 py-2 font-medium text-slate-900 dark:text-white">{s.namaLengkap}</td>
                          <td className="px-4 py-2 text-slate-700 dark:text-slate-200">{s.jenisKelamin}</td>
                          <td className="px-4 py-2 text-xs text-slate-600 dark:text-slate-300">
                            <div className="truncate max-w-[200px]">{s.namaOrangTua || '-'}</div>
                            <div className="font-mono text-slate-400 dark:text-slate-400">{s.hpOrangTua || '-'}</div>
                          </td>
                          <td className="px-4 py-2">
                            <StatusLabel label={s.status} tone={getStatusTone(s.status)} />
                          </td>
                          <td className="px-4 py-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => setDetailStudent(s)}
                                title="Profil detail"
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onNavigate('riwayat-siswa', { studentId: s.id })}
                                title="Riwayat terpadu siswa"
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                              >
                                <History className="w-4 h-4" />
                              </button>
                              {isGuruBK && (
                                <>
                                  <button
                                    onClick={() => openEdit(s)}
                                    title="Edit siswa"
                                    className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteTarget(s)}
                                    title="Hapus siswa"
                                    className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"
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
              </section>
            ))}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3 w-12">No</th>
                    <th className="px-4 py-3">NIS / NISN</th>
                    <th className="px-4 py-3">
                      <button
                        onClick={() => setSortAsc((v) => !v)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Nama Lengkap <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3">JK</th>
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3">Orang Tua / Wali</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {paginated.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-white/55 dark:hover:bg-white/10 transition-colors">
                      <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 tabular-nums">
                        {(page - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        <div>{s.nis || '-'}</div>
                        <div className="text-slate-400 dark:text-slate-400">{s.nisn || '-'}</div>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{s.namaLengkap}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{s.jenisKelamin}</td>
                      <td className="px-4 py-2.5 text-slate-800 dark:text-slate-100 whitespace-nowrap">{s.kelas}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <div className="truncate max-w-[180px]">{s.namaOrangTua || '-'}</div>
                        <div className="font-mono text-slate-400 dark:text-slate-400">{s.hpOrangTua || '-'}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusLabel label={s.status} tone={getStatusTone(s.status)} />
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setDetailStudent(s)}
                            title="Profil detail"
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onNavigate('riwayat-siswa', { studentId: s.id })}
                            title="Riwayat terpadu siswa"
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                          >
                            <History className="w-4 h-4" />
                          </button>
                          {isGuruBK && (
                            <>
                              <button
                                onClick={() => openEdit(s)}
                                title="Edit siswa"
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(s)}
                                title="Hapus siswa"
                                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"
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

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
        subtitle="Lengkapi identitas peserta didik secara akurat."
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" form="student-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="NIS" />
            <input
              type="text"
              value={form.nis || ''}
              onChange={(e) => setForm({ ...form, nis: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="NISN" />
            <input
              type="text"
              value={form.nisn || ''}
              onChange={(e) => setForm({ ...form, nisn: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Nama Lengkap" required />
            <input
              type="text"
              required
              value={form.namaLengkap}
              onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Jenis Kelamin" required />
            <select
              value={form.jenisKelamin}
              onChange={(e) => setForm({ ...form, jenisKelamin: e.target.value as 'L' | 'P' })}
              className={inputClass}
            >
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
          </div>
          <div>
            <FieldLabel label="Kelas" required />
            <input
              list="kelas-options-list"
              required
              value={form.kelas}
              onChange={(e) => setForm({ ...form, kelas: e.target.value })}
              placeholder="Contoh: VII-A"
              className={inputClass}
            />
            <datalist id="kelas-options-list">
              {classOptions.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          </div>
          <div>
            <FieldLabel label="Tempat Lahir" />
            <input
              type="text"
              value={form.tempatLahir || ''}
              onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Tanggal Lahir" />
            <input
              type="date"
              value={form.tanggalLahir || ''}
              onChange={(e) => setForm({ ...form, tanggalLahir: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Alamat" />
            <textarea
              rows={2}
              value={form.alamat || ''}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Nama Orang Tua / Wali" />
            <input
              type="text"
              value={form.namaOrangTua || ''}
              onChange={(e) => setForm({ ...form, namaOrangTua: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Nomor HP Orang Tua" />
            <input
              type="text"
              value={form.hpOrangTua || ''}
              onChange={(e) => setForm({ ...form, hpOrangTua: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="Tahun Pelajaran" required />
            <input
              type="text"
              required
              value={form.tahunPelajaran}
              onChange={(e) => setForm({ ...form, tahunPelajaran: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="Status Siswa" required />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Student['status'] })}
              className={inputClass}
            >
              <option value="Aktif">Aktif</option>
              <option value="Pindah">Pindah</option>
              <option value="Lulus">Lulus</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Catatan / Data Tambahan (Agama, Orang Tua, Asal Sekolah)" />
            <textarea
              rows={2}
              value={form.catatanUmum || ''}
              onChange={(e) => setForm({ ...form, catatanUmum: e.target.value })}
              placeholder="Agama, pekerjaan orang tua, sekolah asal, anak ke-, dll."
              className={inputClass}
            />
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailStudent)}
        onClose={() => setDetailStudent(null)}
        title={detailStudent?.namaLengkap || 'Detail Siswa'}
        subtitle={`Kelas ${detailStudent?.kelas} · TP ${detailStudent?.tahunPelajaran}`}
        maxWidth="lg"
        footer={
          detailStudent && (
            <>
              <button
                onClick={() => {
                  const id = detailStudent.id;
                  setDetailStudent(null);
                  onNavigate('riwayat-siswa', { studentId: id });
                }}
                className={btnPrimaryClass}
              >
                <History className="w-4 h-4" />
                Buka Riwayat Siswa
              </button>
              <button onClick={() => setDetailStudent(null)} className={btnSecondaryClass}>
                Tutup
              </button>
            </>
          )
        }
      >
        {detailStudent && (
          <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            {[
              ['NIS', detailStudent.nis || '-'],
              ['NISN', detailStudent.nisn || '-'],
              ['Jenis Kelamin', detailStudent.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'],
              ['Kelas / Tingkat', `${detailStudent.kelas} (${detailStudent.tingkat})`],
              ['Tempat, Tgl Lahir', `${detailStudent.tempatLahir || '-'}, ${formatTanggalIndo(detailStudent.tanggalLahir)}`],
              ['Status', detailStudent.status],
              ['Nama Orang Tua/Wali', detailStudent.namaOrangTua || '-'],
              ['No. HP Orang Tua', detailStudent.hpOrangTua || '-'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="font-medium text-slate-900 dark:text-white mt-0.5">{v}</dd>
              </div>
            ))}
            <div className="col-span-2">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Alamat</dt>
              <dd className="font-medium text-slate-900 dark:text-white mt-0.5">{detailStudent.alamat || '-'}</dd>
            </div>
            {detailStudent.catatanUmum && (
              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-white/10">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Data Tambahan (Agama, Orang Tua, Asal Sekolah)</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed">{detailStudent.catatanUmum}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Siswa"
        message={`Anda yakin ingin menghapus data "${deleteTarget?.namaLengkap}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmReplaceOpen}
        title="Hapus Data Lama & Muat 250 Siswa"
        message={`Ini akan menghapus ${oldStudentCount} data siswa lama dan ${oldClassCount} kelas lama, lalu memastikan seluruh 250 siswa (VIII-1 s.d. IX-3) tersimpan di database. Lanjutkan?`}
        confirmLabel="Ya, Bersihkan & Muat"
        onConfirm={handleReplaceWithSeed250}
        onCancel={() => setConfirmReplaceOpen(false)}
      />
    </div>
  );
};
