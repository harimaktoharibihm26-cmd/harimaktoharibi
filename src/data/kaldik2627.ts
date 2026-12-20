/**
 * Data lengkap Kalender Pendidikan SMPN 53 Kota Bekasi
 * Tahun Pelajaran 2026/2027 (Semester Ganjil & Semester Genap)
 * Sumber: /assets/aistudio/Kaldik_2627_67b3889f.pdf
 */

export const KALDIK_PDF_URL = '/assets/aistudio/Kaldik_2627_67b3889f.pdf';
export const KALDIK_PDF_FILENAME = 'Kalender_Pendidikan_SMPN_53_Kota_Bekasi_2026_2027.pdf';

export const KALDIK_META = {
  judul: 'KALENDER PENDIDIKAN SMPN 53 KOTA BEKASI',
  tahunPelajaran: '2026/2027',
  kotaTanggal: 'Bekasi, 13 Juli 2026',
  jabatan: 'Plt. Kepala SMPN 53 Bekasi',
  kepalaSekolah: 'M. Purnama, S.Pd.',
  nip: '19730311 201412 1 001',
};

export type KaldikSemester = 'Ganjil' | 'Genap';

export type KaldikCategory =
  | 'masuk'
  | 'kegiatan'
  | 'asesmen'
  | 'rapor'
  | 'libur'
  | 'nasional';

export const KALDIK_CATEGORY_META: Record<
  KaldikCategory,
  {
    label: string;
    cellClass: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  libur: {
    label: 'Libur / Hari Besar',
    cellClass: 'bg-red-600 text-white font-semibold',
    badgeClass:
      'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-200 dark:border-red-400/30',
    dotClass: 'bg-red-500',
  },
  asesmen: {
    label: 'Asesmen / Ujian / Sulingjar',
    cellClass: 'bg-lime-500 text-slate-950 font-semibold',
    badgeClass:
      'bg-lime-100 text-lime-900 border-lime-300 dark:bg-lime-500/20 dark:text-lime-200 dark:border-lime-400/30',
    dotClass: 'bg-lime-500',
  },
  kegiatan: {
    label: 'Kegiatan Sekolah',
    cellClass: 'bg-yellow-300 text-slate-950 font-semibold',
    badgeClass:
      'bg-yellow-100 text-yellow-900 border-yellow-300 dark:bg-yellow-500/20 dark:text-yellow-200 dark:border-yellow-400/30',
    dotClass: 'bg-yellow-400',
  },
  rapor: {
    label: 'Rapor / Kelulusan',
    cellClass: 'bg-pink-400 text-slate-950 font-semibold',
    badgeClass:
      'bg-pink-100 text-pink-900 border-pink-300 dark:bg-pink-500/20 dark:text-pink-200 dark:border-pink-400/30',
    dotClass: 'bg-pink-500',
  },
  masuk: {
    label: 'Awal Masuk / Tahun Ajaran',
    cellClass: 'bg-sky-500 text-white font-semibold',
    badgeClass:
      'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/30',
    dotClass: 'bg-sky-500',
  },
  nasional: {
    label: 'Peringatan Hari Nasional / Keagamaan',
    cellClass: 'bg-amber-200 text-slate-950 font-semibold',
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/30',
    dotClass: 'bg-amber-400',
  },
};

export interface KaldikEvent {
  id: string;
  semester: KaldikSemester;
  tanggalLabel: string;
  startDate: string; // YYYY-MM-DD (used for calendar grid & Agenda BK sync)
  endDate: string; // YYYY-MM-DD
  kegiatan: string;
  category: KaldikCategory;
  /** Highlight pada kotak grid kalender (opsional untuk rentang perkiraan sebulan) */
  highlightOnGrid?: boolean;
  /** Catatan koreksi jika di PDF asli terdapat salah ketik tahun */
  catatan?: string;
}

