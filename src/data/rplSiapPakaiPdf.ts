import type { BidangLayanan, SemesterType, TingkatKelas } from '../types/models';

export const RPL_SIAP_PAKAI_PDF_URL =
  '/assets/aistudio/RPL_BK_SMP-MTs.docx_501f9530.pdf';

export const RPL_SIAP_PAKAI_PDF_FILENAME = 'RPL_BK_SMP-MTs_Siap_Pakai.pdf';

export const RPL_SIAP_PAKAI_CARAPAKAI = [
  'Lihat daftar di bawah, pilih topik yang dibutuhkan (SMP-01 s.d. SMP-08).',
  'Klik "Pratinjau & Cetak A4" untuk mencetak lengkap beserta Lampiran 1–3 dengan identitas otomatis SMP Negeri 53 Kota Bekasi.',
  'Klik "Simpan ke Perpustakaan" atau "Impor Semua" agar seluruh RPL masuk ke database dan siap dipakai di Generator / Cetak Otomatis.',
  'Setelah mengajar, catat pelaksanaan layanan di menu LAYANAN BK.',
];

export const RPL_SIAP_PAKAI_REFERENSI =
  'Disusun dengan mengacu pada Permendikbud No. 111 Tahun 2014 (Bimbingan dan Konseling), Permendikdasmen No. 10 Tahun 2025 (8 dimensi profil lulusan), No. 13 Tahun 2025 (pembelajaran mendalam), dan No. 1 Tahun 2026 (Standar Proses). Ini contoh siap pakai; sesuaikan dengan hasil asesmen kebutuhan murid dan kebijakan sekolah.';

export interface RplStepRow {
  tahap: string;
  subLabel?: string;
  kegiatan: string[];
  menit: number;
}

export interface RplPdfTemplate {
  code: string;
  topik: string;
  kelas: TingkatKelas;
  semester: SemesterType;
  bidangLayanan: BidangLayanan;
  komponen: string;
  bentuk: string;
  fungsi: string;
  sasaran: string;
  waktu: string;
  profilLulusan: string;
  prinsip: string;
  pageStart: number;
  pageEnd: number;
  tujuanUmum: string;
  tujuanKhusus: string[];
  materiPokok: string;
  metodeTeknik: string;
  mediaTempat: string;
  langkah: RplStepRow[];
  asesmenAwal: string;
  evaluasiProses: string;
  evaluasiHasil: string[];
  tindakLanjut: string;
  lampiran1Materi: { pokok: string; penjelasan: string }[];
  lampiran2LembarKerja: string[];
}

