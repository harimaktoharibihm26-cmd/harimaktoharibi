import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'super_admin' | 'guru_bk' | 'kepala_sekolah' | 'wali_kelas' | 'pending';
export type BidangLayanan = 'Pribadi' | 'Sosial' | 'Belajar' | 'Karier';
export type TingkatKelas = 'VII' | 'VIII' | 'IX';
export type SemesterType = 'Ganjil' | 'Genap';

export const BOOTSTRAP_ADMIN_EMAIL = 'hari.maktoharibi19@guru.smp.belajar.id';

export const DEFAULT_LOGO_PATH = '/src/assets/images/school_emblem_smpn53_1797771356258.jpg';
export const LOGIN_BANNER_PATH = '/src/assets/images/login_campus_banner_1797771357542.jpg';
export const DEFAULT_AVATAR_PATH = '/src/assets/images/avatar_counselor_default_1797771357240.jpg';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  guru_bk: 'Guru BK',
  kepala_sekolah: 'Kepala Sekolah',
  wali_kelas: 'Wali Kelas',
  pending: 'Menunggu Persetujuan',
};

export const BIDANG_LAYANAN_LIST: BidangLayanan[] = ['Pribadi', 'Sosial', 'Belajar', 'Karier'];

export const JENIS_LAYANAN_LIST = [
  'Bimbingan Klasikal',
  'Bimbingan Kelompok',
  'Konseling Individual',
  'Konseling Kelompok',
  'Konsultasi',
  'Mediasi',
  'Advokasi',
  'Kolaborasi',
  'Kunjungan Rumah',
  'Konferensi Kasus',
  'Alih Tangan Kasus / Rujukan',
] as const;

export const KATEGORI_KASUS_LIST = [
  'Kedisiplinan',
  'Kehadiran',
  'Akademik',
  'Perilaku',
  'Sosial dan pergaulan',
  'Bullying atau perundungan',
  'Keluarga',
  'Motivasi belajar',
  'Permasalahan pribadi',
  'Lainnya',
] as const;

export const STATUS_KASUS_LIST = [
  'Baru',
  'Dalam asesmen',
  'Dalam penanganan',
  'Dalam pemantauan',
  'Dirujuk',
  'Selesai',
] as const;

export const PRIORITAS_KASUS_LIST = ['Rendah', 'Sedang', 'Tinggi', 'Darurat'] as const;

export const RUJUKAN_TUJUAN_LIST = [
  'Orang Tua / Wali',
  'Wali Kelas',
  'Kepala Sekolah',
  'Guru Mata Pelajaran',
  'Tenaga Ahli / Lembaga Profesional',
] as const;

export const STATUS_TINDAK_LANJUT_LIST = [
  'Belum dilaksanakan',
  'Dijadwalkan',
  'Sedang dilaksanakan',
  'Selesai',
] as const;

export const STATUS_AGENDA_LIST = [
  'Terjadwal',
  'Berlangsung',
  'Selesai',
  'Ditunda',
  'Dibatalkan',
] as const;

export const STATUS_PROGRAM_LIST = [
  'Direncanakan',
  'Berjalan',
  'Terlaksana',
  'Ditunda',
] as const;

export const KOMPONEN_LAYANAN_LIST = [
  'Layanan Dasar',
  'Layanan Peminatan & Perencanaan Individual',
  'Layanan Responsif',
  'Dukungan Sistem',
] as const;

export const FORMULIR_BK_LIST = [
  'Formulir Identitas Peserta Didik',
  'Formulir Data Orang Tua/Wali',
  'Formulir Konseling Individual',
  'Formulir Konseling Kelompok',
  'Formulir Konsultasi',
  'Formulir Asesmen Siswa',
  'Formulir Pengaduan Siswa',
  'Formulir Catatan Kejadian',
  'Formulir Persetujuan Orang Tua',
  'Formulir Kunjungan Rumah',
  'Formulir Rujukan',
  'Formulir Evaluasi Layanan',
] as const;