export const KALDIK_EVENTS_2627: KaldikEvent[] = [
  // ========== SEMESTER GANJIL (JULI – DESEMBER 2026) ==========
  {
    id: 'g-01',
    semester: 'Ganjil',
    tanggalLabel: '13 Juli 2026',
    startDate: '2026-07-13',
    endDate: '2026-07-13',
    kegiatan: 'Hari pertama masuk sekolah',
    category: 'masuk',
    highlightOnGrid: true,
  },
  {
    id: 'g-02',
    semester: 'Ganjil',
    tanggalLabel: '13 - 17 Juli 2026',
    startDate: '2026-07-13',
    endDate: '2026-07-17',
    kegiatan: 'Pengenalan Lingkungan Sekolah (MPLS)',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-03',
    semester: 'Ganjil',
    tanggalLabel: '18 Juli 2026',
    startDate: '2026-07-18',
    endDate: '2026-07-18',
    kegiatan: 'Rapat Wali Murid Kelas 7, 8 dan 9',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-04',
    semester: 'Ganjil',
    tanggalLabel: '27 - 31 Juli 2026',
    startDate: '2026-07-27',
    endDate: '2026-07-31',
    kegiatan: 'Pekan Kokurikuler Semester Ganjil',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-05',
    semester: 'Ganjil',
    tanggalLabel: '3 - 31 Agustus 2026',
    startDate: '2026-08-03',
    endDate: '2026-08-31',
    kegiatan: 'Sulingjar kepsek dan guru',
    category: 'asesmen',
    highlightOnGrid: false,
  },
  {
    id: 'g-06',
    semester: 'Ganjil',
    tanggalLabel: '22 - 23 Agustus 2026',
    startDate: '2026-08-22',
    endDate: '2026-08-23',
    kegiatan: 'Kemah Pramuka, Pelantikan Ekskul',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-07',
    semester: 'Ganjil',
    tanggalLabel: '17 Agustus 2026',
    startDate: '2026-08-17',
    endDate: '2026-08-17',
    kegiatan: 'HUT Kemerdekaan RI',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'g-08',
    semester: 'Ganjil',
    tanggalLabel: '18 Agustus 2026',
    startDate: '2026-08-18',
    endDate: '2026-08-18',
    kegiatan: 'Kegiatan Perlombaan Peringatan HUT RI',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-09',
    semester: 'Ganjil',
    tanggalLabel: '25 Agustus 2026',
    startDate: '2026-08-25',
    endDate: '2026-08-25',
    kegiatan: 'Peringatan Maulid Nabi Muhammad SAW.',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'g-10',
    semester: 'Ganjil',
    tanggalLabel: '7 - 11 September 2026',
    startDate: '2026-09-07',
    endDate: '2026-09-11',
    kegiatan: 'PSTS Ganjil',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'g-11',
    semester: 'Ganjil',
    tanggalLabel: 'September - November 2026',
    startDate: '2026-09-01',
    endDate: '2026-11-30',
    kegiatan: 'SUPERVISI AKADEMIK',
    category: 'kegiatan',
    highlightOnGrid: false,
  },
  {
    id: 'g-12',
    semester: 'Ganjil',
    tanggalLabel: '25 September 2026',
    startDate: '2026-09-25',
    endDate: '2026-09-25',
    kegiatan: 'Pembagian rapor tengah semester ganjil',
    category: 'rapor',
    highlightOnGrid: true,
  },
  {
    id: 'g-13',
    semester: 'Ganjil',
    tanggalLabel: '2 Oktober 2026',
    startDate: '2026-10-02',
    endDate: '2026-10-02',
    kegiatan: 'Hari Batik Nasional',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-14',
    semester: 'Ganjil',
    tanggalLabel: '10 November 2026',
    startDate: '2026-11-10',
    endDate: '2026-11-10',
    kegiatan: 'Hari Pahlawan',
    category: 'nasional',
    highlightOnGrid: true,
  },
  {
    id: 'g-15',
    semester: 'Ganjil',
    tanggalLabel: '25 November 2026',
    startDate: '2026-11-25',
    endDate: '2026-11-25',
    kegiatan: 'Hari Guru Nasional',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-16',
    semester: 'Ganjil',
    tanggalLabel: 'November 2026',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    kegiatan: 'Perkiraan PKKS',
    category: 'asesmen',
    highlightOnGrid: false,
  },
  {
    id: 'g-17',
    semester: 'Ganjil',
    tanggalLabel: '30 November - 4 Desember 2026',
    startDate: '2026-11-30',
    endDate: '2026-12-04',
    kegiatan: 'Perkiraan penilaian sumatif akhir semester',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'g-18',
    semester: 'Ganjil',
    tanggalLabel: '14 Desember 2026',
    startDate: '2026-12-14',
    endDate: '2026-12-14',
    kegiatan: 'Gebyar/Panen Raya Kokurikuler',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'g-19',
    semester: 'Ganjil',
    tanggalLabel: '23 Desember 2026',
    startDate: '2026-12-23',
    endDate: '2026-12-23',
    kegiatan: 'Tanggal penetapan rapor semester 1',
    category: 'rapor',
    highlightOnGrid: true,
  },
  {
    id: 'g-20',
    semester: 'Ganjil',
    tanggalLabel: '23 Desember 2026',
    startDate: '2026-12-23',
    endDate: '2026-12-23',
    kegiatan: 'Pembagian rapor semester 1',
    category: 'rapor',
    highlightOnGrid: true,
  },
  {
    id: 'g-21',
    semester: 'Ganjil',
    tanggalLabel: '28 Des 2026 - 8 Jan 2027',
    startDate: '2026-12-28',
    endDate: '2027-01-08',
    kegiatan: 'Libur semester 1',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'g-22',
    semester: 'Ganjil',
    tanggalLabel: '24 - 25 Desember 2026',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    kegiatan: 'Libur Hari Raya Natal (terlihat di kalender Des 2026)',
    category: 'libur',
    highlightOnGrid: true,
  },

  // ========== SEMESTER GENAP (JANUARI – JULI 2027) ==========
  {
    id: 'p-01',
    semester: 'Genap',
    tanggalLabel: '11 Januari 2027',
    startDate: '2027-01-11',
    endDate: '2027-01-11',
    kegiatan: 'Hari pertama masuk sekolah semester genap',
    category: 'masuk',
    highlightOnGrid: true,
  },
  {
    id: 'p-02',
    semester: 'Genap',
    tanggalLabel: '25 Januari 2027',
    startDate: '2027-01-25',
    endDate: '2027-01-25',
    kegiatan: 'Pemilihan ketua OSIS',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'p-03',
    semester: 'Genap',
    tanggalLabel: '1 Februari 2027',
    startDate: '2027-02-01',
    endDate: '2027-02-01',
    kegiatan: 'Sertijab OSIS',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'p-04',
    semester: 'Genap',
    tanggalLabel: '6 Februari 2027',
    startDate: '2027-02-06',
    endDate: '2027-02-06',
    kegiatan: 'Libur Tahun Baru Imlek',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-05',
    semester: 'Genap',
    tanggalLabel: '8 - 10 Februari 2027',
    startDate: '2027-02-08',
    endDate: '2027-02-10',
    kegiatan: 'Libur awal puasa',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-06',
    semester: 'Genap',
    tanggalLabel: '17 Februari 2027',
    startDate: '2027-02-17',
    endDate: '2027-02-17',
    kegiatan: 'Ulang Tahun SMPN 53 Kota Bekasi',
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'p-07',
    semester: 'Genap',
    tanggalLabel: '11 - 19 Februari 2027',
    startDate: '2027-02-11',
    endDate: '2027-02-19',
    kegiatan: 'Prakiraan Kegiatan Penumbuhan Budi',
    category: 'kegiatan',
    highlightOnGrid: false,
  },
  {
    id: 'p-08',
    semester: 'Genap',
    tanggalLabel: '1 - 5 Maret 2027',
    startDate: '2027-03-01',
    endDate: '2027-03-05',
    kegiatan: 'Perkiraan PSTS Genap',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'p-09',
    semester: 'Genap',
    tanggalLabel: '8 - 19 Maret 2027',
    startDate: '2027-03-08',
    endDate: '2027-03-19',
    kegiatan: 'Libur Idul Fitri',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-10',
    semester: 'Genap',
    tanggalLabel: '19 Maret 2027',
    startDate: '2027-03-19',
    endDate: '2027-03-19',
    kegiatan: 'Libur hari raya Nyepi',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-11',
    semester: 'Genap',
    tanggalLabel: '25 Maret 2027',
    startDate: '2027-03-25',
    endDate: '2027-03-25',
    kegiatan: 'Pembagian rapor tengah semester genap',
    category: 'rapor',
    highlightOnGrid: true,
    catatan: 'Pada tabel PDF asli tertulis "25 Maret 2026" (disesuaikan ke 25 Maret 2027 sesuai kalender Maret 2027).',
  },
  {
    id: 'p-12',
    semester: 'Genap',
    tanggalLabel: '26 Maret 2027',
    startDate: '2027-03-26',
    endDate: '2027-03-26',
    kegiatan: 'Libur wafat Isa Almasih',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-13',
    semester: 'Genap',
    tanggalLabel: '5 - 15 April 2027',
    startDate: '2027-04-05',
    endDate: '2027-04-15',
    kegiatan: 'Perkiraan TKA',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'p-14',
    semester: 'Genap',
    tanggalLabel: '19 - 30 April 2027',
    startDate: '2027-04-19',
    endDate: '2027-04-30',
    kegiatan: 'Ujian Praktek kelas IX',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'p-15',
    semester: 'Genap',
    tanggalLabel: '21 April 2027',
    startDate: '2027-04-21',
    endDate: '2027-04-21',
    kegiatan: 'Hari Kartini',
    category: 'nasional',
    highlightOnGrid: true,
  },
  {
    id: 'p-16',
    semester: 'Genap',
    tanggalLabel: '1 Mei 2027',
    startDate: '2027-05-01',
    endDate: '2027-05-01',
    kegiatan: 'Libur hari Buruh',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-17',
    semester: 'Genap',
    tanggalLabel: '6 Mei 2027',
    startDate: '2027-05-06',
    endDate: '2027-05-06',
    kegiatan: 'Libur Kenaikan Yesus',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-18',
    semester: 'Genap',
    tanggalLabel: '7 Mei 2027',
    startDate: '2027-05-07',
    endDate: '2027-05-07',
    kegiatan: "Istighosah/Khotmil Qur'an",
    category: 'kegiatan',
    highlightOnGrid: true,
  },
  {
    id: 'p-19',
    semester: 'Genap',
    tanggalLabel: '10 - 15 Mei 2027',
    startDate: '2027-05-10',
    endDate: '2027-05-15',
    kegiatan: 'Prakiraan Penilaian Sumatif Akhir Jenjang',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'p-20',
    semester: 'Genap',
    tanggalLabel: '17 - 18 Mei 2027',
    startDate: '2027-05-17',
    endDate: '2027-05-18',
    kegiatan: 'Libur Idul Adha',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-21',
    semester: 'Genap',
    tanggalLabel: '20 Mei 2027',
    startDate: '2027-05-20',
    endDate: '2027-05-20',
    kegiatan: 'Libur Waisak',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-22',
    semester: 'Genap',
    tanggalLabel: '1 Juni 2027',
    startDate: '2027-06-01',
    endDate: '2027-06-01',
    kegiatan: 'Libur hari lahir Pancasila',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-23',
    semester: 'Genap',
    tanggalLabel: '2 Juni 2027',
    startDate: '2027-06-02',
    endDate: '2027-06-02',
    kegiatan: 'Perkiraan Penetapan Kelulusan SMP',
    category: 'rapor',
    highlightOnGrid: true,
  },
  {
    id: 'p-24',
    semester: 'Genap',
    tanggalLabel: '7 - 11 Juni 2027',
    startDate: '2027-06-07',
    endDate: '2027-06-11',
    kegiatan: 'Prakiraan sumatif akhir tahun',
    category: 'asesmen',
    highlightOnGrid: true,
  },
  {
    id: 'p-25',
    semester: 'Genap',
    tanggalLabel: '25 Juni 2027',
    startDate: '2027-06-25',
    endDate: '2027-06-25',
    kegiatan: 'Tanggal penetapan rapor semester 2 *)',
    category: 'rapor',
    highlightOnGrid: true,
  },
  {
    id: 'p-26',
    semester: 'Genap',
    tanggalLabel: '28 Juni - 9 Juli 2027',
    startDate: '2027-06-28',
    endDate: '2027-07-09',
    kegiatan: 'Libur akhir tahun pelajaran',
    category: 'libur',
    highlightOnGrid: true,
  },
  {
    id: 'p-27',
    semester: 'Genap',
    tanggalLabel: 'Mei - Juli 2027',
    startDate: '2027-05-01',
    endDate: '2027-07-31',
    kegiatan: 'Masa SPMB Tahun Pelajaran 2027/2028',
    category: 'kegiatan',
    highlightOnGrid: false,
  },
  {
    id: 'p-28',
    semester: 'Genap',
    tanggalLabel: '12 Juli 2027',
    startDate: '2027-07-12',
    endDate: '2027-07-12',
    kegiatan: 'Masuk tahun pelajaran 2027/2028',
    category: 'masuk',
    highlightOnGrid: true,
  },
];

