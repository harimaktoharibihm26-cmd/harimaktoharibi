import {
  BULAN_GANJIL,
  BULAN_GENAP,
  KOMPONEN_LAYANAN_LIST,
  type BidangLayanan,
  type CounselingProgram,
  type SemesterType,
} from '../types/models';

export const PROGRAM_KERJA_PDF_URL = '/assets/aistudio/PROGRAM_KERJA_BK.docx_425baf01.pdf';
export const PROGRAM_KERJA_PDF_FILENAME = 'PROGRAM_KERJA_BK_SMPN_53_KOTA_BEKASI.pdf';
export const PROGRAM_KERJA_PDF_TOTAL_PAGES = 11;

export type ProgramKerjaSheetId = 'A-01' | 'A-02' | 'P-01' | 'P-03-GANJIL' | 'P-03-GENAP' | 'P-05';

export interface ProgramKerjaSectionMeta {
  code: 'A-01' | 'A-02' | 'P-01' | 'P-02' | 'P-03' | 'P-04' | 'P-05';
  title: string;
  pagesLabel: string;
  pageStart: number;
  pageEnd: number;
  badge: string;
  description: string;
}

export const PROGRAM_KERJA_CARAPAKAI: string[] = [
  "Bagikan Angket (A-01) kepada murid, lalu hitung jawaban 'Ya'.",
  'Masukkan hasilnya ke lembar Rekap Angket (A-02) atau menu AKPD Digital: prioritas dan kode RPL muncul otomatis.',
  'Buka Program Semester sesuai jenjang Anda (P-02, P-03, atau P-04). Sesuaikan bulan dan topik.',
  'Lengkapi Program Tahunan (P-01), cetak, dan minta pengesahan Kepala Sekolah.',
];

export const PROGRAM_KERJA_REFERENSI =
  'Disusun dengan mengacu pada Permendikbud No. 111 Tahun 2014 (Bimbingan dan Konseling), Permendikdasmen No. 10 Tahun 2025 (8 dimensi profil lulusan), No. 13 Tahun 2025 (pembelajaran mendalam), dan No. 1 Tahun 2026 (Standar Proses). Ini contoh siap pakai, bukan dokumen resmi pemerintah; sesuaikan dengan hasil asesmen kebutuhan murid dan kebijakan sekolah.';

export const PROGRAM_KERJA_SECTIONS: ProgramKerjaSectionMeta[] = [
  {
    code: 'A-01',
    title: 'Angket Kebutuhan Murid (20 pernyataan)',
    pagesLabel: 'Hal. 2',
    pageStart: 2,
    pageEnd: 2,
    badge: 'Asesmen',
    description: 'Instrumen sederhana untuk memetakan kebutuhan murid pada bidang Pribadi, Sosial, Belajar, dan Karier.',
  },
  {
    code: 'A-02',
    title: 'Rekap Angket dan Prioritas',
    pagesLabel: 'Hal. 3',
    pageStart: 3,
    pageEnd: 3,
    badge: 'Rekap',
    description: 'Tabel pengolahan jumlah jawaban Ya, persentase prioritas, serta pemetaan otomatis ke kode RPL SD, SMP, dan SMA.',
  },
  {
    code: 'P-01',
    title: 'Program Tahunan BK',
    pagesLabel: 'Hal. 4',
    pageStart: 4,
    pageEnd: 4,
    badge: 'Tahunan',
    description: 'Dokumen induk tahunan berisi Rasional, Dasar, Tujuan, Komponen Kegiatan, Sarana, Biaya, dan Evaluasi.',
  },
  {
    code: 'P-02',
    title: 'Program Semester SD / MI',
    pagesLabel: 'Hal. 5–6',
    pageStart: 5,
    pageEnd: 6,
    badge: 'Referensi PDF',
    description: 'Contoh Program Semester Ganjil dan Genap jenjang SD/MI (tersedia di penampil & unduhan PDF asli).',
  },
  {
    code: 'P-03',
    title: 'Program Semester SMP / MTs',
    pagesLabel: 'Hal. 7–8',
    pageStart: 7,
    pageEnd: 8,
    badge: 'Utama SMP',
    description: 'Program Semester Ganjil (9 kegiatan) dan Genap (9 kegiatan) khusus SMP/MTs — siap cetak dan impor ke database.',
  },
  {
    code: 'P-04',
    title: 'Program Semester SMA / MA / SMK',
    pagesLabel: 'Hal. 9–10',
    pageStart: 9,
    pageEnd: 10,
    badge: 'Referensi PDF',
    description: 'Contoh Program Semester Ganjil dan Genap jenjang SMA/MA/SMK (tersedia di penampil & unduhan PDF asli).',
  },
  {
    code: 'P-05',
    title: 'Format Program Semester Kosong',
    pagesLabel: 'Hal. 11',
    pageStart: 11,
    pageEnd: 11,
    badge: 'Templat',
    description: 'Format tabel kosong 14 baris siap cetak A4 untuk penyusunan manual atau penyesuaian khusus sekolah.',
  },
];

