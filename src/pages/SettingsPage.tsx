import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Download, Upload, Shield, Users, Layers, History, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import {
  createRecord,
  deleteRecord,
  logActivity,
  setSingletonRecord,
  truncateString,
  updateRecord,
} from '../lib/firebase';
import {
  DEFAULT_LOGO_PATH,
  ROLE_LABELS,
  type AcademicYear,
  type ClassRoom,
  type SemesterType,
  type TingkatKelas,
  type UserAccount,
  type UserInvite,
  type UserRole,
} from '../types/models';
import { formatTimestampIndo } from '../utils/formatters';
import {
  ConfirmDialog,
  FieldLabel,
  Modal,
  PageHeader,
  StatusLabel,
  btnDangerClass,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

export const SettingsPage: React.FC = () => {
  const {
    profile,
    role,
    appSettings,
    schoolProfile,
    isSuperAdmin,
    refreshConfig,
    refreshProfile,
  } = useAuth();
  const {
    users,
    invites,
    classes,
    academicYears,
    activityLogs,
    students,
    services,
    cases,
    followups,
    history,
    rpls,
    programs,
    akpdQuestions,
    akpdResponses,
    akpdAnalyses,
    forms,
    letters,
    reports,
    agendas,
    refreshCollection,
    refreshAll,
  } = useData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'profil' | 'pengguna' | 'akademik' | 'backup' | 'log'>('profil');
  const [myForm, setMyForm] = useState({
    nama: profile?.nama || '',
    nip: profile?.nip || '',
    jabatan: profile?.jabatan || '',
  });
  const [sysForm, setSysForm] = useState(appSettings);

  useEffect(() => {
    setMyForm({
      nama: profile?.nama || '',
      nip: profile?.nip || '',
      jabatan: profile?.jabatan || '',
    });
  }, [profile]);

  useEffect(() => {
    setSysForm(appSettings);
  }, [appSettings]);

  const [classModal, setClassModal] = useState(false);
  const [classForm, setClassForm] = useState({
    namaKelas: '',
    tingkat: 'VII' as TingkatKelas,
    waliKelas: '',
    ruangan: '',
  });

  const [yearModal, setYearModal] = useState(false);
  const [yearForm, setYearForm] = useState({
    nama: '2026/2027',
    semesterAktif: 'Ganjil' as SemesterType,
    isActive: true,
    keterangan: '',
  });

  const [inviteModal, setInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    nama: '',
    role: 'guru_bk' as Exclude<UserRole, 'pending'>,
    assignedClass: '',
    nip: '',
    jabatan: '',
  });

  const [deleteUserTarget, setDeleteUserTarget] = useState<UserAccount | null>(null);
  const [deleteInviteTarget, setDeleteInviteTarget] = useState<UserInvite | null>(null);
  const [deleteClassTarget, setDeleteClassTarget] = useState<ClassRoom | null>(null);
  const [deleteYearTarget, setDeleteYearTarget] = useState<AcademicYear | null>(null);

  const handleSaveMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await updateRecord('users', profile.id, {
        nama: truncateString(myForm.nama, 120),
        nip: truncateString(myForm.nip, 40),
        jabatan: truncateString(myForm.jabatan, 100),
      });
      await logActivity('Ubah Profil Akun', 'Pengaturan Sistem', `${myForm.nama} (${profile.email})`, myForm.nama, role);
      await refreshProfile();
      showToast('Profil akun Anda diperbarui.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui profil.', 'error');
    }
  };

  const handleSaveSystem = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextTahun = truncateString(sysForm.tahunPelajaranAktif, 20);
    const nextSemester = sysForm.semesterAktif;
    try {
      await setSingletonRecord('app_settings', 'main', {
        tahunPelajaranAktif: nextTahun,
        semesterAktif: nextSemester,
        prefixSurat: truncateString(sysForm.prefixSurat, 40),
        prefixKasus: truncateString(sysForm.prefixKasus, 20),
        notifikasiHariTindakLanjut: Number(sysForm.notifikasiHariTindakLanjut) || 3,
      });
      // Keep school_profile period in sync so headers, letters, and reports match.
      await setSingletonRecord('school_profile', 'main', {
        namaSekolah: truncateString(schoolProfile.namaSekolah, 150),
        npsn: truncateString(schoolProfile.npsn, 20),
        alamat: truncateString(schoolProfile.alamat, 250),
        kelurahan: truncateString(schoolProfile.kelurahan, 100),
        kecamatan: truncateString(schoolProfile.kecamatan, 100),
        kota: truncateString(schoolProfile.kota, 100) || 'Kota Bekasi',
        provinsi: truncateString(schoolProfile.provinsi, 100),
        kodePos: truncateString(schoolProfile.kodePos, 15),
        telepon: truncateString(schoolProfile.telepon, 30),
        email: truncateString(schoolProfile.email, 120),
        website: truncateString(schoolProfile.website, 150),
        kepalaSekolah: truncateString(schoolProfile.kepalaSekolah, 120),
        nipKepalaSekolah: truncateString(schoolProfile.nipKepalaSekolah, 40),
        namaGuruBk: truncateString(schoolProfile.namaGuruBk, 120),
        nipGuruBk: truncateString(schoolProfile.nipGuruBk, 40),
        tahunPelajaran: nextTahun,
        semester: nextSemester,
        logoUrl: schoolProfile.logoUrl ? schoolProfile.logoUrl.slice(0, 200000) : DEFAULT_LOGO_PATH,
      });
      await logActivity('Ubah Konfigurasi Sistem', 'Pengaturan Sistem', `TP ${nextTahun} Semester ${nextSemester}`, profile?.nama, role);
      await refreshConfig();
      showToast('Pengaturan sistem berhasil disimpan dan disinkronkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.', 'error');
    }
  };

  const handleUpdateUserRole = async (u: UserAccount, nextRole: UserRole, assignedClass?: string) => {
    try {
      await updateRecord('users', u.id, {
        role: nextRole,
        assignedClass: assignedClass !== undefined ? assignedClass : (u.assignedClass || ''),
      });
      await logActivity('Ubah Hak Akses', 'Pengaturan Sistem', `${u.email} -> ${ROLE_LABELS[nextRole]}`, profile?.nama, role);
      await refreshCollection('users');
      showToast(`Peran ${u.nama} diperbarui menjadi ${ROLE_LABELS[nextRole]}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memperbarui peran.', 'error');
    }
  };

  const handleAddInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRecord('user_invites', {
        email: truncateString(inviteForm.email.toLowerCase(), 150),
        nama: truncateString(inviteForm.nama, 120),
        role: inviteForm.role,
        assignedClass: truncateString(inviteForm.assignedClass, 30),
        nip: truncateString(inviteForm.nip, 40),
        jabatan: truncateString(inviteForm.jabatan, 100),
      });
      await logActivity('Tambah Undangan Staf', 'Pengaturan Sistem', `${inviteForm.email.toLowerCase()} (${ROLE_LABELS[inviteForm.role]})`, profile?.nama, role);
      await refreshCollection('invites');
      setInviteModal(false);
      setInviteForm({ email: '', nama: '', role: 'guru_bk', assignedClass: '', nip: '', jabatan: '' });
      showToast('Undangan staf dicatat.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah undangan.', 'error');
    }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRecord('classes', {
        namaKelas: truncateString(classForm.namaKelas, 30),
        tingkat: classForm.tingkat,
        waliKelas: truncateString(classForm.waliKelas, 120),
        ruangan: truncateString(classForm.ruangan, 40),
        tahunPelajaran: appSettings.tahunPelajaranAktif,
      });
      await logActivity('Tambah Kelas', 'Pengaturan Sistem', `Kelas ${classForm.namaKelas} (${classForm.tingkat})`, profile?.nama, role);
      await refreshCollection('classes');
      setClassModal(false);
      setClassForm({ namaKelas: '', tingkat: 'VII', waliKelas: '', ruangan: '' });
      showToast('Kelas ditambahkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah kelas.', 'error');
    }
  };

  const handleAddYear = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRecord('academic_years', {
        nama: truncateString(yearForm.nama, 20),
        semesterAktif: yearForm.semesterAktif,
        isActive: yearForm.isActive,
        keterangan: truncateString(yearForm.keterangan, 200),
      });
      await logActivity('Tambah Tahun Pelajaran', 'Pengaturan Sistem', `${yearForm.nama} (${yearForm.semesterAktif})`, profile?.nama, role);
      await refreshCollection('academicYears');
      setYearModal(false);
      showToast('Tahun pelajaran ditambahkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah tahun pelajaran.', 'error');
    }
  };

  const handleBackupJson = async () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      school: schoolProfile.namaSekolah || 'SMP Negeri 53 Kota Bekasi',
      collections: {
        classes,
        academicYears,
        students,
        services,
        cases,
        followups,
        history,
        agendas,
        rpls,
        programs,
        akpdQuestions,
        akpdResponses,
        akpdAnalyses,
        forms,
        letters,
        reports,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_SIMBK_SMPN53_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    await logActivity('Unduh Backup JSON', 'Pengaturan Sistem', 'Ekspor cadangan seluruh koleksi utama SIM-BK', profile?.nama, role);
    showToast('File cadangan JSON berhasil diunduh.', 'success');
  };

  const handleRestoreJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isSuperAdmin) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { collections?: Record<string, Record<string, unknown>[]> };
      if (!parsed.collections || typeof parsed.collections !== 'object') {
        showToast('Format file backup tidak valid.', 'error');
        return;
      }
      const restorePlan: Array<{ key: string; coll: string; withTimestamps: 'both' | 'createdOnly' }> = [
        { key: 'classes', coll: 'classes', withTimestamps: 'both' },
        { key: 'academicYears', coll: 'academic_years', withTimestamps: 'both' },
        { key: 'students', coll: 'students', withTimestamps: 'both' },
        { key: 'services', coll: 'counseling_services', withTimestamps: 'both' },
        { key: 'cases', coll: 'counseling_cases', withTimestamps: 'both' },
        { key: 'followups', coll: 'case_followups', withTimestamps: 'both' },
        { key: 'history', coll: 'student_history', withTimestamps: 'both' },
        { key: 'agendas', coll: 'counseling_agendas', withTimestamps: 'both' },
        { key: 'rpls', coll: 'counseling_rpl', withTimestamps: 'both' },
        { key: 'programs', coll: 'counseling_programs', withTimestamps: 'both' },
        { key: 'akpdQuestions', coll: 'akpd_questions', withTimestamps: 'both' },
        { key: 'akpdResponses', coll: 'akpd_responses', withTimestamps: 'createdOnly' },
        { key: 'akpdAnalyses', coll: 'akpd_analysis', withTimestamps: 'createdOnly' },
        { key: 'forms', coll: 'counseling_forms', withTimestamps: 'both' },
        { key: 'letters', coll: 'counseling_letters', withTimestamps: 'both' },
        { key: 'reports', coll: 'counseling_reports', withTimestamps: 'createdOnly' },
      ];
      let count = 0;
      let failed = 0;
      for (const { key, coll, withTimestamps } of restorePlan) {
        const list = parsed.collections[key];
        if (!Array.isArray(list)) continue;
        for (const row of list.slice(0, 100)) {
          if (!row || typeof row !== 'object') continue;
          const { id: _id, createdAt: _ca, updatedAt: _ua, createdBy: _cb, ...rest } = row;
          try {
            await createRecord(coll, rest, { withTimestamps });
            count += 1;
          } catch {
            failed += 1;
          }
        }
      }
      await logActivity(
        'Pulihkan Backup JSON',
        'Pengaturan Sistem',
        `Pemulihan selesai: ${count} berhasil, ${failed} dilewati`,
        profile?.nama,
        role
      );
      await refreshAll();
      if (failed > 0) {
        showToast(`Pemulihan selesai: ${count} ditambahkan, ${failed} gagal/dilewati.`, 'info');
      } else {
        showToast(`Pemulihan selesai: ${count} dokumen ditambahkan kembali.`, 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memulihkan backup.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Pengaturan Sistem"
        description="Profil pengguna, manajemen akun & hak akses (RBAC), kelas, tahun pelajaran, backup database, dan log aktivitas."
      />

      <div className="flex flex-wrap gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl mb-5 w-fit">
        {[
          { id: 'profil', label: 'Profil Saya', icon: <SettingsIcon className="w-3.5 h-3.5" /> },
          ...(isSuperAdmin
            ? [
                { id: 'pengguna', label: 'Akun & Hak Akses', icon: <Users className="w-3.5 h-3.5" /> },
                { id: 'akademik', label: 'Kelas & Tahun', icon: <Layers className="w-3.5 h-3.5" /> },
                { id: 'backup', label: 'Backup & Pemulihan', icon: <Shield className="w-3.5 h-3.5" /> },
                { id: 'log', label: 'Log Aktivitas', icon: <History className="w-3.5 h-3.5" /> },
              ]
            : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === t.id ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profil' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <form onSubmit={handleSaveMyProfile} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Profil Akun Pengguna</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Email: <span className="font-mono text-slate-800 dark:text-slate-100">{profile?.email}</span> · Peran: <strong>{ROLE_LABELS[role]}</strong></p>
            <div>
              <FieldLabel label="Nama Lengkap" required />
              <input type="text" required value={myForm.nama} onChange={(e) => setMyForm({ ...myForm, nama: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="NIP" />
              <input type="text" value={myForm.nip} onChange={(e) => setMyForm({ ...myForm, nip: e.target.value })} className={`${inputClass} font-mono`} />
            </div>
            <div>
              <FieldLabel label="Jabatan" />
              <input type="text" value={myForm.jabatan} onChange={(e) => setMyForm({ ...myForm, jabatan: e.target.value })} className={inputClass} />
            </div>
            <div className="pt-2">
              <button type="submit" className={btnPrimaryClass}><Save className="w-4 h-4" />Simpan Profil</button>
            </div>
          </form>

          {isSuperAdmin && (
            <form onSubmit={handleSaveSystem} className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Konfigurasi Penomoran & Periode</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Tahun Pelajaran Aktif" required />
                  <input type="text" required value={sysForm.tahunPelajaranAktif} onChange={(e) => setSysForm({ ...sysForm, tahunPelajaranAktif: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
                <div>
                  <FieldLabel label="Semester Aktif" required />
                  <select value={sysForm.semesterAktif} onChange={(e) => setSysForm({ ...sysForm, semesterAktif: e.target.value as SemesterType })} className={inputClass}>
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
                <div>
                  <FieldLabel label="Prefix Nomor Surat" />
                  <input type="text" value={sysForm.prefixSurat} onChange={(e) => setSysForm({ ...sysForm, prefixSurat: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
                <div>
                  <FieldLabel label="Prefix Nomor Kasus" />
                  <input type="text" value={sysForm.prefixKasus} onChange={(e) => setSysForm({ ...sysForm, prefixKasus: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" className={btnPrimaryClass}><Save className="w-4 h-4" />Simpan Pengaturan</button>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === 'pengguna' && isSuperAdmin && (
        <div className="space-y-5">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Pengguna Terdaftar ({users.length})</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tetapkan peran (Super Admin, Guru BK, Kepala Sekolah, Wali Kelas) untuk setiap akun Google.</p>
              </div>
              <button onClick={() => setInviteModal(true)} className={btnPrimaryClass}><Plus className="w-4 h-4" />Catat Undangan Staf</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3">Nama & Email</th>
                    <th className="px-4 py-3">Peran Hak Akses</th>
                    <th className="px-4 py-3">Kelas Binaan (Wali Kelas)</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white">{u.nama}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u, e.target.value as UserRole)}
                          className="px-2.5 py-1.5 text-xs border border-neutral-200 dark:border-white/15 rounded-md bg-white dark:bg-slate-900/75"
                        >
                          {(['super_admin', 'guru_bk', 'kepala_sekolah', 'wali_kelas', 'pending'] as UserRole[]).map((rk) => (
                            <option key={rk} value={rk}>{ROLE_LABELS[rk]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          defaultValue={u.assignedClass || ''}
                          onBlur={(e) => {
                            if (e.target.value !== (u.assignedClass || '')) {
                              handleUpdateUserRole(u, u.role, e.target.value);
                            }
                          }}
                          placeholder="Contoh: VII-A"
                          className="px-2.5 py-1.5 text-xs border border-neutral-200 dark:border-white/15 rounded-md w-28"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== profile?.id && (
                          <button onClick={() => setDeleteUserTarget(u)} className="p-1.5 text-slate-400 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-300 rounded-md cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {invites.length > 0 && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Catatan Undangan Staf ({invites.length})</h3>
              <ul className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
                {invites.map((inv) => (
                  <li key={inv.id} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-900 dark:text-white">{inv.nama}</span> · <span className="font-mono text-slate-500 dark:text-slate-400">{inv.email}</span> · {ROLE_LABELS[inv.role]}
                    </div>
                    <button onClick={() => setDeleteInviteTarget(inv)} className="text-red-600 hover:underline cursor-pointer">Hapus</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'akademik' && isSuperAdmin && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Master Kelas ({classes.length})</h2>
              <button onClick={() => setClassModal(true)} className={btnPrimaryClass}><Plus className="w-4 h-4" />Tambah Kelas</button>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-white/10 text-sm">
              {classes.map((c) => (
                <li key={c.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Kelas {c.namaKelas} <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">({c.tingkat})</span></p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{c.waliKelas || '-'} · {c.ruangan || '-'}</p>
                  </div>
                  <button onClick={() => setDeleteClassTarget(c)} className="p-1.5 text-slate-400 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Tahun Pelajaran ({academicYears.length})</h2>
              <button onClick={() => setYearModal(true)} className={btnPrimaryClass}><Plus className="w-4 h-4" />Tambah</button>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-white/10 text-sm">
              {academicYears.map((y) => (
                <li key={y.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-mono font-medium text-slate-900 dark:text-white">{y.nama} · Semester {y.semesterAktif}</p>
                    <StatusLabel label={y.isActive ? 'Aktif' : 'Arsip'} tone={y.isActive ? 'success' : 'neutral'} />
                  </div>
                  <button onClick={() => setDeleteYearTarget(y)} className="p-1.5 text-slate-400 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === 'backup' && isSuperAdmin && (
        <div className="glass-card rounded-2xl p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Cadangan & Pemulihan Database (JSON)</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Unduh seluruh data aktual SIM-BK dalam format JSON sebagai cadangan berkala, atau pulihkan kembali dari file backup yang valid.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleBackupJson} className={btnPrimaryClass}>
              <Download className="w-4 h-4" />
              Unduh Backup JSON
            </button>
            <label className={`${btnDangerClass} cursor-pointer`}>
              <Upload className="w-4 h-4" />
              Pulihkan dari JSON
              <input type="file" accept=".json" onChange={handleRestoreJson} className="hidden" />
            </label>
          </div>
        </div>
      )}

      {tab === 'log' && isSuperAdmin && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-white/15">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Riwayat Aktivitas Pengguna ({activityLogs.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-white/5 font-semibold text-slate-600 dark:text-slate-300 border-b border-neutral-200 dark:border-white/15">
                <tr>
                  <th className="px-4 py-2.5">Waktu</th>
                  <th className="px-4 py-2.5">Pengguna</th>
                  <th className="px-4 py-2.5">Aksi / Modul</th>
                  <th className="px-4 py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {activityLogs
                  .slice()
                  .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
                  .map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">{formatTimestampIndo(log.createdAt)}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-100">{log.userName || '-'} <span className="text-slate-400 dark:text-slate-400 font-normal">({log.userRole})</span></td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{log.action} · {log.module}</td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 truncate max-w-sm">{log.detail || '-'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal open={classModal} onClose={() => setClassModal(false)} title="Tambah Kelas Baru" maxWidth="md" footer={<><button onClick={() => setClassModal(false)} className={btnSecondaryClass}>Batal</button><button type="submit" form="cls-form" className={btnPrimaryClass}>Simpan</button></>}>
        <form id="cls-form" onSubmit={handleAddClass} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><FieldLabel label="Nama Kelas" required /><input required value={classForm.namaKelas} onChange={(e) => setClassForm({ ...classForm, namaKelas: e.target.value })} placeholder="VII-C" className={inputClass} /></div>
            <div><FieldLabel label="Tingkat" required /><select value={classForm.tingkat} onChange={(e) => setClassForm({ ...classForm, tingkat: e.target.value as TingkatKelas })} className={inputClass}><option value="VII">VII</option><option value="VIII">VIII</option><option value="IX">IX</option></select></div>
          </div>
          <div><FieldLabel label="Wali Kelas" /><input value={classForm.waliKelas} onChange={(e) => setClassForm({ ...classForm, waliKelas: e.target.value })} className={inputClass} /></div>
          <div><FieldLabel label="Ruangan" /><input value={classForm.ruangan} onChange={(e) => setClassForm({ ...classForm, ruangan: e.target.value })} className={inputClass} /></div>
        </form>
      </Modal>

      <Modal open={yearModal} onClose={() => setYearModal(false)} title="Tambah Tahun Pelajaran" maxWidth="md" footer={<><button onClick={() => setYearModal(false)} className={btnSecondaryClass}>Batal</button><button type="submit" form="yr-form" className={btnPrimaryClass}>Simpan</button></>}>
        <form id="yr-form" onSubmit={handleAddYear} className="space-y-4">
          <div><FieldLabel label="Tahun Pelajaran" required /><input required value={yearForm.nama} onChange={(e) => setYearForm({ ...yearForm, nama: e.target.value })} className={`${inputClass} font-mono`} /></div>
          <div><FieldLabel label="Semester" required /><select value={yearForm.semesterAktif} onChange={(e) => setYearForm({ ...yearForm, semesterAktif: e.target.value as SemesterType })} className={inputClass}><option value="Ganjil">Ganjil</option><option value="Genap">Genap</option></select></div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200"><input type="checkbox" checked={yearForm.isActive} onChange={(e) => setYearForm({ ...yearForm, isActive: e.target.checked })} />Jadikan aktif</label>
        </form>
      </Modal>

      <Modal open={inviteModal} onClose={() => setInviteModal(false)} title="Catat Undangan Staf" maxWidth="md" footer={<><button onClick={() => setInviteModal(false)} className={btnSecondaryClass}>Batal</button><button type="submit" form="inv-form" className={btnPrimaryClass}>Simpan</button></>}>
        <form id="inv-form" onSubmit={handleAddInvite} className="space-y-3">
          <div><FieldLabel label="Email Google Staf" required /><input type="email" required value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className={inputClass} /></div>
          <div><FieldLabel label="Nama Lengkap" required /><input required value={inviteForm.nama} onChange={(e) => setInviteForm({ ...inviteForm, nama: e.target.value })} className={inputClass} /></div>
          <div><FieldLabel label="Peran" required /><select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as Exclude<UserRole, 'pending'> })} className={inputClass}><option value="guru_bk">Guru BK</option><option value="kepala_sekolah">Kepala Sekolah</option><option value="wali_kelas">Wali Kelas</option><option value="super_admin">Super Admin</option></select></div>
          <div><FieldLabel label="Kelas Binaan (Opsional)" /><input value={inviteForm.assignedClass} onChange={(e) => setInviteForm({ ...inviteForm, assignedClass: e.target.value })} placeholder="VII-A" className={inputClass} /></div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteUserTarget)}
        title="Hapus Akun Pengguna"
        message={`Hapus profil akun ${deleteUserTarget?.email}?`}
        onConfirm={async () => {
          if (!deleteUserTarget) return;
          try {
            await deleteRecord('users', deleteUserTarget.id);
            await logActivity('Hapus Akun', 'Pengaturan Sistem', deleteUserTarget.email, profile?.nama, role);
            await refreshCollection('users');
            setDeleteUserTarget(null);
            showToast('Akun dihapus.', 'success');
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Gagal menghapus akun.', 'error');
          }
        }}
        onCancel={() => setDeleteUserTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteInviteTarget)}
        title="Hapus Undangan Staf"
        message={`Hapus catatan undangan untuk ${deleteInviteTarget?.email}?`}
        onConfirm={async () => {
          if (!deleteInviteTarget) return;
          try {
            await deleteRecord('user_invites', deleteInviteTarget.id);
            await logActivity('Hapus Undangan', 'Pengaturan Sistem', deleteInviteTarget.email, profile?.nama, role);
            await refreshCollection('invites');
            setDeleteInviteTarget(null);
            showToast('Undangan staf dihapus.', 'success');
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Gagal menghapus undangan.', 'error');
          }
        }}
        onCancel={() => setDeleteInviteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteClassTarget)}
        title="Hapus Kelas"
        message={`Hapus master kelas ${deleteClassTarget?.namaKelas}?`}
        onConfirm={async () => {
          if (!deleteClassTarget) return;
          try {
            await deleteRecord('classes', deleteClassTarget.id);
            await logActivity('Hapus Kelas', 'Pengaturan Sistem', `Kelas ${deleteClassTarget.namaKelas}`, profile?.nama, role);
            await refreshCollection('classes');
            setDeleteClassTarget(null);
            showToast('Kelas dihapus.', 'success');
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Gagal menghapus kelas.', 'error');
          }
        }}
        onCancel={() => setDeleteClassTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteYearTarget)}
        title="Hapus Tahun Pelajaran"
        message={`Hapus tahun pelajaran ${deleteYearTarget?.nama} (Semester ${deleteYearTarget?.semesterAktif})?`}
        onConfirm={async () => {
          if (!deleteYearTarget) return;
          try {
            await deleteRecord('academic_years', deleteYearTarget.id);
            await logActivity('Hapus Tahun Pelajaran', 'Pengaturan Sistem', `${deleteYearTarget.nama} ${deleteYearTarget.semesterAktif}`, profile?.nama, role);
            await refreshCollection('academicYears');
            setDeleteYearTarget(null);
            showToast('Tahun pelajaran dihapus.', 'success');
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Gagal menghapus tahun pelajaran.', 'error');
          }
        }}
        onCancel={() => setDeleteYearTarget(null)}
      />
    </div>
  );
};