export const JENIS_SURAT_LIST = [
  'Surat Panggilan Orang Tua/Wali',
  'Surat Undangan Konsultasi',
  'Surat Pemberitahuan',
  'Surat Rujukan',
  'Surat Koordinasi dengan Wali Kelas',
  'Surat Koordinasi dengan Guru Mata Pelajaran',
  'Berita Acara Pertemuan',
  'Catatan Hasil Koordinasi',
] as const;

export const JENIS_LAPORAN_LIST = [
  { id: 'layanan-harian', title: 'Laporan Layanan BK Harian', orientation: 'portrait' as const },
  { id: 'layanan-bulanan', title: 'Laporan Layanan BK Bulanan', orientation: 'landscape' as const },
  { id: 'layanan-semester', title: 'Laporan Layanan BK Semester', orientation: 'landscape' as const },
  { id: 'tahunan-bk', title: 'Laporan Tahunan BK', orientation: 'landscape' as const },
  { id: 'rekap-kelas', title: 'Rekapitulasi Layanan Berdasarkan Kelas', orientation: 'portrait' as const },
  { id: 'rekap-jenis', title: 'Rekapitulasi Layanan Berdasarkan Jenis Layanan', orientation: 'portrait' as const },
  { id: 'rekap-bidang', title: 'Rekapitulasi Bidang Layanan', orientation: 'portrait' as const },
  { id: 'rekap-kasus', title: 'Rekapitulasi Kasus Siswa', orientation: 'landscape' as const },
  { id: 'tindak-lanjut', title: 'Laporan Tindak Lanjut', orientation: 'landscape' as const },
  { id: 'hasil-akpd', title: 'Laporan Hasil AKPD', orientation: 'portrait' as const },
  { id: 'program-tahunan', title: 'Laporan Program Tahunan', orientation: 'landscape' as const },
  { id: 'program-semester', title: 'Laporan Program Semester', orientation: 'landscape' as const },
  { id: 'evaluasi-program', title: 'Evaluasi Keterlaksanaan Program', orientation: 'portrait' as const },
  { id: 'evaluasi-layanan', title: 'Evaluasi Hasil Layanan', orientation: 'portrait' as const },
  { id: 'kinerja-guru', title: 'Laporan Kinerja Guru BK', orientation: 'portrait' as const },
] as const;

export const BULAN_GANJIL = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const BULAN_GENAP = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];

export interface SchoolProfile {
  id?: string;
  namaSekolah: string;
  npsn: string;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  namaGuruBk: string;
  nipGuruBk: string;
  tahunPelajaran: string;
  semester: SemesterType;
  logoUrl: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  namaSekolah: 'SMP NEGERI 53 KOTA BEKASI',
  npsn: '70032153',
  alamat: 'Jl. Pendidikan No. 53, Bekasi',
  kelurahan: 'Jakamulya',
  kecamatan: 'Bekasi Selatan',
  kota: 'Kota Bekasi',
  provinsi: 'Jawa Barat',
  kodePos: '17146',
  telepon: '(021) 8240-0053',
  email: 'smpn53kotabekasi@belajar.id',
  website: 'www.smpn53kotabekasi.sch.id',
  kepalaSekolah: 'Nama Kepala Sekolah, M.Pd.',
  nipKepalaSekolah: '-',
  namaGuruBk: 'Hari Maktoharibi, S.Pd.',
  nipGuruBk: '-',
  tahunPelajaran: '2026/2027',
  semester: 'Ganjil',
  logoUrl: DEFAULT_LOGO_PATH,
};

