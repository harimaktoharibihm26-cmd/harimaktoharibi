import type { BidangLayanan, SemesterType, TingkatKelas } from '../types/models';

export interface RplPresetTemplate {
  kelas: TingkatKelas;
  semester: SemesterType;
  bidangLayanan: BidangLayanan;
  jenisLayanan: string;
  topik: string;
  alokasiWaktu: string;
  rasional: string;
  tujuanLayanan: string;
  dimensiProfilLulusan: string;
  materiLayanan: string;
  pendekatanMetode: string;
  mediaSumber: string;
  langkahKegiatan: string;
  pengalamanMemahami: string;
  pengalamanMengaplikasi: string;
  pengalamanMerefleksi: string;
  prinsipPembelajaran: string;
  asesmenAwal: string;
  asesmenProses: string;
  asesmenHasil: string;
  refleksiSiswa: string;
  evaluasiLayanan: string;
  tindakLanjut: string;
}

export const RPL_PRESET_TEMPLATES: RplPresetTemplate[] = [
  {
    kelas: 'VII',
    semester: 'Ganjil',
    bidangLayanan: 'Pribadi',
    jenisLayanan: 'Bimbingan Klasikal',
    topik: 'Mengenal Potensi Diri dan Membangun Kepercayaan Diri di Lingkungan Baru',
    alokasiWaktu: '1 x 40 Menit',
    rasional:
      'Peserta didik kelas VII berada pada masa transisi dari SD ke SMP yang menuntut penyesuaian diri dan kepercayaan diri. Pemahaman terhadap kekuatan serta area pengembangan diri membantu peserta didik tumbuh secara optimal dan berkarakter.',
    tujuanLayanan:
      '1. Peserta didik mampu mengidentifikasi minimal 3 potensi/kelebihan dan 2 area pengembangan diri.\n2. Peserta didik menunjukkan sikap percaya diri dan menghargai keunikan diri maupun teman sebaya.\n3. Peserta didik mampu menyusun rencana aksi sederhana untuk mengembangkan potensi diri di sekolah.',
    dimensiProfilLulusan:
      'Keimanan dan ketakwaan terhadap Tuhan YME, Kemandirian, Komunikasi, serta Penalaran kritis.',
    materiLayanan:
      '1. Makna potensi diri (akademik, seni, olahraga, sosial, dan karakter).\n2. Faktor pembentuk kepercayaan diri pada remaja SMP.\n3. Strategi membangun afirmasi positif dan berani mencoba hal baru.\n4. Mengatasi rasa minder dan membandingkan diri secara tidak sehat.',
    pendekatanMetode:
      'Pendekatan Pembelajaran Mendalam (Deep Learning), metode diskusi reflektif, permainan pengenalan diri (Pohon Potensi), curah pendapat, dan penugasan jurnal diri.',
    mediaSumber:
      'Slide presentasi, lembar kerja "Pohon Potensi Diri", kertas tempel warna, spidol, dan buku panduan layanan BK SMP.',
    langkahKegiatan:
      'A. Pendahuluan (8 Menit)\n- Salam, doa, presensi, dan ice breaking "Satu Kata Positif Tentangku".\n- Menyampaikan tujuan, manfaat layanan, serta kesepakatan kelas yang nyaman.\nB. Kegiatan Inti (25 Menit)\n- Pemantik kasus singkat tentang siswa baru yang ragu bergabung kegiatan ekstrakurikuler.\n- Diskusi kelompok dan pengisian lembar "Pohon Potensi Diri".\n- Presentasi sukarela dan umpan balik apresiatif.\nC. Penutup (7 Menit)\n- Menyimpulkan poin utama bersama peserta didik.\n- Refleksi singkat, penguatan positif, doa penutup.',
    pengalamanMemahami:
      'Peserta didik mengeksplorasi konsep potensi dan kepercayaan diri melalui cerita pemantik serta tanya jawab interaktif sehingga menyadari setiap individu memiliki keunikan berharga.',
    pengalamanMengaplikasi:
      'Peserta didik memetakan potensi pribadi dalam lembar "Pohon Potensi Diri" dan memilih satu kegiatan sekolah (ekstrakurikuler/organisasi) sebagai langkah nyata.',
    pengalamanMerefleksi:
      'Peserta didik menuliskan kalimat komitmen diri dan berbagi perasaan setelah mengenali kekuatannya sendiri.',
    prinsipPembelajaran:
      'Berkesadaran (sadar akan keunikan dan nilai diri), Bermakna (terhubung langsung dengan adaptasi kehidupan SMP), dan Menggembirakan (suasana inklusif, hangat, dan bebas penghakiman).',
    asesmenAwal:
      'Kuesioner singkat 3 butir mengenai tingkat kepercayaan diri peserta didik saat berbicara di depan kelas dan mencoba aktivitas baru.',
    asesmenProses:
      'Observasi keaktifan, keterlibatan diskusi kelompok, sikap saling menghargai, dan antusiasme saat mengerjakan lembar kerja.',
    asesmenHasil:
      'Hasil lembar "Pohon Potensi Diri" serta angket evaluasi singkat pemahaman dan perasaan peserta didik setelah layanan.',
    refleksiSiswa:
      'Apa kelebihan terbesar yang baru saya sadari hari ini? Langkah kecil apa yang akan saya lakukan minggu ini untuk lebih percaya diri?',
    evaluasiLayanan:
      'Evaluasi ketercapaian tujuan layanan menggunakan rubrik pemahaman, sikap, dan kesiapan bertindak peserta didik.',
    tindakLanjut:
      'Bagi peserta didik yang masih menunjukkan rasa cemas atau minder berlebih akan dijadwalkan sesi konseling individual atau bimbingan kelompok lanjutan.',
  },
  {
    kelas: 'VIII',
    semester: 'Ganjil',
    bidangLayanan: 'Sosial',
    jenisLayanan: 'Bimbingan Klasikal',
    topik: 'Stop Perundungan (Bullying): Membangun Budaya Saling Menghargai dan Empati',
    alokasiWaktu: '1 x 40 Menit',
    rasional:
      'Dinamika pergaulan remaja kelas VIII sering diwarnai candaan berlebihan yang dapat berkembang menjadi perundungan verbal, sosial, fisik, atau siber. Layanan ini penting untuk menumbuhkan empati serta menciptakan iklim sekolah yang aman.',
    tujuanLayanan:
      '1. Peserta didik memahami bentuk-bentuk perundungan dan dampaknya secara psikologis maupun sosial.\n2. Peserta didik mampu bersikap empati dan menolak segala bentuk perundungan.\n3. Peserta didik mengetahui langkah aman melaporkan atau membantu teman yang mengalami perundungan.',
    dimensiProfilLulusan:
      'Kewargaan, Kolaborasi, Komunikasi, serta Keimanan dan ketakwaan terhadap Tuhan YME.',
    materiLayanan:
      '1. Definisi dan jenis perundungan (verbal, fisik, relasional/sosial, cyberbullying).\n2. Perbedaan candaan sehat dan perundungan.\n3. Peran pelaku, korban, dan saksi (upstander vs bystander).\n4. Alur pelaporan aman di lingkungan SMP Negeri 53 Kota Bekasi.',
    pendekatanMetode:
      'Pembelajaran Mendalam (Deep Learning), studi kasus, role play singkat, dan diskusi kolaboratif.',
    mediaSumber:
      'Kartu skenario kasus, poster kampanye anti-bullying, papan tulis, dan panduan kanal pelaporan sekolah.',
    langkahKegiatan:
      'A. Pendahuluan (7 Menit)\n- Salam, doa, ice breaking "Jejak Kertas" untuk memvisualisasikan dampak kata-kata menyakitkan.\n- Penyampaian tujuan layanan.\nB. Kegiatan Inti (26 Menit)\n- Eksplorasi kartu skenario kasus perundungan.\n- Diskusi kelompok membedakan candaan vs bullying dan merumuskan sikap upstander.\n- Pembuatan komitmen kelas bersama.\nC. Penutup (7 Menit)\n- Penguatan alur pelaporan aman kepada Guru BK/Wali Kelas.\n- Refleksi dan penandatanganan deklarasi kelas ramah.',
    pengalamanMemahami:
      'Melalui analogi kertas yang diremas dan diskusi skenario nyata, peserta didik memahami luka emosional akibat perundungan.',
    pengalamanMengaplikasi:
      'Peserta didik merancang respons asertif sebagai saksi peduli (upstander) dan menyusun kesepakatan anti-perundungan kelas.',
    pengalamanMerefleksi:
      'Peserta didik mengevaluasi ucapan dan perilaku pergaulan sehari-hari di sekolah maupun media sosial.',
    prinsipPembelajaran:
      'Berkesadaran (memahami dampak perilaku terhadap sesama), Bermakna (relevan dengan pergaulan remaja & dunia digital), dan Menggembirakan (kolaboratif dan membangun rasa aman).',
    asesmenAwal:
      'Polling singkat mengenai pengalaman melihat atau mendengar candaan yang menyakitkan di lingkungan sekolah.',
    asesmenProses:
      'Pengamatan kemampuan peserta didik bekerja sama, mengemukakan empati, dan merespons skenario dengan solusi konstruktif.',
    asesmenHasil:
      'Lembar komitmen kelas dan evaluasi pemahaman terkait jenis serta cara aman menghadapi perundungan.',
    refleksiSiswa:
      'Pernahkah kata-kata saya tanpa sadar melukai teman? Bagaimana saya dapat menjadi teman yang aman dan suportif?',
    evaluasiLayanan:
      'Mengukur peningkatan kesadaran anti-bullying serta keberanian melapor secara bertanggung jawab.',
    tindakLanjut:
      'Pemantauan iklim pergaulan kelas bersama Wali Kelas; apabila ditemukan indikasi perundungan, ditangani melalui konseling dan prosedur penanganan kasus sekolah.',
  },
  {
    kelas: 'VIII',
    semester: 'Genap',
    bidangLayanan: 'Belajar',
    jenisLayanan: 'Bimbingan Klasikal',
    topik: 'Strategi Manajemen Waktu dan Kebiasaan Belajar Efektif di Era Digital',
    alokasiWaktu: '1 x 40 Menit',
    rasional:
      'Penggunaan gawai yang kurang terkendali sering menurunkan fokus belajar peserta didik. Peserta didik perlu keterampilan mengelola waktu dan menciptakan strategi belajar yang sesuai dengan gaya belajarnya.',
    tujuanLayanan:
      '1. Peserta didik mampu mengidentifikasi pengganggu konsentrasi belajar utama.\n2. Peserta didik mampu menyusun jadwal prioritas harian berbasis skala penting-mendesak.\n3. Peserta didik mampu menerapkan teknik fokus belajar (seperti Pomodoro) secara konsisten.',
    dimensiProfilLulusan:
      'Kemandirian, Penalaran kritis, Kreativitas, dan Manajemen diri.',
    materiLayanan:
      '1. Matriks prioritas aktivitas harian remaja.\n2. Teknik Pomodoro (25 menit fokus, 5 menit istirahat).\n3. Mengatur batasan waktu layar (screen time) dan notifikasi.\n4. Tips mencatat aktif dan mengulang materi sebelum ulangan.',
    pendekatanMetode:
      'Pembelajaran Mendalam (Deep Learning), problem-based learning, simulasi penyusunan jadwal mingguan.',
    mediaSumber:
      'Lembar kerja Matriks Prioritas, template jadwal mingguan, timer visual, slide infografis.',
    langkahKegiatan:
      'A. Pendahuluan (7 Menit)\n- Salam, doa, dan survei cepat kebiasaan durasi penggunaan gawai.\nB. Kegiatan Inti (26 Menit)\n- Membedah aktivitas harian dengan Matriks Prioritas.\n- Simulasi teknik belajar fokus.\n- Penyusunan jadwal belajar pribadi untuk 1 minggu ke depan.\nC. Penutup (7 Menit)\n- Refleksi komitmen pengurangan distraksi dan penutup.',
    pengalamanMemahami:
      'Peserta didik menganalisis alokasi waktu 24 jam sehari sehingga menyadari celah waktu produktif yang belum dimanfaatkan.',
    pengalamanMengaplikasi:
      'Peserta didik langsung membuat jadwal harian realistis beserta aturan penggunaan gawai pribadi.',
    pengalamanMerefleksi:
      'Peserta didik mengidentifikasi kebiasaan menunda (prokrastinasi) dan menentukan satu perubahan paling mudah dimulai hari ini.',
    prinsipPembelajaran:
      'Berkesadaran (sadar pola kebiasaan diri), Bermakna (langsung membantu capaian akademik), dan Menggembirakan (praktis dan aplikatif tanpa menggurui).',
    asesmenAwal:
      'Pertanyaan pemantik mengenai aktivitas yang paling sering menyita waktu sepulang sekolah.',
    asesmenProses:
      'Kualitas pengisian lembar jadwal mingguan dan partisipasi dalam diskusi strategi mengatasi rasa malas.',
    asesmenHasil:
      'Dokumen jadwal belajar pribadi yang telah disepakati bersama target evaluasi 2 pekan.',
    refleksiSiswa:
      'Pengganggu belajar nomor satu bagi saya adalah ... dan strategi yang akan saya coba selama 7 hari ke depan adalah ...',
    evaluasiLayanan:
      'Evaluasi pemahaman metode belajar dan ketepatan penyusunan prioritas.',
    tindakLanjut:
      'Check-in singkat pada pertemuan berikutnya atau koordinasi dengan wali kelas bagi peserta didik yang membutuhkan pendampingan belajar.',
  },
  {
    kelas: 'IX',
    semester: 'Genap',
    bidangLayanan: 'Karier',
    jenisLayanan: 'Bimbingan Klasikal',
    topik: 'Perencanaan Studi Lanjut: Memilih SMA, SMK, atau MA Sesuai Minat dan Bakat',
    alokasiWaktu: '1 x 40 Menit',
    rasional:
      'Peserta didik kelas IX menghadapi keputusan penting pertama terkait jenjang pendidikan lanjutan. Pemilihan jalur SMA/SMK/MA yang tepat mencegah salah jurusan serta mendukung kesiapan karier jangka panjang.',
    tujuanLayanan:
      '1. Peserta didik memahami karakteristik dan perbedaan jalur SMA, SMK, dan MA.\n2. Peserta didik mampu mencocokkan minat, bakat, nilai akademik, dan kondisi keluarga dengan pilihan studi lanjut.\n3. Peserta didik memiliki rancangan pilihan sekolah prioritas dan alternatif.',
    dimensiProfilLulusan:
      'Penalaran kritis, Kemandirian, Kreativitas, serta Komunikasi (diskusi dengan orang tua).',
    materiLayanan:
      '1. Perbandingan tujuan, struktur belajar, dan prospek lulusan SMA, SMK, dan MA.\n2. Faktor penentu pilihan sekolah (minat, bakat, nilai rapor, jarak, biaya, dukungan orang tua).\n3. Mengenal ragam program keahlian SMK dan peminatan mata pelajaran SMA.\n4. Tips berkomunikasi sehat dengan orang tua mengenai cita-cita.',
    pendekatanMetode:
      'Pembelajaran Mendalam (Deep Learning), eksplorasi informasi, diskusi berpasangan, dan pemetaan keputusan pribadi.',
    mediaSumber:
      'Matriks perbandingan SMA/SMK/MA, lembar Peta Keputusan Studi Lanjut, brosur/informasi resmi PPDB/SPMB.',
    langkahKegiatan:
      'A. Pendahuluan (7 Menit)\n- Salam, doa, dan apersepsi impian profesi masa depan.\nB. Kegiatan Inti (26 Menit)\n- Paparan perbandingan jalur SMA, SMK, MA.\n- Pengisian lembar Peta Keputusan Studi Lanjut (pilihan utama & cadangan).\n- Diskusi tips menyamakan persepsi bersama orang tua.\nC. Penutup (7 Menit)\n- Kesimpulan, dorongan untuk mencari informasi valid, doa penutup.',
    pengalamanMemahami:
      'Peserta didik mempelajari fakta objektif mengenai jalur SMA, SMK, dan MA sehingga tidak sekadar ikut-ikutan teman.',
    pengalamanMengaplikasi:
      'Peserta didik melengkapi lembar Peta Keputusan Studi Lanjut beserta alasan rasional dan rencana diskusi bersama orang tua.',
    pengalamanMerefleksi:
      'Peserta didik mengevaluasi kesiapan akademik dan keyakinan terhadap pilihan studi lanjut.',
    prinsipPembelajaran:
      'Berkesadaran (mengambil keputusan berdasarkan pengenalan diri), Bermakna (menyangkut masa depan nyata), dan Menggembirakan (membangkitkan optimisme dan cita-cita).',
    asesmenAwal:
      'Jajak pendapat cepat siapa yang sudah memiliki gambaran pilihan sekolah lanjutan dan siapa yang masih bingung.',
    asesmenProses:
      'Observasi keseriusan mengisi peta keputusan serta pertanyaan yang diajukan peserta didik.',
    asesmenHasil:
      'Lembar Peta Keputusan Studi Lanjut (opsi 1, opsi 2, alasan, dan langkah persiapan).',
    refleksiSiswa:
      'Jalur apa yang paling sesuai dengan minat saya saat ini? Hal apa yang masih perlu saya diskusikan dengan orang tua?',
    evaluasiLayanan:
      'Evaluasi kejelasan informasi dan kesiapan peserta didik menyusun rencana studi lanjut.',
    tindakLanjut:
      'Layanan konsultasi individual/orang tua bagi peserta didik yang masih ragu menentukan pilihan sekolah lanjutan.',
  },
];