export interface AngketItem {
  no: number;
  kode: string;
  bidang: BidangLayanan;
  pernyataan: string;
  rplSd: string;
  rplSmp: string;
  rplSma: string;
}

export const ANGKET_20_ITEMS: AngketItem[] = [
  { no: 1, kode: 'A-01', bidang: 'Pribadi', pernyataan: 'Saya belum tahu kelebihan dan kekurangan saya.', rplSd: 'SD-01', rplSmp: 'SMP-01', rplSma: 'SMA-01' },
  { no: 2, kode: 'A-02', bidang: 'Pribadi', pernyataan: 'Saya sulit mengendalikan rasa marah, sedih, atau cemas.', rplSd: 'SD-02', rplSmp: 'SMP-02', rplSma: 'SMA-02' },
  { no: 3, kode: 'A-03', bidang: 'Pribadi', pernyataan: 'Saya merasa kurang percaya diri.', rplSd: 'SD-01', rplSmp: 'SMP-01', rplSma: 'SMA-01' },
  { no: 4, kode: 'A-04', bidang: 'Pribadi', pernyataan: 'Saya gugup bila harus tampil di depan kelas.', rplSd: 'SD-02', rplSmp: 'KON-01', rplSma: 'KON-01' },
  { no: 5, kode: 'A-05', bidang: 'Pribadi', pernyataan: 'Saya mudah merasa tertekan atau lelah.', rplSd: 'SD-02', rplSmp: 'SMP-02', rplSma: 'SMA-02' },
  { no: 6, kode: 'A-06', bidang: 'Sosial', pernyataan: 'Saya sulit berteman atau memulai obrolan.', rplSd: 'SD-03', rplSmp: 'KEL-02', rplSma: 'SMA-03' },
  { no: 7, kode: 'A-07', bidang: 'Sosial', pernyataan: 'Saya diejek atau dikucilkan, atau melihat teman diperlakukan begitu.', rplSd: 'SD-04', rplSmp: 'SMP-03', rplSma: 'SMA-04' },
  { no: 8, kode: 'A-08', bidang: 'Sosial', pernyataan: 'Saya sulit menolak ajakan yang tidak baik.', rplSd: 'SD-04', rplSmp: 'SMP-03', rplSma: 'SMA-03' },
  { no: 9, kode: 'A-09', bidang: 'Sosial', pernyataan: 'Saya belum tahu cara aman dan sopan memakai media sosial.', rplSd: 'SD-06', rplSmp: 'SMP-04', rplSma: 'SMA-04' },
  { no: 10, kode: 'A-10', bidang: 'Sosial', pernyataan: 'Saya sulit bekerja sama dalam kelompok.', rplSd: 'SD-03', rplSmp: 'KEL-02', rplSma: 'KEL-02' },
  { no: 11, kode: 'A-11', bidang: 'Belajar', pernyataan: 'Saya sulit mengatur waktu belajar.', rplSd: 'SD-06', rplSmp: 'SMP-05', rplSma: 'SMA-05' },
  { no: 12, kode: 'A-12', bidang: 'Belajar', pernyataan: 'Saya belum menemukan cara belajar yang cocok.', rplSd: 'SD-05', rplSmp: 'SMP-05', rplSma: 'SMA-05' },
  { no: 13, kode: 'A-13', bidang: 'Belajar', pernyataan: 'Saya sering kurang semangat belajar.', rplSd: 'SD-05', rplSmp: 'KEL-01', rplSma: 'KEL-01' },
  { no: 14, kode: 'A-14', bidang: 'Belajar', pernyataan: 'Saya cemas menghadapi ulangan atau ujian.', rplSd: 'SD-05', rplSmp: 'SMP-06', rplSma: 'SMA-02' },
  { no: 15, kode: 'A-15', bidang: 'Belajar', pernyataan: 'Saya sering terlambat atau menunda tugas.', rplSd: 'SD-06', rplSmp: 'KON-02', rplSma: 'SMA-06' },
  { no: 16, kode: 'A-16', bidang: 'Karier', pernyataan: 'Saya belum tahu minat dan bakat saya.', rplSd: 'SD-07', rplSmp: 'SMP-07', rplSma: 'SMA-01' },
  { no: 17, kode: 'A-17', bidang: 'Karier', pernyataan: 'Saya belum punya gambaran cita-cita.', rplSd: 'SD-07', rplSmp: 'PI-01', rplSma: 'PI-01' },
  { no: 18, kode: 'A-18', bidang: 'Karier', pernyataan: 'Saya ingin tahu pilihan sesudah lulus dari sekolah ini.', rplSd: 'SD-08', rplSmp: 'SMP-08', rplSma: 'SMA-08' },
  { no: 19, kode: 'A-19', bidang: 'Karier', pernyataan: 'Saya bingung memilih sekolah lanjutan, mata pelajaran, atau jurusan.', rplSd: 'SD-08', rplSmp: 'SMP-08', rplSma: 'SMA-07' },
  { no: 20, kode: 'A-20', bidang: 'Karier', pernyataan: 'Saya belum bisa membuat rencana untuk mencapai cita-cita.', rplSd: 'SD-08', rplSmp: 'PI-01', rplSma: 'SMA-06' },
];

