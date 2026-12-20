/**
 * Data & definisi 9 Formulir Konseling BK (F-01 s.d. F-09)
 * dari dokumen yang diunggah: FORMULIR_KONSELING_SMPN_53_KOTA_BEKASI_53eb0ea9.pdf
 */

export const FORMULIR_KONSELING_PDF_URL =
  '/assets/aistudio/FORMULIR_KONSELING_SMPN_53_KOTA_BEKASI_53eb0ea9.pdf';

export const FORMULIR_KONSELING_PDF_FILENAME =
  'FORMULIR_KONSELING_SMPN_53_KOTA_BEKASI.pdf';

export type FormulirPdfCode =
  | 'F-01'
  | 'F-02'
  | 'F-03'
  | 'F-04'
  | 'F-05'
  | 'F-06'
  | 'F-07'
  | 'F-08'
  | 'F-09';

export interface FormulirPdfTemplate {
  code: FormulirPdfCode;
  /** Nama jenis formulir yang disimpan ke Firestore */
  jenisFormulir: string;
  title: string;
  subtitle: string;
  pageNumber: number;
  defaultConfidential: boolean;
  /** Field isian untuk mode Isi Digital (terhubung ke Firestore) */
  fields: string[];
  category: 'Persetujuan & Konseling' | 'Kelompok & Dukungan' | 'Layanan & Evaluasi' | 'Kunjungan Rumah';
}

