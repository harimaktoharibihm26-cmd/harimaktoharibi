# Spesifikasi Keamanan Firestore — SIM-BK SMP Negeri 53 Kota Bekasi

## 1. Invarian Data Utama
1. Seluruh operasi baca/tulis mewajibkan autentikasi terverifikasi (`request.auth != null && request.auth.token.email_verified == true`), kecuali tampilan profil sekolah publik minimal jika diperlukan (saat ini seluruh koleksi dikunci di balik autentikasi).
2. Super Admin bootstrap ditetapkan secara eksplisit hanya untuk `hari.maktoharibi19@guru.smp.belajar.id` dengan syarat `email_verified == true`.
3. Pengguna baru tidak pernah dapat menetapkan peran `super_admin`, `guru_bk`, `kepala_sekolah`, atau `wali_kelas` sendiri saat mendaftar; peran default wajib `pending` sampai disetujui Super Admin.
4. Data rahasia (`counseling_cases`, `case_followups`, `student_history` dengan `isConfidential == true`, `counseling_services` dengan `isConfidential == true`, dan `counseling_forms` dengan `isConfidential == true`) hanya dapat diakses oleh `super_admin` dan `guru_bk`.
5. `kepala_sekolah` hanya dapat membaca ringkasan/master non-rahasia, program, RPL, AKPD, agenda, surat koordinasi, dan laporan tanpa akses ke catatan kasus rahasia.
6. `wali_kelas` hanya dapat membaca data siswa, layanan non-rahasia, dan riwayat non-rahasia sesuai `assignedClass`.
7. `activity_logs` bersifat append-only (tidak dapat diubah atau dihapus oleh pengguna biasa) dan hanya dapat dibaca oleh `super_admin`.
8. Setiap `create` wajib memvalidasi `keys().hasAll(...)` dan `keys().hasOnly(...)`, tipe data, batas `.size()` seluruh string, serta `createdAt == request.time`.
9. Setiap `update` wajib diawali validator `isValid[Entity](incoming())`, memvalidasi `affectedKeys().hasOnly(...)`, menjaga field immutable (`createdBy`, `createdAt`), dan `updatedAt == request.time`.

## 2. The "Dirty Dozen" Attack Payloads (Wajib PERMISSION_DENIED)
1. **Privilege Escalation (Self-Admin)**: User baru mengirim `POST /users/{uid}` dengan `{ role: "super_admin", ... }`.
2. **Email Spoofing**: Token dengan `email: "hari.maktoharibi19@guru.smp.belajar.id"` namun `email_verified: false`.
3. **Confidential Case Leak (Kepala Sekolah)**: Akun `kepala_sekolah` melakukan `GET /counseling_cases/{caseId}`.
4. **Confidential Case Leak (Wali Kelas)**: Akun `wali_kelas` melakukan `LIST /counseling_cases`.
5. **Cross-Class Student Read**: Akun `wali_kelas` (`assignedClass: "VII-A"`) melakukan `GET /students/{id}` dengan `kelas: "VIII-B"`.
6. **Shadow Field Injection**: `guru_bk` mengirim `UPDATE /students/{id}` dengan field tambahan `{ isAdmin: true }`.
7. **Timestamp Forgery**: Pengiriman `CREATE /counseling_services/{id}` dengan `createdAt` palsu di masa lalu.
8. **ID Poisoning**: `CREATE /students/{id}` dengan document ID sepanjang 500 karakter atau mengandung karakter terlarang (`$`, `/`, spasi).
9. **Value Poisoning**: `CREATE /counseling_rpl/{id}` dengan `topik` berupa boolean atau string > 220 karakter.
10. **Audit Log Tampering**: `guru_bk` mencoba `UPDATE` atau `DELETE` pada `/activity_logs/{logId}`.
11. **Identity Spoofing**: `guru_bk` membuat `/counseling_services/{id}` dengan `createdBy` milik UID orang lain.
12. **Unauthenticated Scrape**: Pengunjung tanpa token melakukan `LIST /students` atau `GET /school_profile/main`.