export const RPL_SIAP_PAKAI_TEMPLATES: RplPdfTemplate[] = [
  {
    code: 'SMP-01',
    topik: 'Mengenal Potensi Diri',
    kelas: 'VII',
    semester: 'Ganjil',
    bidangLayanan: 'Pribadi',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pemahaman',
    sasaran: 'SMP/MTs, Kelas VII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kemandirian; Penalaran Kritis',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 2,
    pageEnd: 3,
    tujuanUmum: 'Murid memahami kekuatan dan hal yang perlu dikembangkan dari dirinya.',
    tujuanKhusus: [
      'Murid mengidentifikasi minimal tiga kekuatan diri.',
      'Murid menentukan satu hal yang ingin dikembangkan.',
      'Murid menyusun langkah kecil untuk mengasah potensinya.',
    ],
    materiPokok: 'Potensi diri; Cara mengenalinya; Ragam kecerdasan; Pola pikir bertumbuh (uraian di Lampiran 1)',
    metodeTeknik: 'Diskusi kelompok, permainan Jendela Diri, refleksi',
    mediaTempat: 'Lembar kerja Jendela Diri, kertas tempel, tayangan singkat. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Kegiatan apa yang membuatmu lupa waktu karena menikmatinya?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Guru menjelaskan potensi dan ragam kecerdasan dengan contoh tokoh lokal.',
          'Murid menandai kecerdasan yang paling terasa pada dirinya.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Murid mengisi Jendela Diri, lalu teman menuliskan satu kelebihan yang mereka lihat.',
          'Murid menyusun rencana latihan dua minggu.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid membandingkan pandangannya dengan masukan teman.',
          'Murid menuliskan perasaan saat menerima apresiasi.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi mengenal potensi diri.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Potensi diri', penjelasan: 'Kemampuan yang sudah tampak maupun yang masih bisa tumbuh bila dilatih.' },
      { pokok: 'Cara mengenalinya', penjelasan: 'Perhatikan kegiatan yang membuatmu betah, minta masukan teman dan keluarga, coba hal baru.' },
      { pokok: 'Ragam kecerdasan', penjelasan: 'Bahasa, logika, gerak, musik, ruang, bergaul, dan memahami diri.' },
      { pokok: 'Pola pikir bertumbuh', penjelasan: 'Kata belum bisa berbeda dengan tidak bisa.' },
    ],
    lampiran2LembarKerja: [
      '1. Tulis tiga kekuatanmu dan buktinya.',
      '2. Apa kelebihan yang disebut temanmu?',
      '3. Hal apa yang ingin kamu kembangkan?',
      '4. Langkah dua minggu ke depan.',
    ],
  },
  {
    code: 'SMP-02',
    topik: 'Mengelola Emosi dan Stres',
    kelas: 'VIII',
    semester: 'Genap',
    bidangLayanan: 'Pribadi',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pencegahan',
    sasaran: 'SMP/MTs, Kelas VIII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kesehatan; Kemandirian',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 4,
    pageEnd: 5,
    tujuanUmum: 'Murid mampu mengenali pemicu emosi dan memilih respons yang sehat.',
    tujuanKhusus: [
      'Murid mengidentifikasi pemicu emosi dan stres yang sering dialami.',
      'Murid mempraktikkan teknik jeda: berhenti, napas, pikir, pilih.',
      'Murid mengetahui kapan dan ke mana mencari bantuan.',
    ],
    materiPokok: 'Emosi itu informasi; Pemicu dan respons; Teknik jeda; Dukungan (uraian di Lampiran 1)',
    metodeTeknik: 'Studi kasus, latihan napas, diskusi',
    mediaTempat: 'Kartu kasus, termometer emosi, lembar kerja. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Kalau perasaanmu hari ini diberi angka 1 sampai 10, berapa dan mengapa?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid memetakan emosi pada termometer emosi.',
          'Guru menjelaskan hubungan kejadian, pikiran, perasaan, dan tindakan.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Kelompok membahas kartu kasus lalu menyusun respons sehat.',
          'Murid berlatih teknik jeda dan relaksasi otot sederhana.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menulis respons lama yang ingin diganti.',
          'Murid memilih satu orang pendukung yang akan dihubungi bila perlu.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi mengelola emosi dan stres.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Emosi itu informasi', penjelasan: 'Marah, cemas, dan kecewa memberi tahu ada kebutuhan yang perlu diperhatikan.' },
      { pokok: 'Pemicu dan respons', penjelasan: 'Antara kejadian dan tindakan ada ruang untuk memilih.' },
      { pokok: 'Teknik jeda', penjelasan: 'Berhenti, tarik napas pelan, pikirkan akibat, pilih tindakan.' },
      { pokok: 'Dukungan', penjelasan: 'Teman tepercaya, keluarga, wali kelas, dan guru BK.' },
    ],
    lampiran2LembarKerja: [
      '1. Tulis satu kejadian yang memicu emosimu.',
      '2. Apa pikiran, perasaan, dan tindakanmu saat itu?',
      '3. Respons sehat apa yang bisa dipilih?',
      '4. Siapa pendukungmu?',
    ],
  },
  {
    code: 'SMP-03',
    topik: 'Bersama Mencegah Perundungan',
    kelas: 'VII',
    semester: 'Ganjil',
    bidangLayanan: 'Sosial',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pencegahan',
    sasaran: 'SMP/MTs, Kelas VII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kewargaan; Kolaborasi; Komunikasi',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 6,
    pageEnd: 7,
    tujuanUmum: 'Murid berperan aktif menciptakan kelas yang aman dan bebas perundungan.',
    tujuanKhusus: [
      'Murid menjelaskan bentuk dan dampak perundungan.',
      'Murid membedakan peran pelaku, korban, penonton, dan pembela.',
      'Murid menyusun tindakan aman sebagai pembela.',
    ],
    materiPokok: 'Ciri perundungan; Bentuk; Peran penonton; Cara membela yang aman (uraian di Lampiran 1)',
    metodeTeknik: 'Diskusi kasus, bermain peran, deklarasi kelas',
    mediaTempat: 'Video atau cerita kasus, kertas plano, spidol. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Apa yang biasanya dilakukan teman sekelas saat ada yang diejek?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid menyimak cerita kasus dan mengidentifikasi peran tiap tokoh.',
          'Guru menjelaskan bentuk serta alur pelaporan di sekolah.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Kelompok memeragakan ulang kasus dengan hadirnya pembela.',
          'Kelas merumuskan kesepakatan kelas aman.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid merefleksi peran yang pernah ia ambil tanpa harus menyebut nama.',
          'Murid menandatangani kesepakatan kelas.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi bersama mencegah perundungan.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Ciri perundungan', penjelasan: 'Ada niat menyakiti, berulang atau berpotensi berulang, dan kekuatan tidak seimbang.' },
      { pokok: 'Bentuk', penjelasan: 'Fisik, verbal, sosial, dan perundungan siber.' },
      { pokok: 'Peran penonton', penjelasan: 'Diam dapat membuat pelaku merasa didukung. Pembela mengubah keadaan.' },
      { pokok: 'Cara membela yang aman', penjelasan: 'Alihkan, ajak korban pergi, kumpulkan bukti, lapor kepada orang dewasa.' },
    ],
    lampiran2LembarKerja: [
      '1. Sebutkan bentuk perundungan pada cerita.',
      '2. Apa dampaknya bagi korban?',
      '3. Sebagai pembela, apa yang aman kamu lakukan?',
      '4. Satu komitmenmu.',
    ],
  },
  {
    code: 'SMP-04',
    topik: 'Bijak dan Aman Bermedia Sosial',
    kelas: 'VIII',
    semester: 'Ganjil',
    bidangLayanan: 'Sosial',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pencegahan',
    sasaran: 'SMP/MTs, Kelas VIII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kewargaan; Penalaran Kritis; Komunikasi',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 8,
    pageEnd: 9,
    tujuanUmum: 'Murid menggunakan media sosial secara santun, aman, dan bertanggung jawab.',
    tujuanKhusus: [
      'Murid mengenali risiko jejak digital.',
      'Murid menerapkan saring sebelum sharing.',
      'Murid mengatur privasi akun dan tahu cara melapor.',
    ],
    materiPokok: 'Jejak digital; Saring sebelum sharing; Privasi; Bila diganggu (uraian di Lampiran 1)',
    metodeTeknik: 'Studi kasus, kuis hoaks, diskusi',
    mediaTempat: 'Contoh unggahan tiruan, kartu kuis, lembar kerja. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Pernahkah kamu menyesal setelah mengunggah atau meneruskan sesuatu?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid memeriksa contoh unggahan tiruan dan menebak mana yang hoaks.',
          'Guru menjelaskan jejak digital dan privasi.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Kelompok memperbaiki komentar kasar menjadi komentar santun.',
          'Murid memeriksa daftar cek privasi akun.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menilai kebiasaan digitalnya sendiri.',
          'Murid memilih satu pengaturan atau kebiasaan yang diubah hari ini.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi bijak dan aman bermedia sosial.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Jejak digital', penjelasan: 'Unggahan dapat disalin dan sulit dihapus sepenuhnya.' },
      { pokok: 'Saring sebelum sharing', penjelasan: 'Cek sumber, kebenaran, manfaat, dan perasaan orang yang disebut.' },
      { pokok: 'Privasi', penjelasan: 'Gunakan sandi kuat, jangan bagikan kode verifikasi, batasi siapa yang melihat.' },
      { pokok: 'Bila diganggu', penjelasan: 'Simpan bukti, blokir, laporkan, dan ceritakan kepada orang dewasa.' },
    ],
    lampiran2LembarKerja: [
      '1. Apa risiko dari contoh unggahan?',
      '2. Ubah komentar kasar menjadi santun.',
      '3. Apa yang kamu cek sebelum membagikan informasi?',
      '4. Kebiasaan yang kamu ubah.',
    ],
  },
  {
    code: 'SMP-05',
    topik: 'Mengatur Waktu Belajar',
    kelas: 'VII',
    semester: 'Genap',
    bidangLayanan: 'Belajar',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pengembangan',
    sasaran: 'SMP/MTs, Kelas VII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kemandirian; Penalaran Kritis',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 10,
    pageEnd: 11,
    tujuanUmum: 'Murid mampu menyusun dan menjalankan jadwal belajar yang realistis.',
    tujuanKhusus: [
      'Murid mengenali pencuri waktu belajarnya.',
      'Murid memilah tugas berdasarkan penting dan mendesak.',
      'Murid menyusun jadwal mingguan.',
    ],
    materiPokok: 'Pencuri waktu; Penting dan mendesak; Belajar fokus; Jadwal realistis (uraian di Lampiran 1)',
    metodeTeknik: 'Diskusi, latihan matriks prioritas, praktik',
    mediaTempat: 'Lembar matriks prioritas, lembar jadwal mingguan. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Tugas apa yang paling sering kamu tunda, dan apa alasannya?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid mencatat pemakaian waktu kemarin.',
          'Guru menjelaskan matriks prioritas dan teknik belajar fokus.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Murid memasukkan tugasnya ke matriks prioritas.',
          'Murid menyusun jadwal satu minggu dan meminta masukan teman.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menemukan satu pencuri waktu terbesar.',
          'Murid menentukan cara mengingatkan diri.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi mengatur waktu belajar.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Pencuri waktu', penjelasan: 'Gawai, menunda, dan tidak punya rencana.' },
      { pokok: 'Penting dan mendesak', penjelasan: 'Kerjakan yang penting sebelum menjadi mendesak.' },
      { pokok: 'Belajar fokus', penjelasan: '25 menit fokus lalu 5 menit istirahat.' },
      { pokok: 'Jadwal realistis', penjelasan: 'Sisakan waktu untuk ibadah, keluarga, istirahat, dan hobi.' },
    ],
    lampiran2LembarKerja: [
      '1. Tulis pemakaian waktumu kemarin.',
      '2. Isi matriks: penting dan mendesak.',
      '3. Susun jadwal satu minggu.',
      '4. Apa pencuri waktumu dan cara mengatasinya?',
    ],
  },
  {
    code: 'SMP-06',
    topik: 'Siap Menghadapi Ujian dengan Tenang',
    kelas: 'IX',
    semester: 'Genap',
    bidangLayanan: 'Belajar',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pencegahan',
    sasaran: 'SMP/MTs, Kelas IX, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kemandirian; Kesehatan; Keimanan dan Ketakwaan',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 12,
    pageEnd: 13,
    tujuanUmum: 'Murid menyiapkan diri menghadapi asesmen dengan strategi dan sikap yang sehat.',
    tujuanKhusus: [
      'Murid menyusun rencana persiapan ujian.',
      'Murid mempraktikkan satu cara mengurangi cemas.',
      'Murid berkomitmen mengerjakan ujian secara jujur.',
    ],
    materiPokok: 'Cicil belajar; Latihan mengingat; Jaga tubuh; Jujur (uraian di Lampiran 1)',
    metodeTeknik: 'Diskusi, latihan relaksasi, praktik menyusun rencana',
    mediaTempat: 'Lembar rencana belajar, contoh peta konsep. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Apa yang paling kamu khawatirkan saat mendengar kata ujian?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid membandingkan cara belajar semalam suntuk dan belajar dicicil.',
          'Guru memperkenalkan latihan mengingat dan peta konsep.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Murid menyusun rencana tiga minggu sebelum ujian.',
          'Kelas berlatih napas tenang dan kalimat positif.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menuliskan kekhawatiran dan satu tindakan untuk menjawabnya.',
          'Murid menilai kesiapan dirinya.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi menghadapi ujian dengan tenang.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Cicil belajar', penjelasan: 'Ulang materi sedikit demi sedikit dengan jeda.' },
      { pokok: 'Latihan mengingat', penjelasan: 'Tutup buku lalu jelaskan kembali atau kerjakan soal.' },
      { pokok: 'Jaga tubuh', penjelasan: 'Tidur cukup, sarapan, dan bergerak.' },
      { pokok: 'Jujur', penjelasan: 'Hasil yang jujur menunjukkan bagian yang masih perlu dibantu.' },
    ],
    lampiran2LembarKerja: [
      '1. Mata pelajaran yang perlu diprioritaskan.',
      '2. Rencana belajar tiga minggu.',
      '3. Cara menenangkan diri saat cemas.',
      '4. Komitmen kejujuranmu.',
    ],
  },
  {
    code: 'SMP-07',
    topik: 'Mengenali Minat dan Bakat',
    kelas: 'VIII',
    semester: 'Genap',
    bidangLayanan: 'Karier',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pemahaman',
    sasaran: 'SMP/MTs, Kelas VIII, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Kemandirian; Kreativitas',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 14,
    pageEnd: 15,
    tujuanUmum: 'Murid mengaitkan minat dan bakat dengan pilihan kegiatan serta karier.',
    tujuanKhusus: [
      'Murid membedakan minat dan bakat.',
      'Murid menemukan kelompok minat yang paling menonjol.',
      'Murid memilih satu kegiatan untuk mencoba minatnya.',
    ],
    materiPokok: 'Minat; Bakat; Enam kelompok minat; Mencoba (uraian di Lampiran 1)',
    metodeTeknik: 'Angket minat sederhana, diskusi, berbagi cerita',
    mediaTempat: 'Lembar angket minat, daftar ekstrakurikuler. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Konten apa yang paling sering kamu cari tanpa disuruh?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid mempelajari enam kelompok minat beserta contoh pekerjaannya.',
          'Guru menegaskan angket adalah gambaran awal, bukan penentu nasib.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Murid mengisi angket minat sederhana dan menghitung hasilnya.',
          'Kelompok dengan minat sama mendaftar pekerjaan yang sesuai.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menilai apakah hasil angket sesuai pengalamannya.',
          'Murid memilih satu kegiatan untuk dicoba semester ini.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi mengenali minat dan bakat.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'Minat', penjelasan: 'Hal yang disukai dan ingin diketahui lebih jauh.' },
      { pokok: 'Bakat', penjelasan: 'Kemudahan mempelajari sesuatu yang makin kuat bila dilatih.' },
      { pokok: 'Enam kelompok minat', penjelasan: 'Praktik, meneliti, seni, sosial, memimpin, dan administrasi (model RIASEC).' },
      { pokok: 'Mencoba', penjelasan: 'Ekstrakurikuler dan proyek kecil membantu memastikan minat.' },
    ],
    lampiran2LembarKerja: [
      '1. Tiga kegiatan yang paling kamu minati.',
      '2. Hal yang mudah kamu pelajari.',
      '3. Kelompok minat terkuatmu.',
      '4. Kegiatan yang akan kamu coba.',
    ],
  },
  {
    code: 'SMP-08',
    topik: 'Memilih Sekolah Lanjutan: SMA, MA, atau SMK',
    kelas: 'IX',
    semester: 'Ganjil',
    bidangLayanan: 'Karier',
    komponen: 'Layanan Dasar',
    bentuk: 'Bimbingan Klasikal',
    fungsi: 'Pemahaman',
    sasaran: 'SMP/MTs, Kelas IX, Fase D',
    waktu: '2 x 40 menit',
    profilLulusan: 'Penalaran Kritis; Kemandirian; Komunikasi',
    prinsip: 'Berkesadaran, bermakna, menggembirakan',
    pageStart: 16,
    pageEnd: 17,
    tujuanUmum: 'Murid mampu memilih sekolah lanjutan berdasarkan informasi dan kondisi dirinya.',
    tujuanKhusus: [
      'Murid menjelaskan perbedaan SMA, MA, dan SMK.',
      'Murid membandingkan minimal dua pilihan sekolah.',
      'Murid mendiskusikan pilihan bersama orang tua.',
    ],
    materiPokok: 'SMA dan MA; SMK; Pertimbangan; Jalur penerimaan (uraian di Lampiran 1)',
    metodeTeknik: 'Diskusi, tabel perbandingan, tanya jawab',
    mediaTempat: 'Brosur sekolah, lembar perbandingan. Ruang kelas atau ruang BK.',
    langkah: [
      {
        tahap: 'Awal',
        menit: 10,
        kegiatan: [
          'Salam, doa, cek kehadiran, dan menanyakan kabar.',
          'Menyampaikan tujuan layanan, manfaatnya, dan menyepakati aturan bersama (berkesadaran).',
          'Pemanasan singkat, lalu pertanyaan pemantik: Sekolah mana yang terlintas pertama kali, dan dari mana kamu mengetahuinya?',
        ],
      },
      {
        tahap: 'Inti 1',
        subLabel: 'Memahami',
        menit: 20,
        kegiatan: [
          'Murid menyimak perbedaan jalur pendidikan.',
          'Guru menunjukkan cara mencari informasi dari sumber resmi.',
        ],
      },
      {
        tahap: 'Inti 2',
        subLabel: 'Mengaplikasi',
        menit: 32,
        kegiatan: [
          'Murid mengisi tabel perbandingan dua sekolah.',
          'Berpasangan, murid berlatih menyampaikan pilihan kepada orang tua.',
        ],
      },
      {
        tahap: 'Inti 3',
        subLabel: 'Merefleksi',
        menit: 10,
        kegiatan: [
          'Murid menilai alasan pilihannya: ikut teman atau sesuai diri.',
          'Murid mencatat informasi yang masih perlu dicari.',
        ],
      },
      {
        tahap: 'Penutup',
        menit: 8,
        kegiatan: [
          'Murid menyimpulkan satu hal yang dipelajari.',
          'Guru BK memberi penguatan dan menginformasikan layanan konseling bagi yang memerlukan.',
          'Doa dan salam.',
        ],
      },
    ],
    asesmenAwal: 'Jawaban murid atas pertanyaan pemantik.',
    evaluasiProses:
      'Keterlibatan dan antusiasme murid selama kegiatan. Keaktifan bertanya, menjawab, atau berpendapat dengan aman. Kesesuaian waktu, metode, dan media dengan rencana. (Lampiran 3)',
    evaluasiHasil: [
      'Pemahaman: murid dapat menjelaskan kembali inti materi memilih sekolah lanjutan: SMA, MA, atau SMK.',
      'Perasaan: murid menyatakan nyaman dan merasakan manfaat layanan.',
      'Tindakan: murid menuliskan satu langkah nyata dan melakukannya.',
    ],
    tindakLanjut:
      'Murid yang belum mencapai tujuan atau memerlukan pendampingan dijadwalkan untuk bimbingan kelompok atau konseling.',
    lampiran1Materi: [
      { pokok: 'SMA dan MA', penjelasan: 'Banyak menyiapkan studi lanjut; MA memuat porsi keagamaan lebih banyak.' },
      { pokok: 'SMK', penjelasan: 'Menyiapkan keahlian kerja tertentu dan tetap bisa kuliah.' },
      { pokok: 'Pertimbangan', penjelasan: 'Minat, kemampuan, biaya, jarak, program keahlian, dan peluang beasiswa.' },
      { pokok: 'Jalur penerimaan', penjelasan: 'Cek ketentuan penerimaan murid baru dari dinas atau sekolah tujuan.' },
    ],
    lampiran2LembarKerja: [
      '1. Dua sekolah pilihanmu.',
      '2. Kelebihan dan kekurangan masing-masing.',
      '3. Pendapat orang tua.',
      '4. Informasi yang masih dicari.',
    ],
  },
];