export const DEFAULT_AKPD_QUESTIONS: {
  kode: string;
  bidangLayanan: BidangLayanan;
  pertanyaan: string;
}[] = [
  {
    kode: 'PR-01',
    bidangLayanan: 'Pribadi',
    pertanyaan: 'Saya merasa kurang percaya diri ketika tampil atau berbicara di depan kelas.',
  },
  {
    kode: 'PR-02',
    bidangLayanan: 'Pribadi',
    pertanyaan: 'Saya sering merasa cemas, mudah marah, atau sulit mengendalikan emosi.',
  },
  {
    kode: 'PR-03',
    bidangLayanan: 'Pribadi',
    pertanyaan: 'Saya belum mengenali kelebihan, minat, dan potensi diri saya dengan baik.',
  },
  {
    kode: 'PR-04',
    bidangLayanan: 'Pribadi',
    pertanyaan: 'Saya sering kesulitan mengatur waktu istirahat, ibadah, dan aktivitas harian.',
  },
  {
    kode: 'SO-01',
    bidangLayanan: 'Sosial',
    pertanyaan: 'Saya mengalami kesulitan menjalin pertemanan atau berkomunikasi dengan teman sebaya.',
  },
  {
    kode: 'SO-02',
    bidangLayanan: 'Sosial',
    pertanyaan: 'Saya pernah merasa diejek, dikucilkan, atau terganggu oleh candaan berlebihan teman.',
  },
  {
    kode: 'SO-03',
    bidangLayanan: 'Sosial',
    pertanyaan: 'Saya masih bingung menjaga etika pergaulan dan keamanan saat bermedia sosial.',
  },
  {
    kode: 'SO-04',
    bidangLayanan: 'Sosial',
    pertanyaan: 'Saya ingin lebih mampu menyampaikan pendapat atau menolak ajakan negatif secara tegas.',
  },
  {
    kode: 'BE-01',
    bidangLayanan: 'Belajar',
    pertanyaan: 'Saya sering menunda mengerjakan tugas atau malas mengulang pelajaran di rumah.',
  },
  {
    kode: 'BE-02',
    bidangLayanan: 'Belajar',
    pertanyaan: 'Saya sulit berkonsentrasi belajar karena sering terdistraksi ponsel atau game.',
  },
  {
    kode: 'BE-03',
    bidangLayanan: 'Belajar',
    pertanyaan: 'Saya belum menemukan cara belajar dan mencatat yang efektif sesuai gaya belajar saya.',
  },
  {
    kode: 'BE-04',
    bidangLayanan: 'Belajar',
    pertanyaan: 'Saya merasa cemas atau kurang siap menghadapi ulangan dan ujian sekolah.',
  },
  {
    kode: 'KA-01',
    bidangLayanan: 'Karier',
    pertanyaan: 'Saya belum memahami perbedaan jalur pendidikan lanjutan (SMA, SMK, atau MA).',
  },
  {
    kode: 'KA-02',
    bidangLayanan: 'Karier',
    pertanyaan: 'Saya masih bingung menentukan cita-cita atau profesi yang cocok dengan minat saya.',
  },
  {
    kode: 'KA-03',
    bidangLayanan: 'Karier',
    pertanyaan: 'Saya membutuhkan informasi jurusan atau keterampilan yang relevan dengan masa depan.',
  },
  {
    kode: 'KA-04',
    bidangLayanan: 'Karier',
    pertanyaan: 'Saya ingin belajar cara mendiskusikan rencana studi lanjut bersama orang tua.',
  },
];

