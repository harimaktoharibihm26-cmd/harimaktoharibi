import React, { useMemo, useState } from 'react';
import { Plus, Mail, Printer, FileText, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import { JENIS_SURAT_LIST, type CounselingLetter } from '../types/models';
import {
  exportDocumentBlocksToPDF,
  formatTanggalIndo,
  generateNomorSurat,
  todayISO,
} from '../utils/formatters';
import {
  AccessRestricted,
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

export const LettersPage: React.FC = () => {
  const { schoolProfile, appSettings, isGuruBK, isWaliKelas, profile, role } = useAuth();
  const { letters, students, refreshCollection } = useData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [previewLetter, setPreviewLetter] = useState<CounselingLetter | null>(null);
  const [editing, setEditing] = useState<CounselingLetter | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingLetter | null>(null);
  const [saving, setSaving] = useState(false);

  const buildTemplateBody = (
    jenis: string,
    namaSiswa: string,
    kelas: string,
    namaOrtu: string,
    keperluan: string,
    waktu: string,
    tempat: string
  ) => {
    const siswa = namaSiswa || '[Nama Siswa]';
    const kls = kelas || '[Kelas]';
    const ortu = namaOrtu || 'Orang Tua/Wali';
    const kep = keperluan || 'konsultasi perkembangan belajar dan karakter peserta didik';
    if (jenis === 'Surat Panggilan Orang Tua/Wali' || jenis === 'Surat Undangan Konsultasi') {
      return `Dengan hormat,\n\nSehubungan dengan upaya pendampingan dan pembinaan peserta didik di ${schoolProfile.namaSekolah}, kami mengharap kehadiran Bapak/Ibu ${ortu} dari peserta didik:\n\nNama    : ${siswa}\nKelas   : ${kls}\n\nAdapun pertemuan akan dilaksanakan pada:\nHari/Tanggal/Waktu : ${waktu || '[Hari, Tanggal, Pukul]'}\nTempat             : ${tempat || `Ruang BK ${schoolProfile.namaSekolah}`}\nKeperluan          : ${kep}\n\nMengingat pentingnya hal tersebut, kami mengharapkan kehadiran Bapak/Ibu tepat pada waktunya. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.`;
    }
    if (jenis === 'Berita Acara Pertemuan') {
      return `Pada hari ini telah dilaksanakan pertemuan koordinasi bertempat di ${tempat || `Ruang BK ${schoolProfile.namaSekolah}`} pada ${waktu || formatTanggalIndo(todayISO())} terkait peserta didik ${siswa} (Kelas ${kls}).\n\nPokok Pembahasan:\n${kep}\n\nKesepakatan & Tindak Lanjut:\n1. ...\n2. ...\n\nDemikian berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.`;
    }
    return `Dengan hormat,\n\nMelalui surat ini kami menyampaikan informasi koordinasi terkait peserta didik ${siswa} (Kelas ${kls}) sehubungan dengan ${kep}.\n\nMohon dukungan dan kerja sama Bapak/Ibu guna kelancaran pendampingan peserta didik di ${schoolProfile.namaSekolah}.\n\nAtas perhatian dan kerja samanya, kami sampaikan terima kasih.`;
  };

  const emptyForm = (jenis?: string) => {
    const j = jenis || JENIS_SURAT_LIST[0];
    return {
      jenisSurat: j as string,
      nomorSurat: generateNomorSurat(
        appSettings.prefixSurat,
        letters.length,
        letters.map((l) => l.nomorSurat)
      ),
      tanggalSurat: todayISO(),
      studentId: '',
      namaSiswa: '',
      kelas: '',
      namaOrangTua: '',
      tujuanSurat: 'Yth. Orang Tua/Wali Peserta Didik',
      perihal: j,
      keperluan: 'Konsultasi dan pendampingan perkembangan peserta didik',
      waktuPertemuan: '',
      tempatPertemuan: `Ruang BK ${schoolProfile.namaSekolah}`,
      penandatangan: schoolProfile.namaGuruBk || 'Hari Maktoharibi, S.Pd.',
      isiSurat: buildTemplateBody(j, '', '', '', 'konsultasi dan pendampingan peserta didik', '', `Ruang BK ${schoolProfile.namaSekolah}`),
    };
  };

  const [form, setForm] = useState(emptyForm());

  const sorted = useMemo(
    () => letters.slice().sort((a, b) => b.tanggalSurat.localeCompare(a.tanggalSurat)),
    [letters]
  );

  if (isWaliKelas) {
    return (
      <div>
        <PageHeader title="Surat & Koordinasi" />
        <AccessRestricted message="Pengelolaan surat dinas BK dikhususkan bagi Guru BK, Super Admin, dan Kepala Sekolah." />
      </div>
    );
  }

  const openCreate = (jenis?: string) => {
    setEditing(null);
    setForm(emptyForm(jenis));
    setModalOpen(true);
  };

  const openEdit = (l: CounselingLetter) => {
    setEditing(l);
    setForm({
      jenisSurat: l.jenisSurat,
      nomorSurat: l.nomorSurat,
      tanggalSurat: l.tanggalSurat,
      studentId: l.studentId || '',
      namaSiswa: l.namaSiswa || '',
      kelas: l.kelas || '',
      namaOrangTua: l.namaOrangTua || '',
      tujuanSurat: l.tujuanSurat || '',
      perihal: l.perihal,
      keperluan: l.keperluan || '',
      waktuPertemuan: l.waktuPertemuan || '',
      tempatPertemuan: l.tempatPertemuan || '',
      penandatangan: l.penandatangan || schoolProfile.namaGuruBk,
      isiSurat: l.isiSurat || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      jenisSurat: truncateString(form.jenisSurat, 120),
      nomorSurat: truncateString(form.nomorSurat, 80),
      tanggalSurat: truncateString(form.tanggalSurat, 20),
      studentId: truncateString(form.studentId, 128),
      namaSiswa: truncateString(form.namaSiswa, 140),
      kelas: truncateString(form.kelas, 30),
      namaOrangTua: truncateString(form.namaOrangTua, 120),
      tujuanSurat: truncateString(form.tujuanSurat, 200),
      perihal: truncateString(form.perihal, 220),
      keperluan: truncateString(form.keperluan, 500),
      waktuPertemuan: truncateString(form.waktuPertemuan, 100),
      tempatPertemuan: truncateString(form.tempatPertemuan, 150),
      penandatangan: truncateString(form.penandatangan, 120),
      isiSurat: truncateString(form.isiSurat, 6000),
    };
    try {
      if (editing) {
        await updateRecord('counseling_letters', editing.id, payload);
        await logActivity('Edit Surat BK', 'Surat & Koordinasi', `${payload.nomorSurat} - ${payload.perihal}`, profile?.nama, role);
        showToast('Surat berhasil diperbarui.', 'success');
      } else {
        await createRecord('counseling_letters', payload);
        await logActivity('Buat Surat BK', 'Surat & Koordinasi', `${payload.nomorSurat} - ${payload.perihal}`, profile?.nama, role);
        showToast('Surat berhasil dibuat dan disimpan.', 'success');
      }
      await refreshCollection('letters');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan surat.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePdf = (l: CounselingLetter) => {
    exportDocumentBlocksToPDF({
      school: schoolProfile,
      title: l.jenisSurat,
      subtitle: `Nomor: ${l.nomorSurat}`,
      metaRows: [
        { label: 'Nomor Surat', value: l.nomorSurat },
        { label: 'Tanggal', value: formatTanggalIndo(l.tanggalSurat) },
        { label: 'Perihal', value: l.perihal },
        { label: 'Kepada', value: l.tujuanSurat || l.namaOrangTua || '-' },
      ],
      sections: [{ heading: '', content: l.isiSurat || '-' }],
      fileName: `Surat_${l.nomorSurat.replace(/[\/\\]/g, '_')}.pdf`,
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_letters', deleteTarget.id);
      await logActivity('Hapus Surat BK', 'Surat & Koordinasi', `${deleteTarget.nomorSurat} - ${deleteTarget.perihal}`, profile?.nama, role);
      await refreshCollection('letters');
      showToast('Surat dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus surat.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Surat & Koordinasi"
        description="Pembuatan surat panggilan, undangan konsultasi, rujukan, koordinasi, dan berita acara otomatis."
        actions={
          isGuruBK && (
            <button onClick={() => openCreate()} className={btnPrimaryClass}>
              <Plus className="w-4 h-4" />
              Buat Surat Baru
            </button>
          )
        }
      />

      {isGuruBK && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6 no-print">
          {JENIS_SURAT_LIST.map((js) => (
            <button
              key={js}
              onClick={() => openCreate(js)}
              className="text-left p-3 glass-card glass-card-hover rounded-xl text-xs font-medium text-slate-900 dark:text-white cursor-pointer"
            >
              {js}
            </button>
          ))}
        </div>
      )}

      {previewLetter && (
        <div className="mb-6">
          <div className="flex justify-end gap-2 mb-3 no-print">
            <button onClick={() => window.print()} className={btnSecondaryClass}><Printer className="w-4 h-4" />Cetak A4</button>
            <button onClick={() => handlePdf(previewLetter)} className={btnPrimaryClass}><FileText className="w-4 h-4" />Unduh PDF</button>
            <button onClick={() => setPreviewLetter(null)} className={btnSecondaryClass}>Tutup Pratinjau</button>
          </div>
          <div className="bg-white border border-neutral-200 rounded-md p-10 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
            <SchoolLetterhead school={schoolProfile} />
            <div className="flex justify-between text-xs mb-6">
              <div className="space-y-0.5">
                <p>Nomor &nbsp;&nbsp;: <span className="font-mono">{previewLetter.nomorSurat}</span></p>
                <p>Lampiran : -</p>
                <p>Perihal &nbsp;&nbsp;: <strong>{previewLetter.perihal}</strong></p>
              </div>
              <p>{schoolProfile.kota}, {formatTanggalIndo(previewLetter.tanggalSurat)}</p>
            </div>
            <p className="text-xs mb-4">
              Kepada<br />
              <strong>{previewLetter.tujuanSurat || previewLetter.namaOrangTua || '-'}</strong><br />
              di Tempat
            </p>
            <p className="text-xs leading-relaxed whitespace-pre-line text-slate-900">{previewLetter.isiSurat}</p>
            <SchoolSignatureBlock school={schoolProfile} dateLabel={formatTanggalIndo(previewLetter.tanggalSurat)} />
          </div>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden no-print">
        {sorted.length === 0 ? (
          <EmptyState
            icon={<Mail className="w-5 h-5" />}
            title="Belum ada arsip surat"
            description="Pilih salah satu template surat di atas untuk membuat surat resmi berkop sekolah otomatis."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="px-4 py-3">Nomor Surat</th>
                  <th className="px-4 py-3">Jenis / Perihal</th>
                  <th className="px-4 py-3">Siswa / Tujuan</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {sorted.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-4 py-2.5 font-mono text-xs text-navy-900 dark:text-sky-300 whitespace-nowrap">{l.nomorSurat}</td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900 dark:text-white">{l.perihal}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{l.jenisSurat}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">
                      <div>{l.namaSiswa ? `${l.namaSiswa} (${l.kelas})` : '-'}</div>
                      <div className="text-slate-400 dark:text-slate-400">{l.tujuanSurat}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">{formatTanggalIndo(l.tanggalSurat)}</td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button onClick={() => setPreviewLetter(l)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer" title="Pratinjau & Cetak"><Printer className="w-4 h-4" /></button>
                      <button onClick={() => handlePdf(l)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-md cursor-pointer" title="Unduh PDF"><FileText className="w-4 h-4" /></button>
                      {isGuruBK && (
                        <>
                          <button onClick={() => openEdit(l)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer" title="Edit"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteTarget(l)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                        </>
                      )}
                    </td>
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
        title={editing ? 'Edit Surat' : 'Buat Surat Dinas BK'}
        maxWidth="4xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="letter-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Surat'}
            </button>
          </>
        }
      >
        <form id="letter-form" onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Jenis Surat" required />
            <select
              value={form.jenisSurat}
              onChange={(e) => {
                const j = e.target.value;
                setForm({
                  ...form,
                  jenisSurat: j,
                  perihal: j,
                  isiSurat: buildTemplateBody(j, form.namaSiswa, form.kelas, form.namaOrangTua, form.keperluan, form.waktuPertemuan, form.tempatPertemuan),
                });
              }}
              className={inputClass}
            >
              {JENIS_SURAT_LIST.map((js) => <option key={js} value={js}>{js}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Nomor Surat" required />
            <input type="text" required value={form.nomorSurat} onChange={(e) => setForm({ ...form, nomorSurat: e.target.value })} className={`${inputClass} font-mono`} />
          </div>
          <div>
            <FieldLabel label="Tanggal Surat" required />
            <input type="date" required value={form.tanggalSurat} onChange={(e) => setForm({ ...form, tanggalSurat: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Pilih Siswa (Isi Otomatis)" />
            <select
              value={form.studentId}
              onChange={(e) => {
                const st = students.find((s) => s.id === e.target.value);
                const nama = st?.namaLengkap || '';
                const kls = st?.kelas || '';
                const ortu = st?.namaOrangTua || '';
                setForm({
                  ...form,
                  studentId: e.target.value,
                  namaSiswa: nama,
                  kelas: kls,
                  namaOrangTua: ortu,
                  tujuanSurat: ortu ? `Yth. Bapak/Ibu ${ortu}` : form.tujuanSurat,
                  isiSurat: buildTemplateBody(form.jenisSurat, nama, kls, ortu, form.keperluan, form.waktuPertemuan, form.tempatPertemuan),
                });
              }}
              className={inputClass}
            >
              <option value="">-- Pilih siswa --</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.namaLengkap} ({s.kelas})</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Tujuan Surat (Kepada)" />
            <input type="text" value={form.tujuanSurat} onChange={(e) => setForm({ ...form, tujuanSurat: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Perihal" required />
            <input type="text" required value={form.perihal} onChange={(e) => setForm({ ...form, perihal: e.target.value })} className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Waktu Pertemuan" />
            <input type="text" value={form.waktuPertemuan} onChange={(e) => setForm({ ...form, waktuPertemuan: e.target.value })} placeholder="Senin, 12 Januari 2027 pukul 09.00 WIB" className={inputClass} />
          </div>
          <div>
            <FieldLabel label="Tempat Pertemuan" />
            <input type="text" value={form.tempatPertemuan} onChange={(e) => setForm({ ...form, tempatPertemuan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel label="Keperluan" />
            <input type="text" value={form.keperluan} onChange={(e) => setForm({ ...form, keperluan: e.target.value })} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Isi Surat (Dapat Diedit)</label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    isiSurat: buildTemplateBody(form.jenisSurat, form.namaSiswa, form.kelas, form.namaOrangTua, form.keperluan, form.waktuPertemuan, form.tempatPertemuan),
                  })
                }
                className="text-xs text-brand-700 dark:text-sky-300 hover:underline cursor-pointer"
              >
                Perbarui dari Template
              </button>
            </div>
            <textarea rows={9} value={form.isiSurat} onChange={(e) => setForm({ ...form, isiSurat: e.target.value })} className={`${inputClass} font-sans leading-relaxed`} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Surat"
        message={`Hapus arsip surat nomor ${deleteTarget?.nomorSurat}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