export const RPL_EVALUASI_PROSES_ASPEK = [
  'Keterlibatan dan antusiasme murid selama kegiatan.',
  'Keaktifan bertanya, menjawab, atau berpendapat dengan aman.',
  'Kesesuaian waktu, metode, dan media dengan rencana.',
];

export const RPL_EVALUASI_HASIL_PERNYATAAN = [
  'Saya memahami materi layanan hari ini.',
  'Saya merasa nyaman mengikuti kegiatan.',
  'Kegiatan ini bermanfaat bagi saya.',
  'Saya punya satu langkah nyata yang akan saya lakukan.',
  'Saya ingin berbicara lebih lanjut dengan guru BK.',
];

/** Konversi template RPL Siap Pakai ke payload Firestore counseling_rpl */
export function rplTemplateToFirestorePayload(tpl: RplPdfTemplate, tahunPelajaran: string) {
  const langkahStr = tpl.langkah
    .map(
      (s) =>
        `${s.tahap}${s.subLabel ? ` (${s.subLabel})` : ''} [${s.menit} Menit]\n${s.kegiatan
          .map((k) => `• ${k}`)
          .join('\n')}`
    )
    .join('\n\n');

  const memahami = tpl.langkah.find((s) => s.subLabel === 'Memahami')?.kegiatan.join('\n') || '';
  const mengaplikasi = tpl.langkah.find((s) => s.subLabel === 'Mengaplikasi')?.kegiatan.join('\n') || '';
  const merefleksi = tpl.langkah.find((s) => s.subLabel === 'Merefleksi')?.kegiatan.join('\n') || '';

  const materiLengkap = [
    `Pokok Materi: ${tpl.materiPokok}`,
    '',
    'LAMPIRAN 1 — URAIAN MATERI:',
    ...tpl.lampiran1Materi.map((m) => `• ${m.pokok}: ${m.penjelasan}`),
    '',
    'LAMPIRAN 2 — LEMBAR KERJA MURID:',
    ...tpl.lampiran2LembarKerja,
  ].join('\n');

  return {
    kelas: tpl.kelas,
    semester: tpl.semester,
    bidangLayanan: tpl.bidangLayanan,
    jenisLayanan: tpl.bentuk,
    topik: `${tpl.code} | ${tpl.topik}`,
    alokasiWaktu: tpl.waktu,
    tahunPelajaran,
    rasional: `Layanan ${tpl.bentuk} (${tpl.komponen}, fungsi ${tpl.fungsi.toLowerCase()}) untuk peserta didik ${tpl.sasaran} pada topik "${tpl.topik}". ${RPL_SIAP_PAKAI_REFERENSI}`,
    tujuanLayanan: `Tujuan umum: ${tpl.tujuanUmum}\n${tpl.tujuanKhusus.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
    dimensiProfilLulusan: tpl.profilLulusan,
    materiLayanan: materiLengkap,
    pendekatanMetode: tpl.metodeTeknik,
    mediaSumber: tpl.mediaTempat,
    langkahKegiatan: langkahStr,
    pengalamanMemahami: memahami,
    pengalamanMengaplikasi: mengaplikasi,
    pengalamanMerefleksi: merefleksi,
    prinsipPembelajaran: tpl.prinsip,
    asesmenAwal: tpl.asesmenAwal,
    asesmenProses: tpl.evaluasiProses,
    asesmenHasil: tpl.evaluasiHasil.map((h) => `• ${h}`).join('\n'),
    refleksiSiswa: tpl.lampiran2LembarKerja.join('\n'),
    evaluasiLayanan: RPL_EVALUASI_PROSES_ASPEK.map((a, i) => `${i + 1}. ${a}`).join('\n'),
    tindakLanjut: tpl.tindakLanjut,
  };
}