export interface ProgramTahunanKomponenRow {
  komponen: string;
  kegiatanUtama: string;
  sasaran: string;
  waktu: string;
}

export const PROGRAM_TAHUNAN_P01 = {
  kode: 'P-01',
  judul: 'Program Tahunan BK',
  rasionalTemplate: (namaSekolah: string) =>
    `Layanan Bimbingan dan Konseling membantu murid berkembang secara optimal dalam bidang pribadi, sosial, belajar, dan karier. Berdasarkan angket kebutuhan dan pengamatan di ${namaSekolah}, kebutuhan yang paling menonjol adalah [sebutkan 3 kebutuhan teratas]. Program ini disusun agar layanan berjalan terencana, merata, dan dapat dievaluasi.`,
  dasar: [
    'Permendikbud Nomor 111 Tahun 2014 tentang Bimbingan dan Konseling pada Pendidikan Dasar dan Menengah.',
    'Permendikdasmen Nomor 10 Tahun 2025 tentang Standar Kompetensi Lulusan (8 dimensi profil lulusan).',
    'Permendikdasmen Nomor 6 Tahun 2026 tentang Budaya Sekolah Aman dan Nyaman.',
    'Kebijakan / keputusan Kepala Sekolah tentang Program Kerja BK.',
  ],
  tujuan: [
    'Murid mengenal diri, mengelola emosi, dan membuat keputusan yang bertanggung jawab.',
    'Murid mampu berhubungan sosial secara sehat dan ikut menjaga sekolah yang aman.',
    'Murid memiliki kebiasaan belajar yang baik.',
    'Murid mengenal pilihan studi dan karier serta menyusun rencananya.',
  ],
  komponenRows: [
    {
      komponen: 'Layanan Dasar',
      kegiatanUtama: 'Bimbingan klasikal, bimbingan kelompok, informasi',
      sasaran: 'Semua murid',
      waktu: 'Juli-Juni',
    },
    {
      komponen: 'Layanan Responsif',
      kegiatanUtama: 'Konseling individu dan kelompok, konsultasi, mediasi, kunjungan rumah, alih tangan kasus',
      sasaran: 'Murid yang memerlukan',
      waktu: 'Sewaktu-waktu',
    },
    {
      komponen: 'Perencanaan Individual',
      kegiatanUtama: 'Rencana belajar dan karier, pemilihan studi lanjutan',
      sasaran: 'Semua murid',
      waktu: 'Genap',
    },
    {
      komponen: 'Dukungan Sistem',
      kegiatanUtama: 'Angket kebutuhan, penyusunan program, kolaborasi, pelaporan, pengembangan diri guru BK',
      sasaran: 'Warga sekolah',
      waktu: 'Juli-Juni',
    },
  ] as ProgramTahunanKomponenRow[],
  sarana: 'Ruang BK, lemari arsip terkunci, laptop, [lainnya]',
  biaya: '[rincian dan sumber dana]',
  evaluasi: 'Proses dan hasil setiap layanan; laporan bulanan dan semester',
};

export interface ProgramSemesterRow {
  bulan: string;
  minggu: string;
  kegiatan: string;
  rpl: string;
  sasaran: string;
  komponen: string;
  bidang: BidangLayanan | 'Semua';
}

