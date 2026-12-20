export const JADWAL_KBM_PDF_URL = '/assets/aistudio/JADWAL_KBM_2627_a5dd9b6c.pdf';
export const JADWAL_KBM_PDF_FILENAME = 'JADWAL_KBM_SMPN_53_KOTA_BEKASI_2026_2027.pdf';

export type JadwalShift = 'Pagi' | 'Siang';
export type HariKerja = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';

export const HARI_KERJA_LIST: HariKerja[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

export const KELAS_PAGI = ['8.1', '8.2', '8.3', '8.4', '9.1', '9.2', '9.3'] as const;
export const KELAS_SIANG = ['7.1', '7.2', '7.3', '7.4'] as const;

export const JADWAL_KBM_META = {
  judul: 'JADWAL KEGIATAN INTRAKURIKULER',
  sekolah: 'SMP NEGERI 53 KOTA BEKASI',
  tahunPelajaran: '2026/2027',
  semester: 'SEMESTER GANJIL',
  kotaTanggal: 'Bekasi, 13 Juli 2026',
  kepalaSekolah: 'Arif Purnama, S.Pd.',
  nipKepalaSekolah: '19730311 201412 1 001',
  wakasekKurikulum: 'Rafida Meisari D., S.P.',
  nipWakasekKurikulum: '19810502 202521 2 021',
};

export interface TeacherCodeEntry {
  kode: string;
  nama: string;
  mapel: string;
  isBk?: boolean;
}

export const TEACHER_CODES: TeacherCodeEntry[] = [
  { kode: '1', nama: 'Arif Purnama, S.Pd.', mapel: 'B. Inggris' },
  { kode: '2A', nama: 'Umi Maslakah Yuniati, S.Pd.', mapel: 'Pend. Pancasila' },
  { kode: '2B', nama: 'Umi Maslakah Yuniati, S.Pd.', mapel: 'BTQ' },
  { kode: '3', nama: 'Dodi Pariz Wajdi, S.Pd.', mapel: 'IPA' },
  { kode: '4', nama: 'Findria Wisudaningtyas, S.Pd.', mapel: 'IPA' },
  { kode: '5', nama: 'Hari Maktoharibi, S.Pd.', mapel: 'BK', isBk: true },
  { kode: '6', nama: 'Harjanti Setyorini, S.Psi.', mapel: 'BK', isBk: true },
  { kode: '7A', nama: 'Ikbal Tawakal Apriadi, S.Pd.', mapel: 'B. Inggris' },
  { kode: '7B', nama: 'Ikbal Tawakal Apriadi, S.Pd.', mapel: 'B. Indonesia' },
  { kode: '8A', nama: 'Hadiman, S.Pd.', mapel: 'B. Sunda' },
  { kode: '8B', nama: 'Hadiman, S.Pd.', mapel: 'B. Indonesia' },
  { kode: '9', nama: 'Rafida MD, S.Pd.', mapel: 'Prakarya' },
  { kode: '10', nama: 'Hiza Novasandra, S.Pd.', mapel: 'PJOK' },
  { kode: '11A', nama: 'Anwar Fuad, S.Pd.I', mapel: 'PAI' },
  { kode: '11B', nama: 'Anwar Fuad, S.Pd.I', mapel: 'Informatika' },
  { kode: '11C', nama: 'Anwar Fuad, S.Pd.I', mapel: 'BTQ' },
  { kode: '12A', nama: 'Gina Anggraini, S.Pd.', mapel: 'B. Inggris' },
  { kode: '12B', nama: 'Gina Anggraini, S.Pd.', mapel: 'Prakarya' },
  { kode: '13', nama: 'Kristanto Yogi K, S.Pd.', mapel: 'B. Indonesia' },
  { kode: '14A', nama: 'Dina Mariana, S.Pd.', mapel: 'IPS' },
  { kode: '14B', nama: 'Dina Mariana, S.Pd.', mapel: 'Prakarya' },
  { kode: '15A', nama: 'Yuniarti Dwi Jayanti, S.Pd.', mapel: 'Matematika' },
  { kode: '15B', nama: 'Yuniarti Dwi Jayanti, S.Pd.', mapel: 'Informatika' },
  { kode: '16', nama: 'Gibran F. Hernanda, S.Pd.', mapel: 'IPS' },
  { kode: '17A', nama: 'M. Azhari Baihaqi, S.Pd.', mapel: 'Matematika' },
  { kode: '17B', nama: 'M. Azhari Baihaqi, S.Pd.', mapel: 'Informatika' },
  { kode: '18A', nama: 'Maria Ulfah, S.Ag', mapel: 'PABP PAI' },
  { kode: '18B', nama: 'Maria Ulfah, S.Ag', mapel: 'B. Indonesia' },
  { kode: '18C', nama: 'Maria Ulfah, S.Ag', mapel: 'BTQ' },
  { kode: '19A', nama: 'Yunita, S.Pd.', mapel: 'Matematika' },
  { kode: '19B', nama: 'Yunita, S.Pd.', mapel: 'Prakarya' },
  { kode: '20', nama: 'Ust. Dede Hilman, S.Pd.', mapel: 'BTQ' },
  { kode: '21', nama: 'Anton Alamina, S.Pd.', mapel: 'B. Inggris' },
];

export const TEACHER_CODE_MAP: Record<string, TeacherCodeEntry> = Object.fromEntries(
  TEACHER_CODES.map((entry) => [entry.kode, entry])
);

export const WALI_KELAS_MAP: Record<string, string> = {
  // Pagi (Kelas 8 & 9)
  '8.1': 'Yunita, S.Pd.',
  '8.2': 'Anwar Fuad, S.Pd.I',
  '8.3': 'Ikbal Tawakal Apriadi, S.Pd.',
  '8.4': 'Dodi Pariz Wajdi, S.Pd.',
  '9.1': 'Hadiman, S.Pd.',
  '9.2': 'Umi Maslakah Yuniati, S.Pd.',
  '9.3': 'Gibran F. Hernanda, S.Pd.',
  // Siang (Kelas 7)
  '7.1': 'Harjanti Setyorini, S.Psi.',
  '7.2': 'Gina Anggraini, S.Pd.',
  '7.3': 'Kristanto Yogi K, S.Pd.',
  '7.4': 'Maria Ulfah, S.Ag',
};

export interface ScheduleSlot {
  jamKe: string;
  waktu: string;
  specialLabel?: string; // e.g. ISTIRAHAT, PEMBIASAAN UPACARA BENDERA
  isBreak?: boolean;
  isReligious?: boolean; // BTQ / Dzuhur row
  cells?: string[]; // matches class columns order
}

export interface DaySchedule {
  hari: HariKerja;
  guruPiket: string;
  guruMenyambut?: string[];
  slots: ScheduleSlot[];
}

export const JADWAL_PAGI_DAYS: DaySchedule[] = [
  {
    hari: 'Senin',
    guruPiket: 'Hiza Novasandra, S.Pd.',
    guruMenyambut: ['Umi Maslakah Yuniati, S.Pd.', 'Harjanti Setyorini, S.Psi.', 'Hari Maktoharibi, S.Pd.'],
    slots: [
      { jamKe: '1', waktu: '06.45 - 07.50', specialLabel: 'PEMBIASAAN UPACARA BENDERA' },
      { jamKe: '2', waktu: '07.50 - 08.30', cells: ['18B', '11A', '17B', '16', '19A', '12A', '4'] },
      { jamKe: '3', waktu: '08.30 - 09.10', cells: ['18B', '11A', '17B', '16', '19A', '13', '4'] },
      { jamKe: '4', waktu: '09.10 - 09.50', cells: ['9', '18B', '8A', '15A', '12A', '13', '19A'] },
      { jamKe: '-', waktu: '09.50 - 10.15', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '10.15 - 10.55', cells: ['9', '2A', '8A', '15A', '12A', '5', '19A'] },
      { jamKe: '6', waktu: '10.55 - 11.35', cells: ['7A', '2A', '16', '8A', '4', '19A', '13'] },
      { jamKe: '7', waktu: '11.35 - 12.15', cells: ['7A', '5', '16', '8A', '4', '19A', '13'] },
      { jamKe: '-', waktu: '12.15 - 13.30', isReligious: true, cells: ['', '', '', 'Dzuhur / BTQ', 'Dzuhur / BTQ', '', ''] },
    ],
  },
  {
    hari: 'Selasa',
    guruPiket: 'Hadiman, S.Pd.',
    guruMenyambut: ['Ikbal Tawakal Apriadi, S.Pd.', 'Gibran F. Hernanda, S.Pd.', 'Yunita, S.Pd.'],
    slots: [
      { jamKe: '1', waktu: '06.45 - 07.50', specialLabel: 'PEMBIASAAN SENAM' },
      { jamKe: '2', waktu: '07.50 - 08.30', cells: ['4', '19A', '3', '13', '10', '2A', '16'] },
      { jamKe: '3', waktu: '08.30 - 09.10', cells: ['4', '19A', '3', '13', '10', '2A', '16'] },
      { jamKe: '4', waktu: '09.10 - 09.50', cells: ['6', '10', '7A', '3', '2A', '8A', '12A'] },
      { jamKe: '-', waktu: '09.50 - 10.15', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '10.15 - 10.55', cells: ['18B', '10', '7A', '3', '2A', '8A', '4'] },
      { jamKe: '6', waktu: '10.55 - 11.35', cells: ['11A', '7A', '14B', '17B', '13', '16', '4'] },
      { jamKe: '7', waktu: '11.35 - 12.15', cells: ['11A', '7A', '14B', '17B', '13', '16', '5'] },
      { jamKe: '-', waktu: '12.15 - 13.30', isReligious: true, cells: ['', 'Dzuhur / BTQ', '', '', '', 'Dzuhur / BTQ', ''] },
    ],
  },
  {
    hari: 'Rabu',
    guruPiket: 'Dodi Pariz Wajdi, S.Pd.',
    guruMenyambut: ['Rafida MD, S.Pd.', 'Hadiman, S.Pd.', 'Gina Anggraini, S.Pd.'],
    slots: [
      { jamKe: '1', waktu: '07.00 - 07.50', cells: ['10', '18B', '15A', '13', '8A', '19A', '12A'] },
      { jamKe: '2', waktu: '07.50 - 08.30', cells: ['10', '18B', '15A', '14B', '8A', '19A', '12A'] },
      { jamKe: '3', waktu: '08.30 - 09.10', cells: ['4', '16', '18B', '14B', '13', '10', '2A'] },
      { jamKe: '4', waktu: '09.10 - 09.50', cells: ['4', '16', '18B', '15A', '19A', '10', '2A'] },
      { jamKe: '-', waktu: '09.50 - 10.15', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '10.15 - 10.55', cells: ['14A', '7A', '16', '15A', '19A', '13', '9'] },
      { jamKe: '6', waktu: '10.55 - 11.35', cells: ['17B', '4', '2A', '7A', '16', '13', '9'] },
      { jamKe: '7', waktu: '11.35 - 12.15', cells: ['17B', '4', '2A', '7A', '5', '16', '13'] },
      { jamKe: '-', waktu: '12.15 - 13.30', isReligious: true, cells: ['', '', 'Dzuhur / BTQ', '', '', '', 'Dzuhur / BTQ'] },
    ],
  },
  {
    hari: 'Kamis',
    guruPiket: 'Anton Alamina, S.Pd.',
    guruMenyambut: ['Umi Maslakah Yuniati, S.Pd.', 'Kristanto Yogi K, S.Pd.', 'Gina Anggraini, S.Pd.', 'Anton Alamina, S.Pd.'],
    slots: [
      { jamKe: '1', waktu: '07.00 - 07.50', cells: ['2A', '17B', '18B', '7A', '11A', '13', '10'] },
      { jamKe: '2', waktu: '07.50 - 08.30', cells: ['2A', '17B', '3', '16', '11A', '4', '10'] },
      { jamKe: '3', waktu: '08.30 - 09.10', cells: ['19A', '18B', '3', '11A', '13', '4', '16'] },
      { jamKe: '4', waktu: '09.10 - 09.50', cells: ['19A', '18B', '7A', '11A', '13', '17B', '8A'] },
      { jamKe: '-', waktu: '09.50 - 10.15', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '10.15 - 10.55', cells: ['7A', '16', '5', '2A', '12A', '17B', '8A'] },
      { jamKe: '6', waktu: '10.55 - 11.35', cells: ['14A', '9', '11A', '2A', '4', '12A', '13'] },
      { jamKe: '7', waktu: '11.35 - 12.15', cells: ['14A', '9', '11A', '5', '4', '12A', '13'] },
      { jamKe: '-', waktu: '12.15 - 13.30', isReligious: true, cells: ['Dzuhur / BTQ', '', '', '', '', '', ''] },
    ],
  },
  {
    hari: 'Jumat',
    guruPiket: 'Hari Maktoharibi, S.Pd.',
    guruMenyambut: ['M. Azhari Baihaqi, S.Pd.', 'Anwar Fuad, S.Pd.I', 'Maria Ulfah, S.Ag'],
    slots: [
      { jamKe: '1', waktu: '07.00 - 07.50', cells: ['18B', '4', '10', '3', '17B', '11A', '19A'] },
      { jamKe: '2', waktu: '07.50 - 08.30', cells: ['18B', '4', '10', '3', '17B', '11A', '19A'] },
      { jamKe: '3', waktu: '08.30 - 09.10', cells: ['19A', '8A', '15A', '10', '9', '4', '17B'] },
      { jamKe: '4', waktu: '09.10 - 09.50', cells: ['19A', '8A', '15A', '10', '9', '4', '17B'] },
      { jamKe: '-', waktu: '09.50 - 10.15', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '10.15 - 10.55', cells: ['8A', '19A', '18B', '13', '16', '9', '11A'] },
      { jamKe: '6', waktu: '10.55 - 11.35', cells: ['8A', '19A', '18B', '13', '16', '9', '11A'] },
    ],
  },
];

export const JADWAL_SIANG_DAYS: DaySchedule[] = [
  {
    hari: 'Senin',
    guruPiket: 'Gibran F. Hernanda, S.Pd.',
    slots: [
      { jamKe: '-', waktu: '11.00 - 12.15', isReligious: true, cells: ['BTQ / Dzuhur', '', '', ''] },
      { jamKe: '1', waktu: '12.30 - 13.20', cells: ['14A', '15B', '3', '11B'] },
      { jamKe: '2', waktu: '13.20 - 13.55', cells: ['14A', '15B', '3', '11B'] },
      { jamKe: '3', waktu: '13.55 - 14.30', cells: ['8A', '17A', '18A', '13'] },
      { jamKe: '4', waktu: '14.30 - 15.05', cells: ['8A', '17A', '18A', '13'] },
      { jamKe: '-', waktu: '15.05 - 15.25', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '15.25 - 16.00', cells: ['7B', '10', '9', '2A'] },
      { jamKe: '6', waktu: '16.00 - 16.35', cells: ['6', '10', '9', '2A'] },
      { jamKe: '7', waktu: '16.35 - 17.15', specialLabel: 'UPACARA PENURUNAN BENDERA' },
    ],
  },
  {
    hari: 'Selasa',
    guruPiket: 'Harjanti Setyorini, S.Psi.',
    slots: [
      { jamKe: '-', waktu: '11.00 - 12.15', isReligious: true, cells: ['', 'BTQ / Dzuhur', '', ''] },
      { jamKe: '1', waktu: '12.30 - 13.20', cells: ['15B', '19B', '21', '3'] },
      { jamKe: '2', waktu: '13.20 - 13.55', cells: ['15B', '19B', '21', '3'] },
      { jamKe: '3', waktu: '13.55 - 14.30', cells: ['3', '8B', '13', '14A'] },
      { jamKe: '4', waktu: '14.30 - 15.05', cells: ['3', '8B', '13', '14A'] },
      { jamKe: '-', waktu: '15.05 - 15.25', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '15.25 - 16.00', cells: ['7B', '12A', '10', '18A'] },
      { jamKe: '6', waktu: '16.00 - 16.35', cells: ['7B', '12A', '10', '18A'] },
      { jamKe: '7', waktu: '16.35 - 17.15', specialLabel: 'PEMBIASAAN SENAM' },
    ],
  },
  {
    hari: 'Rabu',
    guruPiket: 'Gina Anggraini, S.Pd.',
    slots: [
      { jamKe: '-', waktu: '11.00 - 12.15', isReligious: true, cells: ['', '', 'BTQ / Dzuhur', ''] },
      { jamKe: '1', waktu: '12.30 - 13.20', cells: ['17A', '3', '14A', '15A'] },
      { jamKe: '2', waktu: '13.20 - 13.55', cells: ['17A', '3', '14A', '15A'] },
      { jamKe: '3', waktu: '13.55 - 14.30', cells: ['21', '8B', '3', '13'] },
      { jamKe: '4', waktu: '14.30 - 15.05', cells: ['21', '8B', '3', '13'] },
      { jamKe: '-', waktu: '15.05 - 15.25', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '15.25 - 16.00', cells: ['14A', '6', '13', '21'] },
      { jamKe: '6', waktu: '16.00 - 16.35', cells: ['11A', '14A', '15A', '9'] },
      { jamKe: '7', waktu: '16.35 - 17.15', cells: ['11A', '14A', '15A', '9'] },
    ],
  },
  {
    hari: 'Kamis',
    guruPiket: 'Maria Ulfah, S.Ag',
    slots: [
      { jamKe: '-', waktu: '11.00 - 12.15', isReligious: true, cells: ['', '', '', 'BTQ / Dzuhur'] },
      { jamKe: '1', waktu: '12.30 - 13.20', cells: ['19B', '17A', '8A', '15A'] },
      { jamKe: '2', waktu: '13.20 - 13.55', cells: ['19B', '17A', '8A', '15A'] },
      { jamKe: '3', waktu: '13.55 - 14.30', cells: ['7B', '18A', '21', '14A'] },
      { jamKe: '4', waktu: '14.30 - 15.05', cells: ['7B', '18A', '2A', '6'] },
      { jamKe: '-', waktu: '15.05 - 15.25', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '5', waktu: '15.25 - 16.00', cells: ['21', '12A', '2A', '13'] },
      { jamKe: '6', waktu: '16.00 - 16.35', cells: ['3', '8A', '11B', '10'] },
      { jamKe: '7', waktu: '16.35 - 17.15', cells: ['3', '8A', '11B', '10'] },
    ],
  },
  {
    hari: 'Jumat',
    guruPiket: 'Anwar Fuad, S.Pd.I',
    slots: [
      { jamKe: '1', waktu: '13.20 - 13.55', cells: ['17A', '3', '15A', '8A'] },
      { jamKe: '2', waktu: '13.55 - 14.30', cells: ['17A', '3', '15A', '8A'] },
      { jamKe: '3', waktu: '14.30 - 15.05', cells: ['2A', '8B', '14A', '3'] },
      { jamKe: '-', waktu: '15.05 - 15.25', specialLabel: 'ISTIRAHAT', isBreak: true },
      { jamKe: '4', waktu: '15.25 - 16.00', cells: ['2A', '14A', '6', '3'] },
      { jamKe: '5', waktu: '16.00 - 16.35', cells: ['10', '2A', '13', '21'] },
      { jamKe: '6', waktu: '16.35 - 17.15', cells: ['10', '2A', '13', '21'] },
    ],
  },
];

export const CATATAN_PAGI: string[] = [
  'MBG dilaksanakan oleh siswa dan guru jam pertama (10 menit).',
  'Literasi dimasukkan dalam kegiatan belajar setiap mapel (10 menit di awal pembelajaran).',
  'Kegiatan literasi bulanan (readathon) dilaksanakan setiap hari Senin minggu ke-4.',
  'Kegiatan pembiasaan Upacara Bendera dilaksanakan setiap hari Senin minggu ke 1–3.',
  'Pembiasaan Tadarus kelas 8 dan 9 dilaksanakan setiap hari Jumat jam 11.30–11.40 WIB dipimpin oleh guru mapel jam terakhir.',
];

export const CATATAN_SIANG: string[] = [
  'MBG dilaksanakan oleh siswa dan guru jam pertama (10 menit).',
  'Literasi dimasukkan dalam kegiatan belajar setiap mapel (10 menit di awal pembelajaran).',
  'Kegiatan literasi bulanan (readathon) dilaksanakan setiap hari Senin minggu ke-4.',
  'Kegiatan pembiasaan Upacara Bendera dilaksanakan setiap hari Senin minggu ke 1–3.',
  'Pembiasaan Tadarus kelas 7 dilaksanakan setiap hari Jumat jam 13.00–13.10 WIB dilanjutkan MBG dipimpin oleh Wali Kelas (khusus kelas 7.3 dipimpin oleh guru mapel jam pertama).',
];

export interface BkSessionEntry {
  shift: JadwalShift;
  hari: HariKerja;
  jamKe: string;
  waktu: string;
  kelas: string;
  kodeGuru: string;
  namaGuru: string;
  waliKelas: string;
}

export function getAllBkSessions(): BkSessionEntry[] {
  const results: BkSessionEntry[] = [];
  const collect = (days: DaySchedule[], kelasList: readonly string[], shift: JadwalShift) => {
    days.forEach((d) => {
      d.slots.forEach((s) => {
        if (!s.cells) return;
        s.cells.forEach((code, idx) => {
          const teacher = TEACHER_CODE_MAP[code];
          if (teacher?.isBk) {
            const kelas = kelasList[idx];
            results.push({
              shift,
              hari: d.hari,
              jamKe: s.jamKe,
              waktu: s.waktu,
              kelas,
              kodeGuru: code,
              namaGuru: teacher.nama,
              waliKelas: WALI_KELAS_MAP[kelas] || '-',
            });
          }
        });
      });
    });
  };
  collect(JADWAL_PAGI_DAYS, KELAS_PAGI, 'Pagi');
  collect(JADWAL_SIANG_DAYS, KELAS_SIANG, 'Siang');
  return results;
}

export function getCurrentHariKerja(date: Date = new Date()): HariKerja | null {
  const dow = date.getDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat
  if (dow >= 1 && dow <= 5) return HARI_KERJA_LIST[dow - 1];
  return null;
}

export function getGuruPiketForDay(hari: HariKerja): { pagi: string; siang: string } {
  const pagi = JADWAL_PAGI_DAYS.find((d) => d.hari === hari)?.guruPiket || '-';
  const siang = JADWAL_SIANG_DAYS.find((d) => d.hari === hari)?.guruPiket || '-';
  return { pagi, siang };
}
