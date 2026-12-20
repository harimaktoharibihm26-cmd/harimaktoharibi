import React, { useMemo, useState } from 'react';
import { Plus, Search, CheckCircle2, Pencil, Trash2, ListChecks, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import { STATUS_TINDAK_LANJUT_LIST, type CaseFollowup } from '../types/models';
import { daysUntil, formatTanggalIndo, todayISO } from '../utils/formatters';
import {
  AccessRestricted,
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

export const FollowupsPage: React.FC = () => {
  const { canViewConfidential, schoolProfile, profile, role } = useAuth();
  const { followups, students, cases, services, refreshCollection } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CaseFollowup | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CaseFollowup | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = () => ({
    studentId: '',
    namaSiswa: '',
    kelas: 'VII-A',
    asalJenis: 'Layanan BK' as CaseFollowup['asalJenis'],
    asalId: '',
    asalLabel: '',
    permasalahan: '',
    rencana: '',
    penanggungJawab: schoolProfile.namaGuruBk || 'Hari Maktoharibi, S.Pd.',
    tanggalRencana: todayISO(),
    tanggalPelaksanaan: '',
    hasil: '',
    status: 'Dijadwalkan' as CaseFollowup['status'],
  });

  const [form, setForm] = useState(emptyForm());

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return followups
      .filter((f) => {
        if (filterStatus !== 'ALL' && f.status !== filterStatus) return false;
        if (!q) return true;
        return (
          f.namaSiswa.toLowerCase().includes(q) ||
          f.rencana.toLowerCase().includes(q) ||
          f.kelas.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.tanggalRencana.localeCompare(b.tanggalRencana));
  }, [followups, search, filterStatus]);

  const urgentCount = useMemo(
    () => followups.filter((f) => f.status !== 'Selesai' && daysUntil(f.tanggalRencana) <= 3).length,
    [followups]
  );

  if (!canViewConfidential) {
    return (
      <div>
        <PageHeader title="Tindak Lanjut" />
        <AccessRestricted />
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (f: CaseFollowup) => {
    setEditing(f);
    setForm({
      studentId: f.studentId || '',
      namaSiswa: f.namaSiswa,
      kelas: f.kelas,
      asalJenis: f.asalJenis,
      asalId: f.asalId || '',
      asalLabel: f.asalLabel || '',
      permasalahan: f.permasalahan || '',
      rencana: f.rencana,
      penanggungJawab: f.penanggungJawab || '',
      tanggalRencana: f.tanggalRencana,
      tanggalPelaksanaan: f.tanggalPelaksanaan || '',
      hasil: f.hasil || '',
      status: f.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      studentId: truncateString(form.studentId, 128),
      namaSiswa: truncateString(form.namaSiswa, 140),
      kelas: truncateString(form.kelas, 30),
      asalJenis: form.asalJenis,
      asalId: truncateString(form.asalId, 128),
      asalLabel: truncateString(form.asalLabel, 200),
      permasalahan: truncateString(form.permasalahan, 1500),
      rencana: truncateString(form.rencana, 2000),
      penanggungJawab: truncateString(form.penanggungJawab, 120),
      tanggalRencana: truncateString(form.tanggalRencana, 20),
      tanggalPelaksanaan: truncateString(form.tanggalPelaksanaan, 20),
      hasil: truncateString(form.hasil, 2000),
      status: form.status,
    };
    try {
      if (editing) {
        await updateRecord('case_followups', editing.id, payload);
        await logActivity('Edit Tindak Lanjut', 'Tindak Lanjut', `${payload.namaSiswa}: ${payload.rencana}`, profile?.nama, role);
        showToast('Tindak lanjut diperbarui.', 'success');
      } else {
        await createRecord('case_followups', payload);
        await logActivity('Tambah Tindak Lanjut', 'Tindak Lanjut', `${payload.namaSiswa}: ${payload.rencana}`, profile?.nama, role);
        showToast('Tindak lanjut berhasil ditambahkan.', 'success');
      }
      await refreshCollection('followups');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan tindak lanjut.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const markComplete = async (f: CaseFollowup) => {
    try {
      await updateRecord('case_followups', f.id, {
        status: 'Selesai',
        tanggalPelaksanaan: f.tanggalPelaksanaan || todayISO(),
      });
      await logActivity('Selesaikan Tindak Lanjut', 'Tindak Lanjut', `${f.namaSiswa}: ${f.rencana}`, profile?.nama, role);
      await refreshCollection('followups');
      showToast('Tindak lanjut ditandai selesai.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui status.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('case_followups', deleteTarget.id);
      await logActivity('Hapus Tindak Lanjut', 'Tindak Lanjut', `${deleteTarget.namaSiswa}: ${deleteTarget.rencana}`, profile?.nama, role);
      await refreshCollection('followups');
      showToast('Tindak lanjut dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Tindak Lanjut"
        description="Pemantauan rencana tindak lanjut layanan BK dan penanganan kasus beserta pengingat jadwal."
        actions={
          <button onClick={openCreate} className={btnPrimaryClass}>
            <Plus className="w-4 h-4" />
            Tambah Tindak Lanjut
          </button>
        }
      />

      {urgentCount > 0 && (
        <div className="mb-4 px-4 py-3 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/30 rounded-md flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-100">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300" />
          <span>
            Terdapat <strong>{urgentCount}</strong> tindak lanjut yang terlambat atau mendekati target
            pelaksanaan (≤ 3 hari ke depan).
          </span>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari siswa, kelas, atau rencana tindak lanjut..."
              className="w-full pl-9 pr-3 py-2 text-sm glass-input rounded-xl focus:outline-none"
            />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
            <option value="ALL">Semua Status</option>
            {STATUS_TINDAK_LANJUT_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<ListChecks className="w-5 h-5" />}
            title="Belum ada tindak lanjut"
            description="Tambahkan rencana tindak lanjut dari layanan BK atau penanganan kasus agar tidak ada siswa yang terlewat."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="px-4 py-3">Siswa / Kelas</th>
                  <th className="px-4 py-3">Asal</th>
                  <th className="px-4 py-3">Rencana Tindak Lanjut</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {filtered.map((f) => {
                  const diff = daysUntil(f.tanggalRencana);
                  const overdue = f.status !== 'Selesai' && diff < 0;
                  return (
                    <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-slate-900 dark:text-white">{f.namaSiswa}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{f.kelas}</div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <div>{f.asalJenis}</div>
                        {f.asalLabel && <div className="text-slate-400 dark:text-slate-400 truncate max-w-[140px]">{f.asalLabel}</div>}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 max-w-xs">{f.rencana}</td>
                      <td className="px-4 py-2.5 text-xs whitespace-nowrap tabular-nums">
                        <div className={overdue ? 'text-red-700 dark:text-red-300 font-semibold' : 'text-slate-700 dark:text-slate-200'}>
                          {formatTanggalIndo(f.tanggalRencana)}
                        </div>
                        {overdue && <div className="text-[11px] text-red-600">Terlambat {Math.abs(diff)} hr</div>}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusLabel label={f.status} tone={getStatusTone(f.status)} />
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {f.status !== 'Selesai' && (
                            <button
                              onClick={() => markComplete(f)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md cursor-pointer"
                              title="Tandai selesai"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => openEdit(f)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer" title="Edit"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteTarget(f)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Tindak Lanjut' : 'Tambah Tindak Lanjut'}
        maxWidth="2xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="followup-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="followup-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Pilih Siswa" />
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
            <FieldLabel label="Asal Tindak Lanjut" required />
            <select value={form.asalJenis} onChange={(e) => setForm({ ...form, asalJenis: e.target.value as CaseFollowup['asalJenis'] })} className={inputClass}>
              <option value="Layanan BK">Layanan BK</option>
              <option value="Kasus">Kasus</option>
            </select>
          </div>
          <div>
            <FieldLabel label="Referensi (Opsional)" />
            <select
              value={form.asalId}
              onChange={(e) => {
                const label =
                  form.asalJenis === 'Kasus'
                    ? cases.find((c) => c.id === e.target.value)?.nomorKasus || ''
                    : services.find((sv) => sv.id === e.target.value)?.topik || '';
                setForm({ ...form, asalId: e.target.value, asalLabel: label });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih referensi --</option>
              {form.asalJenis === 'Kasus'
                ? cases.map((c) => <option key={c.id} value={c.id}>{c.nomorKasus} - {c.namaSiswa}</option>)
                : services.map((sv) => <option key={sv.id} value={sv.id}>{sv.topik} ({sv.kelas})</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Permasalahan" />
            <textarea rows={2} value={form.permasalahan} onChange={(e) => setForm({ ...form, permasalahan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Rencana Tindak Lanjut" required />
            <textarea rows={2} required value={form.rencana} onChange={(e) => setForm({ ...form, rencana: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Penanggung Jawab" />
            <input type="text" value={form.penanggungJawab} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Status" required />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CaseFollowup['status'] })} className={inputClass}>
              {STATUS_TINDAK_LANJUT_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Tanggal Rencana" required />
            <input type="date" required value={form.tanggalRencana} onChange={(e) => setForm({ ...form, tanggalRencana: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Tanggal Pelaksanaan" />
            <input type="date" value={form.tanggalPelaksanaan} onChange={(e) => setForm({ ...form, tanggalPelaksanaan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Hasil Tindak Lanjut" />
            <textarea rows={2} value={form.hasil} onChange={(e) => setForm({ ...form, hasil: e.target.value })} className={inputClass} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Tindak Lanjut"
        message={`Hapus tindak lanjut untuk ${deleteTarget?.namaSiswa}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