export const PROGRAM_SEMESTER_SMP_GANJIL: ProgramSemesterRow[] = [
  { bulan: 'Juli', minggu: '2-3', kegiatan: 'Menyebar angket kebutuhan murid dan mengolahnya', rpl: '-', sasaran: 'Semua murid', komponen: 'Dukungan Sistem', bidang: 'Semua' },
  { bulan: 'Juli', minggu: '3-4', kegiatan: 'Menyusun program BK dan meminta pengesahan', rpl: '-', sasaran: 'Guru BK, Kepala Sekolah', komponen: 'Dukungan Sistem', bidang: 'Semua' },
  { bulan: 'Agustus', minggu: '1', kegiatan: 'Mengenal Potensi Diri', rpl: 'SMP-01', sasaran: 'Kelas VII', komponen: 'Layanan Dasar', bidang: 'Pribadi' },
  { bulan: 'Agustus', minggu: '3', kegiatan: 'Bersama Mencegah Perundungan', rpl: 'SMP-03', sasaran: 'Kelas VII', komponen: 'Layanan Dasar', bidang: 'Sosial' },
  { bulan: 'September', minggu: '2', kegiatan: 'Bijak dan Aman Bermedia Sosial', rpl: 'SMP-04', sasaran: 'Kelas VIII', komponen: 'Layanan Dasar', bidang: 'Sosial' },
  { bulan: 'Oktober', minggu: '2', kegiatan: 'Memilih Sekolah Lanjutan: SMA, MA, atau SMK', rpl: 'SMP-08', sasaran: 'Kelas IX', komponen: 'Layanan Dasar', bidang: 'Karier' },
  { bulan: 'November', minggu: '2', kegiatan: 'Meningkatkan Motivasi Belajar', rpl: 'KEL-01', sasaran: 'Kelompok 6-10 murid', komponen: 'Layanan Dasar', bidang: 'Belajar' },
  { bulan: 'Juli-Des', minggu: '1-4', kegiatan: 'Konseling individu, konsultasi, kolaborasi wali kelas dan orang tua', rpl: '-', sasaran: 'Sesuai kebutuhan', komponen: 'Layanan Responsif', bidang: 'Semua' },
  { bulan: 'Desember', minggu: '2-3', kegiatan: 'Evaluasi dan laporan semester ganjil', rpl: '-', sasaran: 'Kepala Sekolah', komponen: 'Dukungan Sistem', bidang: 'Semua' },
];

export const PROGRAM_SEMESTER_SMP_GENAP: ProgramSemesterRow[] = [
  { bulan: 'Januari', minggu: '3', kegiatan: 'Mengatur Waktu Belajar', rpl: 'SMP-05', sasaran: 'Kelas VII', komponen: 'Layanan Dasar', bidang: 'Belajar' },
  { bulan: 'Februari', minggu: '1', kegiatan: 'Mengelola Emosi dan Stres', rpl: 'SMP-02', sasaran: 'Kelas VIII', komponen: 'Layanan Dasar', bidang: 'Pribadi' },
  { bulan: 'Februari', minggu: '3', kegiatan: 'Mengenali Minat dan Bakat', rpl: 'SMP-07', sasaran: 'Kelas VIII', komponen: 'Layanan Dasar', bidang: 'Karier' },
  { bulan: 'Maret', minggu: '2', kegiatan: 'Siap Menghadapi Ujian dengan Tenang', rpl: 'SMP-06', sasaran: 'Kelas IX', komponen: 'Layanan Dasar', bidang: 'Belajar' },
  { bulan: 'April', minggu: '1', kegiatan: 'Kerja Sama dan Menghargai Perbedaan', rpl: 'KEL-02', sasaran: 'Kelompok 6-10 murid', komponen: 'Layanan Dasar', bidang: 'Sosial' },
  { bulan: 'April', minggu: '3', kegiatan: 'Mengatasi Rasa Cemas Saat Tampil di Depan Kelas', rpl: 'KON-01', sasaran: 'Kelompok 4-8 murid', komponen: 'Layanan Responsif', bidang: 'Pribadi' },
  { bulan: 'Mei', minggu: '2', kegiatan: 'Menyusun Rencana Karier Pribadi', rpl: 'PI-01', sasaran: 'Murid per orang', komponen: 'Perencanaan Individual', bidang: 'Karier' },
  { bulan: 'Jan-Juni', minggu: '1-4', kegiatan: 'Konseling individu, konsultasi, kolaborasi wali kelas dan orang tua', rpl: '-', sasaran: 'Sesuai kebutuhan', komponen: 'Layanan Responsif', bidang: 'Semua' },
  { bulan: 'Juni', minggu: '2-3', kegiatan: 'Evaluasi dan laporan semester genap', rpl: '-', sasaran: 'Kepala Sekolah', komponen: 'Dukungan Sistem', bidang: 'Semua' },
];