export const FORMULIR_PDF_TEMPLATES: FormulirPdfTemplate[] = [
  {
    code: 'F-01',
    jenisFormulir: 'F-01 | Persetujuan Layanan Konseling',
    title: 'Persetujuan Layanan Konseling',
    subtitle: 'Dibacakan dan dijelaskan guru BK sebelum konseling dimulai.',
    pageNumber: 2,
    defaultConfidential: true,
    category: 'Persetujuan & Konseling',
    fields: [
      'Nama orang tua / wali',
      'Nomor yang bisa dihubungi',
      'Pernyataan Persetujuan (SETUJU / BELUM SETUJU)',
      'Pertanyaan atau permintaan khusus',
    ],
  },
  {
    code: 'F-02',
    jenisFormulir: 'F-02 | Catatan Konseling Individu',
    title: 'Catatan Konseling Individu',
    subtitle: 'Diisi guru BK setelah pertemuan. Tulis seperlunya; hindari rincian yang tidak diperlukan.',
    pageNumber: 3,
    defaultConfidential: true,
    category: 'Persetujuan & Konseling',
    fields: [
      'Kode / inisial murid',
      'Hari, tanggal, waktu',
      'Pertemuan ke-',
      'Asal permintaan (Datang sendiri / Dipanggil / Wali kelas / Orang tua)',
      'Bidang layanan (Pribadi / Sosial / Belajar / Karier)',
      'Tujuan pertemuan',
      'Gambaran umum masalah (ringkas, bukan diagnosis)',
      'Pendekatan / teknik yang dipakai',
      'Kesepakatan dan rencana tindakan murid',
      'Hasil: pemahaman, perasaan, dan rencana murid setelah konseling',
      'Tindak lanjut',
      'Jadwal pertemuan berikut',
      'Status (Lanjut / Selesai / Dirujuk)',
    ],
  },
  {
    code: 'F-03',
    jenisFormulir: 'F-03 | Bimbingan / Konseling Kelompok',
    title: 'Bimbingan / Konseling Kelompok',
    subtitle: 'Satu lembar untuk satu pertemuan kelompok.',
    pageNumber: 4,
    defaultConfidential: true,
    category: 'Kelompok & Dukungan',
    fields: [
      'Jenis (Bimbingan kelompok / Konseling kelompok)',
      'Hari, tanggal, waktu',
      'Tempat',
      'Topik / tujuan',
      'Daftar nama / inisial anggota dan kelas',
      'Catatan tahap Pembentukan',
      'Catatan tahap Peralihan',
      'Catatan tahap Kegiatan inti',
      'Catatan tahap Pengakhiran',
      'Hasil dan rencana lanjutan',
    ],
  },
  {
    code: 'F-04',
    jenisFormulir: 'F-04 | Identifikasi Kebutuhan dan Dukungan',
    title: 'Identifikasi Kebutuhan dan Dukungan',
    subtitle: 'Untuk merencanakan bantuan bagi satu murid.',
    pageNumber: 5,
    defaultConfidential: true,
    category: 'Kelompok & Dukungan',
    fields: [
      'Kode / inisial murid',
      'Sumber informasi (Angket / Wawancara / Observasi / Wali kelas / Orang tua)',
      'Kekuatan murid (hal baik yang bisa dikembangkan)',
      'Kebutuhan dukungan',
      'Rencana dukungan / tindakan & pihak terkait',
      'Jadwal tinjau & tanda kemajuan',
    ],
  },
  {
    code: 'F-05',
    jenisFormulir: 'F-05 | Pemantauan dan Tindak Lanjut',
    title: 'Pemantauan dan Tindak Lanjut',
    subtitle: 'Dipakai berulang setiap kali memantau perkembangan.',
    pageNumber: 6,
    defaultConfidential: true,
    category: 'Kelompok & Dukungan',
    fields: [
      'Kode / inisial murid',
      'Tujuan pendampingan',
      'Catatan tindakan & perkembangan',
      'Langkah selanjutnya',
    ],
  },
  {
    code: 'F-06',
    jenisFormulir: 'F-06 | Kartu Permohonan Konseling (diisi murid)',
    title: 'Kartu Permohonan Konseling (diisi murid)',
    subtitle: 'Gunting menjadi dua. Murid mengisi lalu menyerahkan langsung kepada guru BK.',
    pageNumber: 7,
    defaultConfidential: true,
    category: 'Persetujuan & Konseling',
    fields: [
      'Topik pembicaraan (Diri sendiri / Pertemanan / Belajar / Cita-cita / Lainnya)',
      'Waktu murid tersedia',
      'Tingkat urgensi (Bisa menunggu / Minggu ini / Hari ini juga)',
    ],
  },
  {
    code: 'F-07',
    jenisFormulir: 'F-07 | Daftar Hadir Layanan Klasikal',
    title: 'Daftar Hadir Layanan Klasikal',
    subtitle: 'Satu lembar untuk satu kelas.',
    pageNumber: 8,
    defaultConfidential: false,
    category: 'Layanan & Evaluasi',
    fields: [
      'Topik layanan / kode RPL',
      'Jumlah hadir / izin / sakit / alpa',
      'Catatan pelaksanaan kelas',
    ],
  },
  {
    code: 'F-08',
    jenisFormulir: 'F-08 | Penilaian Layanan oleh Murid',
    title: 'Penilaian Layanan oleh Murid',
    subtitle: 'Diisi murid setelah layanan. Tidak perlu menulis nama.',
    pageNumber: 9,
    defaultConfidential: false,
    category: 'Layanan & Evaluasi',
    fields: [
      'Topik layanan',
      'Skor 1. Saya memahami isi layanan (1-4)',
      'Skor 2. Penjelasan guru BK mudah dimengerti (1-4)',
      'Skor 3. Kegiatannya membuat saya mau terlibat (1-4)',
      'Skor 4. Saya merasa aman menyampaikan pendapat (1-4)',
      'Skor 5. Layanan ini bermanfaat bagi saya (1-4)',
      'Skor 6. Saya tahu satu hal yang akan saya lakukan (1-4)',
      'Hal yang paling diingat atau disukai',
      'Satu hal yang akan dilakukan setelah ini',
      'Saran, atau hal yang ingin dibicarakan dengan guru BK',
    ],
  },
  {
    code: 'F-09',
    jenisFormulir: 'F-09 | Laporan Kunjungan Rumah',
    title: 'Laporan Kunjungan Rumah',
    subtitle: 'Diisi setelah kunjungan. Beri tahu orang tua/wali sebelum berkunjung (lihat surat S-03).',
    pageNumber: 10,
    defaultConfidential: true,
    category: 'Kunjungan Rumah',
    fields: [
      'Nama / inisial murid',
      'Hari, tanggal, waktu',
      'Alamat kunjungan',
      'Ditemui oleh',
      'Petugas yang berkunjung',
      'Tujuan kunjungan',
      'Hal penting yang diperoleh (sesuai kebutuhan layanan)',
      'Kesepakatan dengan orang tua / wali',
      'Tindak lanjut dan jadwal',
    ],
  },
];

export const FORMULIR_PDF_CARAPAKAI = [
  'Cari formulir yang dibutuhkan pada daftar di bawah dan lihat nomor halamannya.',
  'Klik "Pratinjau & Cetak" untuk mencetak langsung ke kertas A4, atau klik "Lihat PDF Asli" untuk membuka file PDF yang diunggah.',
  'Isi dengan tulisan tangan setelah dicetak, atau klik "Isi Digital" agar data tersimpan otomatis di database SIM-BK.',
  'Simpan lembar yang sudah terisi di lemari terkunci. Jangan dibagikan kepada pihak yang tidak berwenang.',
];

export const FORMULIR_F08_STATEMENTS = [
  'Saya memahami isi layanan.',
  'Penjelasan guru BK mudah dimengerti.',
  'Kegiatannya membuat saya mau terlibat.',
  'Saya merasa aman menyampaikan pendapat.',
  'Layanan ini bermanfaat bagi saya.',
  'Saya tahu satu hal yang akan saya lakukan.',
];

export function getFormulirPdfTemplateByJenis(jenis: string): FormulirPdfTemplate | undefined {
  return FORMULIR_PDF_TEMPLATES.find((t) => t.jenisFormulir === jenis || jenis.startsWith(t.code));
}
