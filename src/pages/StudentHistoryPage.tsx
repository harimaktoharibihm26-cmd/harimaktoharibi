import React, { useEffect, useMemo, useState } from 'react';
import { Plus, History, Lock, Trash2, Printer } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString } from '../lib/firebase';
import { exportDocumentBlocksToPDF, formatTanggalIndo, todayISO } from '../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  StatusLabel,
  btnPrimaryClass,
  btnSecondaryClass,
  getStatusTone,
  inputClass,
} from '../components/UiPrimitives';

interface StudentHistoryPageProps {
  initialStudentId?: string;
}

export const StudentHistoryPage: React.FC<StudentHistoryPageProps> = ({ initialStudentId }) => {
  const { schoolProfile, isGuruBK, canViewConfidential, profile, role } = useAuth();
  const { students, services, cases, followups, letters, history, refreshCollection } = useData();
  const { showToast } = useToast();

  const [selectedId, setSelectedId] = useState(initialStudentId || '');
  const [noteModal, setNoteModal] = useState(false);
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null);
  const [noteForm, setNoteForm] = useState({
    tanggal: todayISO(),
    kategori: 'Perkembangan Umum',
    judul: '',
    catatan: '',
    isConfidential: false,
  });

  useEffect(() => {
    if (initialStudentId) setSelectedId(initialStudentId);
    else if (!selectedId && students.length > 0) setSelectedId(students[0].id);
  }, [initialStudentId, students, selectedId]);

  const student = useMemo(() => students.find((s) => s.id === selectedId) || null, [students, selectedId]);

  const linkedServices = useMemo(
    () =>
      student
        ? services.filter((sv) => sv.studentId === student.id || sv.namaSasaran.toLowerCase() === student.namaLengkap.toLowerCase())
        : [],
    [services, student]
  );

  const linkedCases = useMemo(
    () =>
      student && canViewConfidential
        ? cases.filter((c) => c.studentId === student.id || c.namaSiswa.toLowerCase() === student.namaLengkap.toLowerCase())
        : [],
    [cases, student, canViewConfidential]
  );

  const linkedFollowups = useMemo(
    () =>
      student && canViewConfidential
        ? followups.filter((f) => f.studentId === student.id || f.namaSiswa.toLowerCase() === student.namaLengkap.toLowerCase())
        : [],
    [followups, student, canViewConfidential]
  );

  const linkedLetters = useMemo(
    () =>
      student
        ? letters.filter((l) => l.studentId === student.id || (l.namaSiswa || '').toLowerCase() === student.namaLengkap.toLowerCase())
        : [],
    [letters, student]
  );

  const linkedNotes = useMemo(
    () => (student ? history.filter((h) => h.studentId === student.id).sort((a, b) => b.tanggal.localeCompare(a.tanggal)) : []),
    [history, student]
  );

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    try {
      await createRecord('student_history', {
        studentId: student.id,
        namaSiswa: truncateString(student.namaLengkap, 140),
        kelas: truncateString(student.kelas, 30),
        tanggal: truncateString(noteForm.tanggal, 20),
        kategori: truncateString(noteForm.kategori, 80),
        judul: truncateString(noteForm.judul, 200),
        catatan: truncateString(noteForm.catatan, 3000),
        isConfidential: noteForm.isConfidential,
      });
      await logActivity('Tambah Catatan Siswa', 'Riwayat Siswa', `${student.namaLengkap} - ${noteForm.judul}`, profile?.nama, role);
      await refreshCollection('history');
      setNoteModal(false);
      setNoteForm({ tanggal: todayISO(), kategori: 'Perkembangan Umum', judul: '', catatan: '', isConfidential: false });
      showToast('Catatan perkembangan siswa disimpan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan catatan.', 'error');
    }
  };

  const handleDeleteNote = async () => {
    if (!deleteNoteId) return;
    try {
      const target = history.find((h) => h.id === deleteNoteId);
      await deleteRecord('student_history', deleteNoteId);
      await logActivity(
        'Hapus Catatan Siswa',
        'Riwayat Siswa',
        target ? `${target.namaSiswa} - ${target.judul}` : deleteNoteId,
        profile?.nama,
        role
      );
      await refreshCollection('history');
      showToast('Catatan dihapus.', 'success');
      setDeleteNoteId(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus catatan.', 'error');
    }
  };

  const handlePrint = () => {
    if (!student) return;
    const sections = [
      {
        heading: `A. Riwayat Layanan BK (${linkedServices.length})`,
        content:
          linkedServices.length === 0
            ? 'Belum ada catatan layanan BK.'
            : linkedServices
                .map((sv) => `- ${formatTanggalIndo(sv.tanggal)} | ${sv.jenisLayanan} (${sv.bidangLayanan}): ${sv.topik}`)
                .join('\n'),
      },
      {
        heading: `B. Catatan Perkembangan (${linkedNotes.length})`,
        content:
          linkedNotes.length === 0
            ? 'Belum ada catatan perkembangan.'
            : linkedNotes
                .map((n) => `- ${formatTanggalIndo(n.tanggal)} | ${n.judul}: ${n.catatan || '-'}`)
                .join('\n'),
      },
      {
        heading: `C. Surat Panggilan / Koordinasi (${linkedLetters.length})`,
        content:
          linkedLetters.length === 0
            ? 'Belum ada surat tercatat.'
            : linkedLetters
                .map((l) => `- ${formatTanggalIndo(l.tanggalSurat)} | ${l.nomorSurat} — ${l.perihal}`)
                .join('\n'),
      },
    ];
    if (canViewConfidential) {
      sections.push({
        heading: `D. Riwayat Kasus (${linkedCases.length}) — RAHASIA`,
        content:
          linkedCases.length === 0
            ? 'Tidak ada catatan kasus.'
            : linkedCases
                .map((c) => `- ${c.nomorKasus} (${formatTanggalIndo(c.tanggalKejadian)}) | ${c.kategori} | Status: ${c.status}`)
                .join('\n'),
      });
      sections.push({
        heading: `E. Riwayat Tindak Lanjut (${linkedFollowups.length}) — RAHASIA`,
        content:
          linkedFollowups.length === 0
            ? 'Tidak ada catatan tindak lanjut.'
            : linkedFollowups
                .map((f) => `- Target ${formatTanggalIndo(f.tanggalRencana)} | ${f.rencana} | Status: ${f.status}`)
                .join('\n'),
      });
    }
    exportDocumentBlocksToPDF({
      school: schoolProfile,
      title: 'Riwayat Terpadu Peserta Didik',
      subtitle: `${student.namaLengkap} · Kelas ${student.kelas}`,
      metaRows: [
        { label: 'Nama Lengkap', value: student.namaLengkap },
        { label: 'NIS / NISN', value: `${student.nis || '-'} / ${student.nisn || '-'}` },
        { label: 'Kelas', value: `${student.kelas} (TP ${student.tahunPelajaran})` },
        { label: 'Orang Tua / Wali', value: `${student.namaOrangTua || '-'} (${student.hpOrangTua || '-'})` },
      ],
      sections,
      fileName: `Riwayat_${student.namaLengkap.replace(/\s+/g, '_')}.pdf`,
    });
  };

  return (
    <div>
      <PageHeader
        title="Riwayat Siswa Terintegrasi"
        description="Rekam jejak layanan BK, konseling, kasus, tindak lanjut, surat, dan catatan perkembangan setiap siswa."
        actions={
          student && (
            <>
              <button onClick={handlePrint} className={btnSecondaryClass}>
                <Printer className="w-4 h-4" />
                Unduh PDF
              </button>
              {isGuruBK && (
                <button onClick={() => setNoteModal(true)} className={btnPrimaryClass}>
                  <Plus className="w-4 h-4" />
                  Tambah Catatan
                </button>
              )}
            </>
          )
        }
      />

      <div className="glass-card rounded-2xl p-4 mb-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">Pilih Peserta Didik:</label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="flex-1 max-w-md px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75"
        >
          <option value="">-- Pilih siswa --</option>
          {students
            .slice()
            .sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap))
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.namaLengkap} ({s.kelas}) — NIS {s.nis || '-'}
              </option>
            ))}
        </select>
      </div>

      {!student ? (
        <div className="glass-card rounded-2xl">
          <EmptyState
            icon={<History className="w-5 h-5" />}
            title="Pilih peserta didik"
            description="Pilih siswa pada daftar di atas untuk menampilkan riwayat layanan dan catatan perkembangan terpadu."
          />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Student Summary */}
          <div className="glass-card rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Nama Peserta Didik</p>
              <p className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">{student.namaLengkap}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                NIS {student.nis || '-'} · NISN {student.nisn || '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kelas & Status</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">Kelas {student.kelas}</p>
              <StatusLabel label={student.status} tone={getStatusTone(student.status)} />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Orang Tua / Wali</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{student.namaOrangTua || '-'}</p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{student.hpOrangTua || '-'}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-slate-50 dark:bg-white/5 rounded-lg p-2">
                <p className="text-lg font-semibold text-navy-900 dark:text-sky-300 tabular-nums">{linkedServices.length}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Layanan</p>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 rounded-lg p-2">
                <p className="text-lg font-semibold text-navy-900 dark:text-sky-300 tabular-nums">
                  {canViewConfidential ? linkedCases.length : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Kasus</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* Services */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Riwayat Layanan & Konseling ({linkedServices.length})
              </h3>
              {linkedServices.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">Belum ada layanan terkait siswa ini.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {linkedServices.map((sv) => (
                    <li key={sv.id} className="py-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-white">{sv.topik}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatTanggalIndo(sv.tanggal)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {sv.jenisLayanan} · {sv.bidangLayanan}
                        {sv.isConfidential ? ' · Rahasia' : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Developmental notes */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Catatan Perkembangan ({linkedNotes.length})
              </h3>
              {linkedNotes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">Belum ada catatan perkembangan.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {linkedNotes.map((n) => (
                    <li key={n.id} className="py-2.5 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                            {n.judul}
                            {n.isConfidential && <Lock className="w-3 h-3 text-amber-600" />}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {formatTanggalIndo(n.tanggal)} · {n.kategori}
                          </p>
                          <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 whitespace-pre-line">{n.catatan}</p>
                        </div>
                        {isGuruBK && (
                          <button
                            onClick={() => setDeleteNoteId(n.id)}
                            className="p-1 text-slate-400 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-300 shrink-0 cursor-pointer"
                            title="Hapus catatan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Cases (confidential) */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                Riwayat Kasus & Tindak Lanjut
              </h3>
              {!canViewConfidential ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                  Informasi kasus bersifat rahasia dan hanya dapat diakses oleh Guru BK & Super Admin.
                </p>
              ) : linkedCases.length === 0 && linkedFollowups.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">Tidak ada catatan kasus maupun tindak lanjut.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {linkedCases.map((c) => (
                    <li key={c.id} className="py-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-white">
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-1.5">{c.nomorKasus}</span>
                          {c.kategori}
                        </span>
                        <StatusLabel label={c.status} tone={getStatusTone(c.status)} />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{formatTanggalIndo(c.tanggalKejadian)}</p>
                    </li>
                  ))}
                  {linkedFollowups.map((f) => (
                    <li key={f.id} className="py-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-800 dark:text-slate-100">{f.rencana}</span>
                        <StatusLabel label={f.status} tone={getStatusTone(f.status)} />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Tindak lanjut · Target {formatTanggalIndo(f.tanggalRencana)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Letters */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Riwayat Surat Panggilan / Koordinasi ({linkedLetters.length})
              </h3>
              {linkedLetters.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">Belum ada surat tercatat.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {linkedLetters.map((l) => (
                    <li key={l.id} className="py-2.5 text-sm">
                      <p className="font-medium text-slate-900 dark:text-white">{l.perihal}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-mono">{l.nomorSurat}</span> · {formatTanggalIndo(l.tanggalSurat)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={noteModal}
        onClose={() => setNoteModal(false)}
        title="Tambah Catatan Perkembangan Siswa"
        subtitle={student?.namaLengkap}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setNoteModal(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" form="note-form" className={btnPrimaryClass}>
              Simpan Catatan
            </button>
          </>
        }
      >
        <form id="note-form" onSubmit={handleAddNote} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Tanggal" required />
              <input
                type="date"
                required
                value={noteForm.tanggal}
                onChange={(e) => setNoteForm({ ...noteForm, tanggal: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Kategori" />
              <input
                type="text"
                value={noteForm.kategori}
                onChange={(e) => setNoteForm({ ...noteForm, kategori: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <FieldLabel label="Judul Catatan" required />
            <input
              type="text"
              required
              value={noteForm.judul}
              onChange={(e) => setNoteForm({ ...noteForm, judul: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Isi Catatan Perkembangan" />
            <textarea
              rows={4}
              value={noteForm.catatan}
              onChange={(e) => setNoteForm({ ...noteForm, catatan: e.target.value })}
              className={inputClass}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={noteForm.isConfidential}
              onChange={(e) => setNoteForm({ ...noteForm, isConfidential: e.target.checked })}
            />
            Tandai sebagai catatan rahasia (hanya Guru BK & Super Admin)
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteNoteId)}
        title="Hapus Catatan Perkembangan"
        message="Anda yakin ingin menghapus catatan perkembangan siswa ini?"
        onConfirm={handleDeleteNote}
        onCancel={() => setDeleteNoteId(null)}
      />
    </div>
  );
};
