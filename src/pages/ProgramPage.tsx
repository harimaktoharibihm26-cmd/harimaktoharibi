import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Printer, CalendarRange, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import {
  BIDANG_LAYANAN_LIST,
  BULAN_GANJIL,
  BULAN_GENAP,
  KOMPONEN_LAYANAN_LIST,
  STATUS_PROGRAM_LIST,
  type BidangLayanan,
  type CounselingProgram,
  type NavSectionId,
  type SemesterType,
} from '../types/models';
import { exportTableToPDF } from '../utils/formatters';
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

interface ProgramPageProps {
  tipe: 'Tahunan' | 'Semester';
  onNavigate?: (section: NavSectionId) => void;
}

export const ProgramPage: React.FC<ProgramPageProps> = ({ tipe, onNavigate }) => {
  const { schoolProfile, isGuruBK, profile, role } = useAuth();
  const { programs, refreshCollection } = useData();
  const { showToast } = useToast();

  const [semesterFilter, setSemesterFilter] = useState<SemesterType>(schoolProfile.semester);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CounselingProgram | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingProgram | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = () => ({
    tipeProgram: tipe,
    tahunPelajaran: schoolProfile.tahunPelajaran,
    semester: (tipe === 'Tahunan' ? 'Tahunan' : semesterFilter) as CounselingProgram['semester'],
    bidangLayanan: 'Pribadi' as BidangLayanan,
    komponenLayanan: KOMPONEN_LAYANAN_LIST[0] as string,
    jenisKegiatan: '',
    dasarPenyusunan: 'Hasil analisis AKPD dan kebutuhan perkembangan peserta didik.',
    analisisKebutuhan: '',
    tujuanProgram: '',
    sasaran: 'Kelas VII - IX',
    bulanPelaksanaan: tipe === 'Semester' ? (semesterFilter === 'Ganjil' ? 'Juli' : 'Januari') : 'Juli - Juni',
    alokasiWaktu: '2 JP',
    indikatorKeberhasilan: '',
    targetKetercapaian: '90%',
    statusPelaksanaan: 'Direncanakan' as CounselingProgram['statusPelaksanaan'],
    evaluasi: '',
  });
  const [form, setForm] = useState(emptyForm());

  const filtered = useMemo(
    () =>
      programs.filter((p) => {
        if (p.tipeProgram !== tipe) return false;
        if (tipe === 'Semester' && p.semester && p.semester !== semesterFilter) return false;
        return true;
      }),
    [programs, tipe, semesterFilter]
  );

  const monthColumns = semesterFilter === 'Ganjil' ? BULAN_GANJIL : BULAN_GENAP;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (p: CounselingProgram) => {
    setEditing(p);
    setForm({
      tipeProgram: p.tipeProgram,
      tahunPelajaran: p.tahunPelajaran,
      semester: p.semester || (tipe === 'Tahunan' ? 'Tahunan' : semesterFilter),
      bidangLayanan: p.bidangLayanan,
      komponenLayanan: p.komponenLayanan || KOMPONEN_LAYANAN_LIST[0],
      jenisKegiatan: p.jenisKegiatan,
      dasarPenyusunan: p.dasarPenyusunan || '',
      analisisKebutuhan: p.analisisKebutuhan || '',
      tujuanProgram: p.tujuanProgram || '',
      sasaran: p.sasaran || '',
      bulanPelaksanaan: p.bulanPelaksanaan || '',
      alokasiWaktu: p.alokasiWaktu || '',
      indikatorKeberhasilan: p.indikatorKeberhasilan || '',
      targetKetercapaian: p.targetKetercapaian || '',
      statusPelaksanaan: p.statusPelaksanaan,
      evaluasi: p.evaluasi || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      tipeProgram: tipe,
      tahunPelajaran: truncateString(form.tahunPelajaran, 20),
      semester: tipe === 'Tahunan' ? 'Tahunan' : (form.semester || semesterFilter),
      bidangLayanan: form.bidangLayanan,
      komponenLayanan: truncateString(form.komponenLayanan, 100),
      jenisKegiatan: truncateString(form.jenisKegiatan, 220),
      dasarPenyusunan: truncateString(form.dasarPenyusunan, 1000),
      analisisKebutuhan: truncateString(form.analisisKebutuhan, 1000),
      tujuanProgram: truncateString(form.tujuanProgram, 1500),
      sasaran: truncateString(form.sasaran, 100),
      bulanPelaksanaan: truncateString(form.bulanPelaksanaan, 120),
      alokasiWaktu: truncateString(form.alokasiWaktu, 60),
      indikatorKeberhasilan: truncateString(form.indikatorKeberhasilan, 1000),
      targetKetercapaian: truncateString(form.targetKetercapaian, 60),
      statusPelaksanaan: form.statusPelaksanaan,
      evaluasi: truncateString(form.evaluasi, 1000),
    };
    try {
      if (editing) {
        await updateRecord('counseling_programs', editing.id, payload);
        await logActivity(`Edit Program ${tipe}`, 'Program Kerja BK', payload.jenisKegiatan, profile?.nama, role);
        showToast('Program kerja berhasil diperbarui.', 'success');
      } else {
        await createRecord('counseling_programs', payload);
        await logActivity(`Tambah Program ${tipe}`, 'Program Kerja BK', payload.jenisKegiatan, profile?.nama, role);
        showToast('Program kerja berhasil ditambahkan.', 'success');
      }
      await refreshCollection('programs');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan program.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_programs', deleteTarget.id);
      await logActivity(`Hapus Program ${tipe}`, 'Program Kerja BK', deleteTarget.jenisKegiatan, profile?.nama, role);
      await refreshCollection('programs');
      showToast('Program kerja dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus.', 'error');
    }
  };

  const handlePrint = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: `Program ${tipe} Bimbingan dan Konseling`,
      subtitle: `Tahun Pelajaran ${schoolProfile.tahunPelajaran}${tipe === 'Semester' ? ` · Semester ${semesterFilter}` : ''}`,
      headers: ['No', 'Bidang', 'Komponen', 'Jenis Kegiatan', 'Sasaran', 'Pelaksanaan', 'Alokasi', 'Target', 'Status'],
      rows: filtered.map((p, i) => [
        i + 1,
        p.bidangLayanan,
        p.komponenLayanan || '-',
        p.jenisKegiatan,
        p.sasaran || '-',
        p.bulanPelaksanaan || '-',
        p.alokasiWaktu || '-',
        p.targetKetercapaian || '-',
        p.statusPelaksanaan,
      ]),
      fileName: `Program_${tipe}_BK_SMPN53.pdf`,
      orientation: 'landscape',
    });
  };

  return (
    <div>
      <PageHeader
        title={tipe === 'Tahunan' ? 'Program Tahunan BK' : 'Program Semester BK'}
        description={
          tipe === 'Tahunan'
            ? 'Rencana strategis layanan BK selama satu tahun pelajaran.'
            : 'Matriks jadwal program layanan BK per bulan pada semester ganjil dan genap.'
        }
        actions={
          <>
            {onNavigate && (
              <button onClick={() => onNavigate('paket-program-bk')} className={btnSecondaryClass}>
                <FileText className="w-4 h-4" />
                Paket PDF (A-01–P-05)
              </button>
            )}
            <button onClick={handlePrint} className={btnSecondaryClass} disabled={filtered.length === 0}>
              <Printer className="w-4 h-4" />
              Cetak PDF
            </button>
            {isGuruBK && (
              <button onClick={openCreate} className={btnPrimaryClass}>
                <Plus className="w-4 h-4" />
                Tambah Program
              </button>
            )}
          </>
        }
      />

      {tipe === 'Semester' && (
        <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl mb-5">
          {(['Ganjil', 'Genap'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSemesterFilter(s)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                semesterFilter === s ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Semester {s}
            </button>
          ))}
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarRange className="w-5 h-5" />}
            title={`Belum ada program ${tipe.toLowerCase()} BK`}
            description="Susun kegiatan layanan BK berdasarkan hasil analisis kebutuhan peserta didik (AKPD)."
            action={isGuruBK && <button onClick={openCreate} className={btnPrimaryClass}><Plus className="w-4 h-4" />Tambah Program Pertama</button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="px-4 py-3">Kegiatan</th>
                  <th className="px-4 py-3">Bidang / Komponen</th>
                  <th className="px-4 py-3">Sasaran</th>
                  {tipe === 'Semester' ? (
                    monthColumns.map((m) => (
                      <th key={m} className="px-2 py-3 text-center">{m.slice(0, 3)}</th>
                    ))
                  ) : (
                    <th className="px-4 py-3">Pelaksanaan</th>
                  )}
                  <th className="px-4 py-3">Status</th>
                  {isGuruBK && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900 dark:text-white">{p.jenisKegiatan}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{p.alokasiWaktu || '-'} · Target {p.targetKetercapaian || '-'}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <div className="font-medium text-slate-800 dark:text-slate-100">{p.bidangLayanan}</div>
                      <div className="text-slate-500 dark:text-slate-400">{p.komponenLayanan || '-'}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">{p.sasaran || '-'}</td>
                    {tipe === 'Semester' ? (
                      monthColumns.map((m) => {
                        const hit = (p.bulanPelaksanaan || '').toLowerCase().includes(m.toLowerCase());
                        return (
                          <td key={m} className="px-2 py-2.5 text-center">
                            {hit ? <span className="inline-block w-3 h-3 rounded-xs bg-navy-900" title={m} /> : <span className="text-slate-200">-</span>}
                          </td>
                        );
                      })
                    ) : (
                      <td className="px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">{p.bulanPelaksanaan || '-'}</td>
                    )}
                    <td className="px-4 py-2.5"><StatusLabel label={p.statusPelaksanaan} tone={getStatusTone(p.statusPelaksanaan)} /></td>
                    {isGuruBK && (
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Program BK' : `Tambah Program ${tipe} BK`}
        maxWidth="2xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="program-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Program'}
            </button>
          </>
        }
      >
        <form id="program-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FieldLabel label="Jenis / Nama Kegiatan" required />
            <input type="text" required value={form.jenisKegiatan} onChange={(e) => setForm({ ...form, jenisKegiatan: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Bidang Layanan" required />
            <select value={form.bidangLayanan} onChange={(e) => setForm({ ...form, bidangLayanan: e.target.value as BidangLayanan })} className={inputClass}>
              {BIDANG_LAYANAN_LIST.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Komponen Layanan" />
            <select value={form.komponenLayanan} onChange={(e) => setForm({ ...form, komponenLayanan: e.target.value })} className={inputClass}>
              {KOMPONEN_LAYANAN_LIST.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Sasaran" />
            <input type="text" value={form.sasaran} onChange={(e) => setForm({ ...form, sasaran: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label={tipe === 'Semester' ? 'Bulan Pelaksanaan' : 'Periode Pelaksanaan'} />
            {tipe === 'Semester' && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {monthColumns.map((m) => {
                  const active = (form.bulanPelaksanaan || '').toLowerCase().includes(m.toLowerCase());
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        const current = (form.bulanPelaksanaan || '')
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        const exists = current.some((c) => c.toLowerCase() === m.toLowerCase());
                        const next = exists
                          ? current.filter((c) => c.toLowerCase() !== m.toLowerCase())
                          : [...current, m];
                        setForm({ ...form, bulanPelaksanaan: next.join(', ') });
                      }}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 border-neutral-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            )}
            <input type="text" value={form.bulanPelaksanaan} onChange={(e) => setForm({ ...form, bulanPelaksanaan: e.target.value })} placeholder={tipe === 'Semester' ? 'Juli, September' : 'Juli - Juni'} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Alokasi Waktu" />
            <input type="text" value={form.alokasiWaktu} onChange={(e) => setForm({ ...form, alokasiWaktu: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Target Ketercapaian" />
            <input type="text" value={form.targetKetercapaian} onChange={(e) => setForm({ ...form, targetKetercapaian: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Tahun Pelajaran" required />
            <input type="text" required value={form.tahunPelajaran} onChange={(e) => setForm({ ...form, tahunPelajaran: e.target.value })} className={`${inputClass} font-mono`} />
          </div>
          <div>
            <FieldLabel label="Status Pelaksanaan" required />
            <select value={form.statusPelaksanaan} onChange={(e) => setForm({ ...form, statusPelaksanaan: e.target.value as CounselingProgram['statusPelaksanaan'] })} className={inputClass}>
              {STATUS_PROGRAM_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Tujuan Program" />
            <textarea rows={2} value={form.tujuanProgram} onChange={(e) => setForm({ ...form, tujuanProgram: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Indikator Keberhasilan" />
            <textarea rows={2} value={form.indikatorKeberhasilan} onChange={(e) => setForm({ ...form, indikatorKeberhasilan: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Evaluasi" />
            <textarea rows={2} value={form.evaluasi} onChange={(e) => setForm({ ...form, evaluasi: e.target.value })} className={inputClass} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Program BK"
        message={`Hapus program "${deleteTarget?.jenisKegiatan}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
