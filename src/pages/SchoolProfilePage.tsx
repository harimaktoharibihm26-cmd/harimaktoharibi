import React, { useEffect, useState } from 'react';
import { Save, Upload, RotateCcw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { setSingletonRecord, logActivity, truncateString } from '../lib/firebase';
import { DEFAULT_LOGO_PATH, type SchoolProfile, type SemesterType } from '../types/models';
import {
  FieldLabel,
  PageHeader,
  SchoolLetterhead,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
} from '../components/UiPrimitives';

export const SchoolProfilePage: React.FC = () => {
  const { schoolProfile, appSettings, isGuruBK, isSuperAdmin, profile, role, refreshConfig } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState<SchoolProfile>(schoolProfile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(schoolProfile);
  }, [schoolProfile]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File logo harus berupa gambar (PNG/JPG).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/png');
          if (compressed.length > 190000) {
            const jpg = canvas.toDataURL('image/jpeg', 0.8);
            setForm((f) => ({ ...f, logoUrl: jpg }));
          } else {
            setForm((f) => ({ ...f, logoUrl: compressed }));
          }
          showToast('Logo diperbarui. Jangan lupa klik Simpan Profil.', 'info');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGuruBK) {
      showToast('Hanya Guru BK atau Super Admin yang dapat mengubah profil sekolah.', 'error');
      return;
    }
    setSaving(true);
    try {
      await setSingletonRecord('school_profile', 'main', {
        namaSekolah: truncateString(form.namaSekolah, 150),
        npsn: truncateString(form.npsn, 20),
        alamat: truncateString(form.alamat, 250),
        kelurahan: truncateString(form.kelurahan, 100),
        kecamatan: truncateString(form.kecamatan, 100),
        kota: truncateString(form.kota, 100),
        provinsi: truncateString(form.provinsi, 100),
        kodePos: truncateString(form.kodePos, 15),
        telepon: truncateString(form.telepon, 30),
        email: truncateString(form.email, 120),
        website: truncateString(form.website, 150),
        kepalaSekolah: truncateString(form.kepalaSekolah, 120),
        nipKepalaSekolah: truncateString(form.nipKepalaSekolah, 40),
        namaGuruBk: truncateString(form.namaGuruBk, 120),
        nipGuruBk: truncateString(form.nipGuruBk, 40),
        tahunPelajaran: truncateString(form.tahunPelajaran, 20),
        semester: form.semester,
        logoUrl: form.logoUrl ? form.logoUrl.slice(0, 200000) : DEFAULT_LOGO_PATH,
      });
      if (isSuperAdmin) {
        await setSingletonRecord('app_settings', 'main', {
          tahunPelajaranAktif: truncateString(form.tahunPelajaran, 20),
          semesterAktif: form.semester,
          prefixSurat: truncateString(appSettings.prefixSurat, 40),
          prefixKasus: truncateString(appSettings.prefixKasus, 20),
          notifikasiHariTindakLanjut: Number(appSettings.notifikasiHariTindakLanjut) || 3,
        });
      }
      await logActivity(
        'Perbarui Profil Sekolah',
        'Profil Sekolah',
        `Memperbarui identitas ${form.namaSekolah} (TP ${form.tahunPelajaran} ${form.semester})`,
        profile?.nama,
        role
      );
      await refreshConfig();
      showToast('Profil sekolah berhasil disimpan dan diterapkan ke seluruh dokumen.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan profil sekolah.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Profil Sekolah"
        description="Identitas resmi sekolah yang otomatis digunakan pada kop surat, RPL BK, formulir, dan laporan cetak."
      />

      {/* Live Preview Kop Surat */}
      <div className="glass-card rounded-2xl p-6 mb-6">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
          Pratinjau Kop Surat Resmi Dokumen A4
        </p>
        <SchoolLetterhead school={form} />
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-neutral-200 dark:border-white/15">
          <div className="w-20 h-20 rounded-md border border-neutral-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 p-2 flex items-center justify-center shrink-0">
            <img
              src={form.logoUrl || DEFAULT_LOGO_PATH}
              alt="Logo Sekolah"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = DEFAULT_LOGO_PATH;
              }}
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Logo Sekolah</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Unggah logo resmi sekolah (PNG/JPG). Gambar akan diperkecil otomatis agar ringan di database.
            </p>
            {isGuruBK && (
              <div className="flex flex-wrap gap-2">
                <label className={`${btnSecondaryClass} cursor-pointer`}>
                  <Upload className="w-4 h-4" />
                  Ganti Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, logoUrl: DEFAULT_LOGO_PATH }))}
                  className={btnSecondaryClass}
                >
                  <RotateCcw className="w-4 h-4" />
                  Logo Bawaan
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <FieldLabel label="Nama Sekolah" required />
            <input
              type="text"
              required
              disabled={!isGuruBK}
              value={form.namaSekolah}
              onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="NPSN" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.npsn}
              onChange={(e) => setForm({ ...form, npsn: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <FieldLabel label="Alamat Lengkap" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.alamat}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kelurahan" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.kelurahan}
              onChange={(e) => setForm({ ...form, kelurahan: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kecamatan" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.kecamatan}
              onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kota / Kabupaten" required />
            <input
              type="text"
              required
              disabled={!isGuruBK}
              value={form.kota}
              onChange={(e) => setForm({ ...form, kota: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Provinsi" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.provinsi}
              onChange={(e) => setForm({ ...form, provinsi: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kode Pos" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.kodePos}
              onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="Telepon" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Email Sekolah" />
            <input
              type="email"
              disabled={!isGuruBK}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Website" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Tahun Pelajaran Aktif" required />
            <input
              type="text"
              required
              disabled={!isGuruBK}
              value={form.tahunPelajaran}
              onChange={(e) => setForm({ ...form, tahunPelajaran: e.target.value })}
              placeholder="2026/2027"
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="Semester Aktif" required />
            <select
              disabled={!isGuruBK}
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value as SemesterType })}
              className={inputClass}
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
          <div>
            <FieldLabel label="Nama Kepala Sekolah" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.kepalaSekolah}
              onChange={(e) => setForm({ ...form, kepalaSekolah: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="NIP Kepala Sekolah" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.nipKepalaSekolah}
              onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel label="Nama Guru BK Pengelola" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.namaGuruBk}
              onChange={(e) => setForm({ ...form, namaGuruBk: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="NIP Guru BK" />
            <input
              type="text"
              disabled={!isGuruBK}
              value={form.nipGuruBk}
              onChange={(e) => setForm({ ...form, nipGuruBk: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>

        {isGuruBK && (
          <div className="flex justify-end pt-4 border-t border-neutral-200 dark:border-white/15">
            <button type="submit" disabled={saving} className={btnPrimaryClass}>
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Profil Sekolah'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
