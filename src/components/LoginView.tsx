import React, { useState } from 'react';
import { ShieldCheck, Lock, LogIn, AlertCircle, BookOpenCheck, Users, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { DEFAULT_LOGO_PATH } from '../types/models';
import { ThemeToggle } from './ThemeToggle';

export const LoginView: React.FC = () => {
  const { signInWithGoogle, authError, schoolProfile } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen glass-canvas grid lg:grid-cols-12 relative overflow-hidden">
      {/* Top-right Theme Mode Toggle */}
      <div className="fixed top-5 right-5 z-30">
        <ThemeToggle compact={false} />
      </div>

      {/* Left Frosted Glass Showcase over the macOS Ventura Wallpaper */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative flex-col justify-between p-10 xl:p-14">
        <div className="inline-flex items-center gap-3.5 px-4 py-3 rounded-2xl glass-card w-fit">
          <div className="w-11 h-11 rounded-xl bg-white/95 p-1.5 shadow-sm shrink-0">
            <img
              src={schoolProfile.logoUrl || DEFAULT_LOGO_PATH}
              alt="Logo Sekolah"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-display text-sm font-semibold tracking-wide leading-none text-slate-900 dark:text-white">
              SIM-BK SMP Negeri 53
            </p>
            <p className="text-xs text-slate-600 dark:text-sky-200 mt-1">Kota Bekasi · Jawa Barat</p>
          </div>
        </div>

        <div className="max-w-xl rounded-3xl glass-card p-8 xl:p-10">
          <h1 className="font-display text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-balance text-slate-900 dark:text-white">
            Sistem Informasi Manajemen Bimbingan dan Konseling
          </h1>
          <p className="text-sm xl:text-base text-slate-700 dark:text-slate-200/90 mt-4 leading-relaxed">
            Platform terpadu untuk administrasi layanan peserta didik, asesmen kebutuhan (AKPD),
            perencanaan RPL Pembelajaran Mendalam, pencatatan kasus rahasia, surat dinas, dan
            pelaporan resmi sekolah.
          </p>

          <div className="grid grid-cols-3 gap-5 mt-8 pt-7 border-t border-slate-900/10 dark:border-white/15">
            <div>
              <BookOpenCheck className="w-5 h-5 text-sky-600 dark:text-sky-300 mb-2" />
              <p className="text-xs font-semibold text-slate-900 dark:text-white">RPL & Program BK</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Generator Pembelajaran Mendalam & AKPD digital
              </p>
            </div>
            <div>
              <Users className="w-5 h-5 text-sky-600 dark:text-sky-300 mb-2" />
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Riwayat Terpadu</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Terhubung otomatis per peserta didik kelas VII–IX
              </p>
            </div>
            <div>
              <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-300 mb-2" />
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Akses Terlindungi</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Hak akses berbasis peran dan perlindungan data kasus
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200/90 pt-4">
          <span>Pengelola: {schoolProfile.namaGuruBk || 'Hari Maktoharibi, S.Pd.'}</span>
          <span className="tabular-nums">TP {schoolProfile.tahunPelajaran}</span>
        </div>
      </div>

      {/* Right Frosted Sign-In Surface */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="w-full max-w-md glass-card rounded-3xl p-7 sm:p-9">
          <div className="lg:hidden flex items-center gap-3 mb-7">
            <img
              src={schoolProfile.logoUrl || DEFAULT_LOGO_PATH}
              alt="Logo SMP Negeri 53 Kota Bekasi"
              referrerPolicy="no-referrer"
              className="w-11 h-11 object-contain"
            />
            <div>
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">SIM-BK</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">SMP Negeri 53 Kota Bekasi</p>
            </div>
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Masuk ke SIM-BK
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            Gunakan akun Google resmi sekolah (belajar.id) yang terdaftar untuk mengakses data dan
            administrasi Bimbingan dan Konseling.
          </p>

          {authError && (
            <div className="mt-5 p-3.5 bg-red-50/90 dark:bg-red-500/15 backdrop-blur-sm border border-red-200/80 dark:border-red-400/30 rounded-xl flex items-start gap-2.5 text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{authError}</span>
            </div>
          )}

          <div className="mt-7">
            <button
              onClick={handleLogin}
              disabled={signingIn}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white glass-btn-primary rounded-xl transition-all disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {signingIn ? 'Menghubungkan akun...' : 'Masuk dengan Akun Google'}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-900/10 dark:border-white/15 space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5" />
              <p>
                Catatan konseling individual dan data kasus dilindungi aturan keamanan database dan
                hanya dapat dibuka oleh Guru BK atau Super Admin berwenang.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5" />
              <p>
                Pengguna baru akan berstatus menunggu persetujuan hingga ditetapkan perannya oleh
                Super Admin di menu Pengaturan Sistem.
              </p>
            </div>
          </div>

          <p className="mt-7 text-[11px] text-slate-500 dark:text-slate-400 text-center">
            SMP Negeri 53 Kota Bekasi · Penyusun: Hari Maktoharibi, S.Pd.
          </p>
        </div>
      </div>
    </div>
  );
};