export const KALDIK_MONTHS_GANJIL = [
  { year: 2026, month: 6, label: 'JULI 2026' },
  { year: 2026, month: 7, label: 'AGUSTUS 2026' },
  { year: 2026, month: 8, label: 'SEPTEMBER 2026' },
  { year: 2026, month: 9, label: 'OKTOBER 2026' },
  { year: 2026, month: 10, label: 'NOVEMBER 2026' },
  { year: 2026, month: 11, label: 'DESEMBER 2026' },
];

export const KALDIK_MONTHS_GENAP = [
  { year: 2027, month: 0, label: 'JANUARI 2027' },
  { year: 2027, month: 1, label: 'FEBRUARI 2027' },
  { year: 2027, month: 2, label: 'MARET 2027' },
  { year: 2027, month: 3, label: 'APRIL 2027' },
  { year: 2027, month: 4, label: 'MEI 2027' },
  { year: 2027, month: 5, label: 'JUNI 2027' },
];

/** Ambil semua kegiatan Kaldik yang jatuh pada tanggal ISO tertentu (YYYY-MM-DD) */
export function getKaldikEventsForDate(
  iso: string,
  options?: { highlightOnly?: boolean }
): KaldikEvent[] {
  return KALDIK_EVENTS_2627.filter((ev) => {
    if (options?.highlightOnly && !ev.highlightOnGrid) return false;
    return iso >= ev.startDate && iso <= ev.endDate;
  });
}

/** Tentukan warna prioritas sel tanggal pada grid kalender */
export function getKaldikPrimaryCategory(iso: string): KaldikCategory | null {
  const hits = getKaldikEventsForDate(iso, { highlightOnly: true });
  if (hits.length === 0) return null;
  const priority: KaldikCategory[] = ['libur', 'rapor', 'asesmen', 'kegiatan', 'masuk', 'nasional'];
  for (const p of priority) {
    if (hits.some((h) => h.category === p)) return p;
  }
  return hits[0].category;
}
