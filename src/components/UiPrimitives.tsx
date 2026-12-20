import React from 'react';
import { X, AlertTriangle, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import type { SchoolProfile } from '../types/models';
import { DEFAULT_LOGO_PATH } from '../types/models';

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 mb-6 border-b border-slate-900/10 dark:border-white/15 no-print">
    <div className="min-w-0">
      <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
        {title}
      </h1>
      {description && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{description}</p>}
    </div>
    {actions && <div className="flex items-center flex-wrap gap-2 shrink-0">{actions}</div>}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = '2xl', children, footer }) => {
  if (!open) return null;
  const widths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print">
      <div
        className={`w-full ${widths[maxWidth]} glass-modal rounded-2xl flex flex-col max-h-[90vh] overflow-hidden`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200/70 dark:border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">{title}</h2>
            {subtitle && <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 rounded-xl transition-colors"
            aria-label="Tutup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-3.5 border-t border-slate-200/70 dark:border-white/10 bg-slate-900/[0.03] dark:bg-white/[0.04] flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print">
      <div className="max-w-md w-full glass-modal rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              danger
                ? 'bg-red-50/90 text-red-600 border border-red-200/60 dark:bg-red-500/20 dark:text-red-300 dark:border-red-400/30'
                : 'bg-sky-50/90 text-sky-700 border border-sky-200/60 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 mt-6">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-100 glass-btn-secondary rounded-xl transition-all"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-semibold text-white rounded-xl transition-all disabled:opacity-60 ${
              danger ? 'bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/25' : 'glass-btn-primary'
            }`}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="py-12 px-6 text-center">
    <div className="mx-auto w-11 h-11 rounded-xl bg-slate-900/5 dark:bg-white/10 text-slate-500 dark:text-slate-300 flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
  </div>
);

export const AccessRestricted: React.FC<{
  title?: string;
  message?: string;
}> = ({
  title = 'Akses Dibatasi',
  message = 'Modul ini memuat informasi konseling dan kasus peserta didik yang bersifat rahasia. Hanya Guru BK dan Super Admin yang memiliki kewenangan untuk membukanya.',
}) => (
  <div className="glass-card rounded-2xl p-10 text-center max-w-xl mx-auto my-8">
    <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50/90 text-amber-700 border border-amber-200/70 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/30 flex items-center justify-center mb-4">
      <ShieldAlert className="w-6 h-6" />
    </div>
    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{message}</p>
  </div>
);

export const StatusLabel: React.FC<{ label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }> = ({
  label,
  tone = 'neutral',
}) => {
  const toneClasses = {
    neutral: 'text-slate-600 dark:text-slate-300',
    success: 'text-emerald-700 dark:text-emerald-400',
    warning: 'text-amber-700 dark:text-amber-300',
    danger: 'text-red-700 dark:text-red-400',
    info: 'text-brand-700 dark:text-sky-300',
  };
  return <span className={`text-xs font-medium whitespace-nowrap ${toneClasses[tone]}`}>{label}</span>;
};

export function getStatusTone(
  status?: string
): 'neutral' | 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'Selesai':
    case 'Terlaksana':
    case 'Aktif':
      return 'success';
    case 'Dalam penanganan':
    case 'Sedang dilaksanakan':
    case 'Berlangsung':
    case 'Berjalan':
    case 'Dijadwalkan':
    case 'Terjadwal':
    case 'Dalam pemantauan':
      return 'info';
    case 'Baru':
    case 'Dalam asesmen':
    case 'Dirujuk':
    case 'Belum dilaksanakan':
    case 'Ditunda':
    case 'Sedang':
      return 'warning';
    case 'Tinggi':
    case 'Darurat':
    case 'Dibatalkan':
    case 'Nonaktif':
      return 'danger';
    default:
      return 'neutral';
  }
}

export const PaginationBar: React.FC<{
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (next: number) => void;
}> = ({ page, pageSize, total, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-slate-200/70 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 no-print">
      <div className="tabular-nums">
        Menampilkan <span className="font-medium text-slate-900 dark:text-white">{start}</span>–
        <span className="font-medium text-slate-900 dark:text-white">{end}</span> dari{' '}
        <span className="font-medium text-slate-900 dark:text-white">{total}</span> data
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 glass-btn-secondary rounded-lg text-slate-700 dark:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Sebelumnya
        </button>
        <span className="px-2 tabular-nums text-slate-700 dark:text-slate-200 font-medium">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 glass-btn-secondary rounded-lg text-slate-700 dark:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
        >
          Berikutnya
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const SchoolLetterhead: React.FC<{ school: SchoolProfile }> = ({ school }) => (
  <div className="border-b-[3px] border-double border-slate-900 pb-3 mb-5">
    <div className="flex items-center gap-4">
      <img
        src={school.logoUrl || DEFAULT_LOGO_PATH}
        alt={`Logo ${school.namaSekolah}`}
        referrerPolicy="no-referrer"
        className="w-16 h-16 object-contain shrink-0"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = DEFAULT_LOGO_PATH;
        }}
      />
      <div className="flex-1 text-center leading-tight">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-800">
          Pemerintah {school.kota} · Dinas Pendidikan
        </p>
        <h2 className="text-lg font-bold uppercase text-navy-900 mt-0.5">{school.namaSekolah}</h2>
        <p className="text-[11px] text-slate-700 mt-0.5">
          {school.alamat}, Kel. {school.kelurahan}, Kec. {school.kecamatan}, {school.kota},{' '}
          {school.provinsi} {school.kodePos}
        </p>
        <p className="text-[10.5px] text-slate-600 mt-0.5">
          NPSN: {school.npsn || '-'} · Telp: {school.telepon || '-'} · Email: {school.email || '-'}
        </p>
      </div>
      <div className="w-12 shrink-0 hidden sm:block" aria-hidden="true" />
    </div>
  </div>
);

export const SchoolSignatureBlock: React.FC<{
  school: SchoolProfile;
  dateLabel?: string;
  showPrincipal?: boolean;
}> = ({ school, dateLabel, showPrincipal = true }) => (
  <div className="grid grid-cols-2 gap-8 mt-10 pt-2 text-xs text-slate-900 print-break-avoid">
    <div>
      {showPrincipal && (
        <>
          <p>Mengetahui,</p>
          <p>Kepala Sekolah,</p>
          <div className="h-16" />
          <p className="font-semibold underline">{school.kepalaSekolah || '-'}</p>
          <p className="font-mono text-[11px] text-slate-700">
            NIP. {school.nipKepalaSekolah || '-'}
          </p>
        </>
      )}
    </div>
    <div>
      <p>
        {school.kota}, {dateLabel || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <p>Guru Bimbingan dan Konseling,</p>
      <div className="h-16" />
      <p className="font-semibold underline">{school.namaGuruBk || 'Hari Maktoharibi, S.Pd.'}</p>
      <p className="font-mono text-[11px] text-slate-700">NIP. {school.nipGuruBk || '-'}</p>
    </div>
  </div>
);

export const FieldLabel: React.FC<{
  label: string;
  required?: boolean;
  htmlFor?: string;
  hint?: string;
}> = ({ label, required, htmlFor, hint }) => (
  <div className="mb-1">
    <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-700 dark:text-slate-200">
      {label} {required && <span className="text-red-600 dark:text-red-400">*</span>}
    </label>
    {hint && <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>}
  </div>
);

export const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-50 glass-input rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none transition-all';
export const btnPrimaryClass =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white glass-btn-primary rounded-xl transition-all whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer';
export const btnSecondaryClass =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-100 glass-btn-secondary rounded-xl transition-all whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer';
export const btnDangerClass =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-red-700 dark:text-red-300 bg-white/70 dark:bg-red-500/15 backdrop-blur-sm border border-red-200/80 dark:border-red-400/35 hover:bg-red-50/90 dark:hover:bg-red-500/25 rounded-xl transition-all whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer';