export const SAMPLE_CLASSES = [
  { namaKelas: 'VII-A', tingkat: 'VII' as TingkatKelas, waliKelas: 'Wali Kelas VII-A', ruangan: 'R.101' },
  { namaKelas: 'VII-B', tingkat: 'VII' as TingkatKelas, waliKelas: 'Wali Kelas VII-B', ruangan: 'R.102' },
  { namaKelas: 'VIII-A', tingkat: 'VIII' as TingkatKelas, waliKelas: 'Wali Kelas VIII-A', ruangan: 'R.201' },
  { namaKelas: 'VIII-B', tingkat: 'VIII' as TingkatKelas, waliKelas: 'Wali Kelas VIII-B', ruangan: 'R.202' },
  { namaKelas: 'IX-A', tingkat: 'IX' as TingkatKelas, waliKelas: 'Wali Kelas IX-A', ruangan: 'R.301' },
  { namaKelas: 'IX-B', tingkat: 'IX' as TingkatKelas, waliKelas: 'Wali Kelas IX-B', ruangan: 'R.302' },
];

export const SAMPLE_STUDENTS = [
  {
    nis: 'DEMO-701',
    nisn: '9900000701',
    namaLengkap: 'Contoh Siswa A (Demo VII-A)',
    jenisKelamin: 'L' as const,
    tempatLahir: 'Bekasi',
    tanggalLahir: '2013-03-14',
    alamat: 'Bekasi Selatan (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh A',
    hpOrangTua: '081200000701',
    kelas: 'VII-A',
    tingkat: 'VII' as TingkatKelas,
    status: 'Aktif' as const,
  },
  {
    nis: 'DEMO-702',
    nisn: '9900000702',
    namaLengkap: 'Contoh Siswa B (Demo VII-A)',
    jenisKelamin: 'P' as const,
    tempatLahir: 'Bekasi',
    tanggalLahir: '2013-07-22',
    alamat: 'Bekasi Selatan (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh B',
    hpOrangTua: '081200000702',
    kelas: 'VII-A',
    tingkat: 'VII' as TingkatKelas,
    status: 'Aktif' as const,
  },
  {
    nis: 'DEMO-703',
    nisn: '9900000703',
    namaLengkap: 'Contoh Siswa C (Demo VII-B)',
    jenisKelamin: 'P' as const,
    tempatLahir: 'Bekasi',
    tanggalLahir: '2013-11-05',
    alamat: 'Bekasi Timur (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh C',
    hpOrangTua: '081200000703',
    kelas: 'VII-B',
    tingkat: 'VII' as TingkatKelas,
    status: 'Aktif' as const,
  },
  {
    nis: 'DEMO-801',
    nisn: '9900000801',
    namaLengkap: 'Contoh Siswa D (Demo VIII-A)',
    jenisKelamin: 'L' as const,
    tempatLahir: 'Jakarta',
    tanggalLahir: '2012-01-19',
    alamat: 'Bekasi Selatan (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh D',
    hpOrangTua: '081200000801',
    kelas: 'VIII-A',
    tingkat: 'VIII' as TingkatKelas,
    status: 'Aktif' as const,
  },
  {
    nis: 'DEMO-802',
    nisn: '9900000802',
    namaLengkap: 'Contoh Siswa E (Demo VIII-B)',
    jenisKelamin: 'P' as const,
    tempatLahir: 'Bekasi',
    tanggalLahir: '2012-08-30',
    alamat: 'Rawalumbu (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh E',
    hpOrangTua: '081200000802',
    kelas: 'VIII-B',
    tingkat: 'VIII' as TingkatKelas,
    status: 'Aktif' as const,
  },
  {
    nis: 'DEMO-901',
    nisn: '9900000901',
    namaLengkap: 'Contoh Siswa F (Demo IX-A)',
    jenisKelamin: 'L' as const,
    tempatLahir: 'Bekasi',
    tanggalLahir: '2011-04-09',
    alamat: 'Bekasi Barat (Data Simulasi)',
    namaOrangTua: 'Orang Tua Contoh F',
    hpOrangTua: '081200000901',
    kelas: 'IX-A',
    tingkat: 'IX' as TingkatKelas,
    status: 'Aktif' as const,
  },
];