function mapKomponenToEnum(komponen: string): string {
  const lower = komponen.toLowerCase();
  if (lower.includes('perencanaan')) return KOMPONEN_LAYANAN_LIST[1]; // Layanan Peminatan & Perencanaan Individual
  if (lower.includes('responsif')) return KOMPONEN_LAYANAN_LIST[2];
  if (lower.includes('dukungan')) return KOMPONEN_LAYANAN_LIST[3];
  return KOMPONEN_LAYANAN_LIST[0]; // Layanan Dasar
}

function mapBidangToEnum(bidang: BidangLayanan | 'Semua'): BidangLayanan {
  return bidang === 'Semua' ? 'Pribadi' : bidang;
}

function expandBulanPelaksanaan(bulan: string, semester: SemesterType): string {
  const lower = bulan.toLowerCase();
  if (lower === 'juli-des' || lower === 'juli-desember') {
    return BULAN_GANJIL.join(', ');
  }
  if (lower === 'jan-juni' || lower === 'januari-juni') {
    return BULAN_GENAP.join(', ');
  }
  return semester === 'Ganjil' ? bulan : bulan;
}

export type ProgramImportPayload = Omit<CounselingProgram, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>;

export function buildSmpProgramImportPayloads(tahunPelajaran: string, namaSekolah: string): ProgramImportPayload[] {
  const dasar = 'Permendikbud No. 111/2014, Permendikdasmen No. 10/2025, No. 6/2026, dan Paket Program Kerja BK.';
  const annual: ProgramImportPayload[] = PROGRAM_TAHUNAN_P01.komponenRows.map((row) => ({
    tipeProgram: 'Tahunan',
    tahunPelajaran,
    semester: 'Tahunan',
    bidangLayanan: row.komponen === 'Perencanaan Individual' ? 'Karier' : 'Pribadi',
    komponenLayanan: mapKomponenToEnum(row.komponen),
    jenisKegiatan: `${row.komponen}: ${row.kegiatanUtama}`,
    dasarPenyusunan: dasar,
    analisisKebutuhan: `Diimpor dari P-01 Program Tahunan BK (${namaSekolah}).`,
    tujuanProgram: PROGRAM_TAHUNAN_P01.tujuan.join(' '),
    sasaran: row.sasaran,
    bulanPelaksanaan: row.waktu,
    alokasiWaktu: row.komponen === 'Layanan Dasar' ? '2 JP / pertemuan' : 'Sesuai kebutuhan',
    indikatorKeberhasilan: PROGRAM_TAHUNAN_P01.evaluasi,
    targetKetercapaian: '90%',
    statusPelaksanaan: 'Direncanakan',
    evaluasi: '',
  }));

  const mapSemester = (rows: ProgramSemesterRow[], semester: SemesterType): ProgramImportPayload[] =>
    rows.map((r) => ({
      tipeProgram: 'Semester',
      tahunPelajaran,
      semester,
      bidangLayanan: mapBidangToEnum(r.bidang),
      komponenLayanan: mapKomponenToEnum(r.komponen),
      jenisKegiatan: r.kegiatan,
      dasarPenyusunan: dasar,
      analisisKebutuhan: `Paket P-03 Program Semester ${semester} SMP/MTs${r.rpl !== '-' ? ` (Kode RPL: ${r.rpl})` : ''}${r.bidang === 'Semua' ? ' · Mencakup semua bidang layanan.' : ''}`,
      tujuanProgram: r.rpl !== '-' ? `Melaksanakan layanan dengan acuan perangkat ${r.rpl}.` : `Melaksanakan kegiatan ${r.komponen.toLowerCase()}.`,
      sasaran: r.sasaran,
      bulanPelaksanaan: expandBulanPelaksanaan(r.bulan, semester),
      alokasiWaktu: `Minggu ${r.minggu}`,
      indikatorKeberhasilan: 'Kegiatan terlaksana sesuai jadwal dan terdokumentasi.',
      targetKetercapaian: '100%',
      statusPelaksanaan: 'Direncanakan',
      evaluasi: '',
    }));

  return [
    ...annual,
    ...mapSemester(PROGRAM_SEMESTER_SMP_GANJIL, 'Ganjil'),
    ...mapSemester(PROGRAM_SEMESTER_SMP_GENAP, 'Genap'),
  ];
}