export interface AppSetting {
  id?: string;
  tahunPelajaranAktif: string;
  semesterAktif: SemesterType;
  prefixSurat: string;
  prefixKasus: string;
  notifikasiHariTindakLanjut: number;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export const DEFAULT_APP_SETTING: AppSetting = {
  tahunPelajaranAktif: '2026/2027',
  semesterAktif: 'Ganjil',
  prefixSurat: '421.3/BK-SMPN53',
  prefixKasus: 'KS',
  notifikasiHariTindakLanjut: 3,
};

export interface UserAccount {
  id: string;
  uid: string;
  email: string;
  nama: string;
  nip?: string;
  jabatan?: string;
  role: UserRole;
  assignedClass?: string;
  photoUrl?: string;
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserInvite {
  id: string;
  email: string;
  nama: string;
  nip?: string;
  jabatan?: string;
  role: Exclude<UserRole, 'pending'>;
  assignedClass?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ClassRoom {
  id: string;
  namaKelas: string;
  tingkat: TingkatKelas;
  waliKelas?: string;
  nipWaliKelas?: string;
  tahunPelajaran: string;
  ruangan?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademicYear {
  id: string;
  nama: string;
  semesterAktif: SemesterType;
  isActive: boolean;
  keterangan?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Student {
  id: string;
  nis?: string;
  nisn?: string;
  namaLengkap: string;
  jenisKelamin: 'L' | 'P';
  tempatLahir?: string;
  tanggalLahir?: string;
  alamat?: string;
  namaOrangTua?: string;
  hpOrangTua?: string;
  kelas: string;
  tingkat: TingkatKelas;
  tahunPelajaran: string;
  status: 'Aktif' | 'Pindah' | 'Lulus' | 'Nonaktif';
  catatanUmum?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingService {
  id: string;
  tanggal: string;
  bulan?: string;
  jenisLayanan: string;
  bidangLayanan: BidangLayanan;
  studentId?: string;
  namaSasaran: string;
  kelas: string;
  topik: string;
  tujuan?: string;
  deskripsi?: string;
  hasil?: string;
  evaluasi?: string;
  tindakLanjut?: string;
  dokumentasi?: string;
  tahunPelajaran?: string;
  semester?: SemesterType;
  isConfidential: boolean;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingCase {
  id: string;
  nomorKasus: string;
  tanggalKejadian: string;
  studentId?: string;
  namaSiswa: string;
  kelas: string;
  kategori: string;
  deskripsi?: string;
  sumberInformasi?: string;
  prioritas: 'Rendah' | 'Sedang' | 'Tinggi' | 'Darurat';
  langkahPenanganan?: string;
  pihakTerlibat?: string;
  status: 'Baru' | 'Dalam asesmen' | 'Dalam penanganan' | 'Dalam pemantauan' | 'Dirujuk' | 'Selesai';
  rujukanKepada?: string;
  catatanRujukan?: string;
  catatanRahasia?: string;
  riwayatKomunikasi?: string;
  hasilPenyelesaian?: string;
  dokumentasi?: string;
  tahunPelajaran?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CaseFollowup {
  id: string;
  studentId?: string;
  namaSiswa: string;
  kelas: string;
  asalJenis: 'Layanan BK' | 'Kasus';
  asalId?: string;
  asalLabel?: string;
  permasalahan?: string;
  rencana: string;
  penanggungJawab?: string;
  tanggalRencana: string;
  tanggalPelaksanaan?: string;
  hasil?: string;
  status: 'Belum dilaksanakan' | 'Dijadwalkan' | 'Sedang dilaksanakan' | 'Selesai';
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudentHistory {
  id: string;
  studentId: string;
  namaSiswa?: string;
  kelas?: string;
  tanggal: string;
  kategori?: string;
  judul: string;
  catatan?: string;
  isConfidential: boolean;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingAgenda {
  id: string;
  namaKegiatan: string;
  tanggal: string;
  waktu?: string;
  tempat?: string;
  sasaranKelas?: string;
  deskripsi?: string;
  status: 'Terjadwal' | 'Berlangsung' | 'Selesai' | 'Ditunda' | 'Dibatalkan';
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingRpl {
  id: string;
  kelas: TingkatKelas;
  semester: SemesterType;
  bidangLayanan: BidangLayanan;
  jenisLayanan: string;
  topik: string;
  alokasiWaktu: string;
  tahunPelajaran?: string;
  rasional?: string;
  tujuanLayanan?: string;
  dimensiProfilLulusan?: string;
  materiLayanan?: string;
  pendekatanMetode?: string;
  mediaSumber?: string;
  langkahKegiatan?: string;
  pengalamanMemahami?: string;
  pengalamanMengaplikasi?: string;
  pengalamanMerefleksi?: string;
  prinsipPembelajaran?: string;
  asesmenAwal?: string;
  asesmenProses?: string;
  asesmenHasil?: string;
  refleksiSiswa?: string;
  evaluasiLayanan?: string;
  tindakLanjut?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingProgram {
  id: string;
  tipeProgram: 'Tahunan' | 'Semester';
  tahunPelajaran: string;
  semester?: 'Ganjil' | 'Genap' | 'Tahunan';
  bidangLayanan: BidangLayanan;
  komponenLayanan?: string;
  jenisKegiatan: string;
  dasarPenyusunan?: string;
  analisisKebutuhan?: string;
  tujuanProgram?: string;
  sasaran?: string;
  bulanPelaksanaan?: string;
  alokasiWaktu?: string;
  indikatorKeberhasilan?: string;
  targetKetercapaian?: string;
  statusPelaksanaan: 'Direncanakan' | 'Berjalan' | 'Terlaksana' | 'Ditunda';
  evaluasi?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AkpdQuestion {
  id: string;
  kode?: string;
  pertanyaan: string;
  bidangLayanan: BidangLayanan;
  opsiJawaban?: string;
  isActive: boolean;
  urutan?: number;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AkpdResponse {
  id: string;
  namaSiswa: string;
  nis?: string;
  kelas: string;
  tingkat?: TingkatKelas;
  semester: SemesterType;
  tahunPelajaran?: string;
  tanggalPengisian: string;
  skorPribadi: number;
  skorSosial: number;
  skorBelajar: number;
  skorKarier: number;
  totalYa?: number;
  totalButir?: number;
  jawabanMap?: Record<string, string>;
  createdBy: string;
  createdAt?: Timestamp;
}

export interface AkpdAnalysis {
  id: string;
  tahunPelajaran: string;
  semester: SemesterType;
  filterKelas?: string;
  jumlahResponden: number;
  persenPribadi?: number;
  persenSosial?: number;
  persenBelajar?: number;
  persenKarier?: number;
  prioritasUtama: string;
  rekomendasi?: string;
  createdBy: string;
  createdAt?: Timestamp;
}

export interface CounselingForm {
  id: string;
  jenisFormulir: string;
  nomorFormulir?: string;
  studentId?: string;
  namaSiswa?: string;
  kelas?: string;
  tanggal: string;
  dataIsian?: Record<string, string>;
  ringkasan?: string;
  isConfidential: boolean;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingLetter {
  id: string;
  jenisSurat: string;
  nomorSurat: string;
  tanggalSurat: string;
  studentId?: string;
  namaSiswa?: string;
  kelas?: string;
  namaOrangTua?: string;
  tujuanSurat?: string;
  perihal: string;
  keperluan?: string;
  isiSurat?: string;
  waktuPertemuan?: string;
  tempatPertemuan?: string;
  penandatangan?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CounselingReport {
  id: string;
  jenisLaporan: string;
  judul: string;
  periodeAwal?: string;
  periodeAkhir?: string;
  tahunPelajaran?: string;
  semester?: string;
  kelas?: string;
  ringkasan?: string;
  jumlahData?: number;
  createdBy: string;
  createdAt?: Timestamp;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName?: string;
  userRole?: string;
  action: string;
  module: string;
  detail?: string;
  createdAt?: Timestamp;
}

export type NavSectionId =
  | 'dashboard'
  | 'profil-sekolah'
  | 'data-siswa'
  | 'rekap-kelas'
  | 'riwayat-siswa'
  | 'layanan-bk'
  | 'kasus-rujukan'
  | 'tindak-lanjut'
  | 'agenda-bk'
  | 'jadwal-kbm'
  | 'rpl-generator'
  | 'rpl-cetak'
  | 'rpl-daftar'
  | 'rpl-siap-pakai'
  | 'akpd-digital'
  | 'akpd-rekap'
  | 'kalender-pendidikan'
  | 'paket-program-bk'
  | 'program-tahunan'
  | 'program-semester'
  | 'formulir-bk'
  | 'surat-koordinasi'
  | 'laporan-evaluasi'
  | 'pengaturan';
