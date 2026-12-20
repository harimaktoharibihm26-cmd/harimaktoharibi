import React from 'react';
import {
  FORMULIR_F08_STATEMENTS,
  type FormulirPdfTemplate,
} from '../data/formulirKonselingPdf';
import type { SchoolProfile, Student } from '../types/models';

interface FormulirPrintSheetProps {
  template: FormulirPdfTemplate;
  school: SchoolProfile;
  /** Optional class students for F-07 Daftar Hadir Layanan Klasikal */
  selectedClass?: string;
  classStudents?: Student[];
  /** Optional topic / RPL code for F-07 or F-08 */
  topik?: string;
  /** Optional saved record data to prefill the printable sheet */
  prefill?: {
    namaSiswa?: string;
    kelas?: string;
    tanggal?: string;
    dataIsian?: Record<string, string>;
  };
}

const SheetHeader: React.FC<{ template: FormulirPdfTemplate; school: SchoolProfile }> = ({
  template,
  school,
}) => (
  <div className="mb-4">
    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-3 border-b border-slate-200 pb-1.5">
      <span className="font-medium text-slate-600">{school.namaSekolah}</span>
      <span>Formulir Konseling &nbsp;|&nbsp; RAHASIA</span>
    </div>
    <h2 className="text-lg font-bold text-[#1e3a5f] tracking-tight">
      {template.code} &nbsp;|&nbsp; {template.title}
    </h2>
    <p className="text-xs italic text-slate-600 mt-0.5">{template.subtitle}</p>
  </div>
);

const SheetFooter: React.FC<{ pageNumber: number }> = ({ pageNumber }) => (
  <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">
    Halaman {pageNumber}
  </div>
);

const InfoTable: React.FC<{ rows: [string, string?][] }> = ({ rows }) => (
  <table className="w-full border-collapse border border-slate-300 text-xs mb-4">
    <tbody>
      {rows.map(([label, value]) => (
        <tr key={label}>
          <td className="w-48 bg-[#eef4fb] font-semibold text-slate-900 px-3 py-2 border border-slate-300 align-top">
            {label}
          </td>
          <td className="px-3 py-2 border border-slate-300 text-slate-900 min-h-[28px]">
            {value || '\u00A0'}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

const BoxSection: React.FC<{ title: string; heightClass?: string; value?: string }> = ({
  title,
  heightClass = 'min-h-[82px]',
  value,
}) => (
  <div className="border border-slate-300 mb-3.5 print-break-avoid">
    <div className="bg-[#eef4fb] border-b border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900">
      {title}
    </div>
    <div className={`px-3 py-2 text-xs text-slate-900 whitespace-pre-line ${heightClass}`}>
      {value || '\u00A0'}
    </div>
  </div>
);

const Check: React.FC<{ label: string }> = ({ label }) => (
  <span className="inline-flex items-center gap-1.5 mr-4">
    <span className="inline-block w-3 h-3 border border-slate-700 align-middle" />
    <span>{label}</span>
  </span>
);

const SingleGuruSignature: React.FC<{ school: SchoolProfile }> = ({ school }) => (
  <div className="flex justify-end mt-8 pr-6 text-xs text-slate-900 print-break-avoid">
    <div className="text-center w-52">
      <p>Guru BK</p>
      <div className="h-14" />
      <p className="font-medium">({school.namaGuruBk || '.........................'})</p>
    </div>
  </div>
);

const PermohonanCard: React.FC = () => (
  <div className="border-2 border-[#1e3a5f] p-5 text-xs text-slate-900 space-y-3.5">
    <h3 className="font-bold text-sm text-[#1e3a5f] tracking-wide">
      KARTU PERMOHONAN KONSELING
    </h3>
    <div className="space-y-1.5 leading-relaxed">
      <p>
        Nama &nbsp;&nbsp;&nbsp;: ............................................................ &nbsp;&nbsp;&nbsp;&nbsp;
        Kelas : ....................
      </p>
      <p>
        Tanggal : ............................................................
      </p>
    </div>
    <div>
      <p className="mb-1.5">Saya ingin berbicara tentang:</p>
      <p className="flex flex-wrap gap-y-1">
        <Check label="Diri sendiri" />
        <Check label="Pertemanan" />
        <Check label="Belajar" />
        <Check label="Cita-cita" />
        <Check label="Lainnya: ......................" />
      </p>
    </div>
    <p>Waktu saya bisa: ....................................................................................................</p>
    <div className="flex flex-wrap items-center gap-y-1">
      <span className="mr-3">Seberapa mendesak?</span>
      <Check label="Bisa menunggu" />
      <Check label="Minggu ini" />
      <Check label="Hari ini juga" />
    </div>
    <p className="pt-1 leading-relaxed text-slate-800">
      Kalau kamu merasa tidak aman atau butuh bantuan segera, langsung temui guru BK,
      wali kelas, atau guru lain sekarang. Tidak perlu menunggu jadwal.
    </p>
  </div>
);

export const FormulirPrintSheet: React.FC<FormulirPrintSheetProps> = ({
  template,
  school,
  selectedClass,
  classStudents = [],
  topik,
  prefill,
}) => {
  const d = prefill?.dataIsian || {};
  const kota = school.kota || 'Kota Bekasi';

  return (
    <div className="bg-white border border-neutral-200 rounded-md p-7 sm:p-10 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
      <SheetHeader template={template} school={school} />

      {template.code === 'F-01' && (
        <div className="text-xs leading-relaxed">
          <InfoTable
            rows={[
              ['Nama murid', prefill?.namaSiswa],
              ['Kelas', prefill?.kelas],
              ['Nama orang tua / wali', d['Nama orang tua / wali']],
              ['Nomor yang bisa dihubungi', d['Nomor yang bisa dihubungi']],
            ]}
          />
          <h3 className="text-sm font-bold text-[#1e3a5f] mt-4 mb-1.5">Penjelasan layanan</h3>
          <ul className="list-disc pl-5 space-y-1 text-slate-800 mb-4">
            <li>Konseling adalah bantuan dari guru BK agar murid dapat memahami dirinya dan menemukan jalan keluar yang baik.</li>
            <li>Murid boleh bertanya, boleh tidak menjawab pertanyaan tertentu, dan boleh meminta berhenti.</li>
            <li>Lama setiap pertemuan sekitar 30 sampai 45 menit, dijadwalkan agar tidak banyak mengganggu pelajaran.</li>
          </ul>
          <h3 className="text-sm font-bold text-[#1e3a5f] mb-1.5">Kerahasiaan</h3>
          <p className="text-slate-800 mb-4">
            Isi pembicaraan dijaga kerahasiaannya. Pengecualian berlaku bila ada risiko yang membahayakan murid atau orang
            lain, ada dugaan kekerasan, atau peraturan mewajibkan pelaporan. Dalam keadaan itu guru BK menyampaikan
            informasi hanya kepada pihak yang berwenang dan sebatas yang diperlukan, serta memberi tahu murid.
          </p>
          <p className="font-semibold mb-3 flex flex-wrap items-center gap-y-1">
            <span className="mr-3">Pernyataan:</span>
            <Check label="Saya SETUJU mengikuti layanan konseling." />
            <Check label="Saya BELUM SETUJU." />
          </p>
          <BoxSection
            title="Pertanyaan atau permintaan khusus"
            heightClass="min-h-[86px]"
            value={d['Pertanyaan atau permintaan khusus']}
          />
          <p className="text-right text-xs mt-6 mb-8 pr-6">
            {kota}, {prefill?.tanggal || '............................'}
          </p>
          <div className="grid grid-cols-3 gap-4 text-center text-xs print-break-avoid">
            <div>
              <p>Murid</p>
              <div className="h-16" />
              <p>({prefill?.namaSiswa || '.........................'})</p>
            </div>
            <div>
              <p>Orang Tua / Wali</p>
              <div className="h-16" />
              <p>({d['Nama orang tua / wali'] || '.........................'})</p>
            </div>
            <div>
              <p>Guru BK</p>
              <div className="h-16" />
              <p>({school.namaGuruBk || '.........................'})</p>
            </div>
          </div>
        </div>
      )}

      {template.code === 'F-02' && (
        <div>
          <InfoTable
            rows={[
              ['Kode / inisial murid', d['Kode / inisial murid'] || prefill?.namaSiswa],
              ['Kelas', prefill?.kelas],
              ['Hari, tanggal, waktu', d['Hari, tanggal, waktu'] || prefill?.tanggal],
              ['Pertemuan ke-', d['Pertemuan ke-']],
              [
                'Asal permintaan',
                d['Asal permintaan (Datang sendiri / Dipanggil / Wali kelas / Orang tua)'] || undefined,
              ],
              [
                'Bidang layanan',
                d['Bidang layanan (Pribadi / Sosial / Belajar / Karier)'] || undefined,
              ],
            ]}
          />
          {!d['Asal permintaan (Datang sendiri / Dipanggil / Wali kelas / Orang tua)'] && (
            <p className="text-[11px] text-slate-700 -mt-2 mb-3 px-1">
              <strong className="mr-2">Pilihan Asal:</strong>
              <Check label="Datang sendiri" />
              <Check label="Dipanggil" />
              <Check label="Wali kelas / guru" />
              <Check label="Orang tua" />
            </p>
          )}
          {!d['Bidang layanan (Pribadi / Sosial / Belajar / Karier)'] && (
            <p className="text-[11px] text-slate-700 -mt-1.5 mb-3 px-1">
              <strong className="mr-2">Pilihan Bidang:</strong>
              <Check label="Pribadi" />
              <Check label="Sosial" />
              <Check label="Belajar" />
              <Check label="Karier" />
            </p>
          )}
          <BoxSection title="Tujuan pertemuan" heightClass="min-h-[58px]" value={d['Tujuan pertemuan']} />
          <BoxSection
            title="Gambaran umum masalah (ringkas, bukan diagnosis)"
            heightClass="min-h-[96px]"
            value={d['Gambaran umum masalah (ringkas, bukan diagnosis)']}
          />
          <BoxSection
            title="Pendekatan / teknik yang dipakai"
            heightClass="min-h-[54px]"
            value={d['Pendekatan / teknik yang dipakai']}
          />
          <BoxSection
            title="Kesepakatan dan rencana tindakan murid"
            heightClass="min-h-[82px]"
            value={d['Kesepakatan dan rencana tindakan murid']}
          />
          <BoxSection
            title="Hasil: pemahaman, perasaan, dan rencana murid setelah konseling"
            heightClass="min-h-[78px]"
            value={d['Hasil: pemahaman, perasaan, dan rencana murid setelah konseling']}
          />
          <InfoTable
            rows={[
              ['Tindak lanjut', d['Tindak lanjut']],
              ['Jadwal pertemuan berikut', d['Jadwal pertemuan berikut']],
              ['Status', d['Status (Lanjut / Selesai / Dirujuk)']],
            ]}
          />
          {!d['Status (Lanjut / Selesai / Dirujuk)'] && (
            <p className="text-[11px] text-slate-700 -mt-2 mb-2 px-1">
              <strong className="mr-2">Pilihan Status:</strong>
              <Check label="Lanjut" />
              <Check label="Selesai" />
              <Check label="Dirujuk" />
            </p>
          )}
          <SingleGuruSignature school={school} />
        </div>
      )}

      {template.code === 'F-03' && (
        <div>
          <InfoTable
            rows={[
              ['Jenis', d['Jenis (Bimbingan kelompok / Konseling kelompok)']],
              ['Hari, tanggal, waktu', d['Hari, tanggal, waktu'] || prefill?.tanggal],
              ['Tempat', d['Tempat']],
              ['Topik / tujuan', d['Topik / tujuan'] || topik],
            ]}
          />
          {!d['Jenis (Bimbingan kelompok / Konseling kelompok)'] && (
            <p className="text-[11px] text-slate-700 -mt-2 mb-3 px-1">
              <strong className="mr-2">Pilihan Jenis:</strong>
              <Check label="Bimbingan kelompok" />
              <Check label="Konseling kelompok" />
            </p>
          )}
          <table className="w-full border-collapse border border-slate-300 text-xs mb-4">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-10 px-2 py-1.5 border border-slate-300 text-center">No</th>
                <th className="px-3 py-1.5 border border-slate-300 text-left">Nama / inisial anggota</th>
                <th className="w-28 px-3 py-1.5 border border-slate-300 text-left">Kelas</th>
                <th className="w-28 px-3 py-1.5 border border-slate-300 text-left">Paraf hadir</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="px-2 py-1.5 border border-slate-300 text-center">{idx + 1}</td>
                  <td className="px-3 py-1.5 border border-slate-300">&nbsp;</td>
                  <td className="px-3 py-1.5 border border-slate-300">&nbsp;</td>
                  <td className="px-3 py-1.5 border border-slate-300">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="w-full border-collapse border border-slate-300 text-xs mb-4">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-36 px-3 py-1.5 border border-slate-300 text-left">Tahap</th>
                <th className="px-3 py-1.5 border border-slate-300 text-left">Catatan umum proses</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Pembentukan', d['Catatan tahap Pembentukan']],
                ['Peralihan', d['Catatan tahap Peralihan']],
                ['Kegiatan inti', d['Catatan tahap Kegiatan inti']],
                ['Pengakhiran', d['Catatan tahap Pengakhiran']],
              ].map(([tahap, val]) => (
                <tr key={tahap}>
                  <td className="px-3 py-4 border border-slate-300 font-semibold text-center align-middle bg-[#f8fafc]">
                    {tahap}
                  </td>
                  <td className="px-3 py-4 border border-slate-300 align-top whitespace-pre-line min-h-[54px]">
                    {val || '\u00A0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <BoxSection
            title="Hasil dan rencana lanjutan"
            heightClass="min-h-[60px]"
            value={d['Hasil dan rencana lanjutan']}
          />
          <p className="text-[11px] italic text-slate-700 mt-2">
            Anggota sepakat menjaga kerahasiaan isi pertemuan kelompok.
          </p>
          <SingleGuruSignature school={school} />
        </div>
      )}

      {template.code === 'F-04' && (
        <div>
          <InfoTable
            rows={[
              ['Kode / inisial murid', d['Kode / inisial murid'] || prefill?.namaSiswa],
              ['Kelas', prefill?.kelas],
              ['Tanggal', prefill?.tanggal],
              [
                'Sumber informasi',
                d['Sumber informasi (Angket / Wawancara / Observasi / Wali kelas / Orang tua)'],
              ],
            ]}
          />
          {!d['Sumber informasi (Angket / Wawancara / Observasi / Wali kelas / Orang tua)'] && (
            <p className="text-[11px] text-slate-700 -mt-2 mb-3 px-1">
              <strong className="mr-2">Pilihan Sumber:</strong>
              <Check label="Angket" />
              <Check label="Wawancara" />
              <Check label="Observasi" />
              <Check label="Wali kelas" />
              <Check label="Orang tua" />
            </p>
          )}
          <BoxSection
            title="Kekuatan murid (hal baik yang bisa dikembangkan)"
            heightClass="min-h-[92px]"
            value={d['Kekuatan murid (hal baik yang bisa dikembangkan)']}
          />
          <BoxSection
            title="Kebutuhan dukungan"
            heightClass="min-h-[92px]"
            value={d['Kebutuhan dukungan']}
          />
          <table className="w-full border-collapse border border-slate-300 text-xs mb-4">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-10 px-2 py-1.5 border border-slate-300 text-center">No</th>
                <th className="px-3 py-1.5 border border-slate-300 text-left">Dukungan / tindakan</th>
                <th className="w-36 px-3 py-1.5 border border-slate-300 text-left">Pihak terkait</th>
                <th className="w-28 px-3 py-1.5 border border-slate-300 text-left">Jadwal tinjau</th>
                <th className="w-36 px-3 py-1.5 border border-slate-300 text-left">Tanda kemajuan</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="px-2 py-4 border border-slate-300 text-center align-top">{idx + 1}</td>
                  <td className="px-3 py-4 border border-slate-300 align-top">
                    {idx === 0 && d['Rencana dukungan / tindakan & pihak terkait']
                      ? d['Rencana dukungan / tindakan & pihak terkait']
                      : '\u00A0'}
                  </td>
                  <td className="px-3 py-4 border border-slate-300">&nbsp;</td>
                  <td className="px-3 py-4 border border-slate-300">&nbsp;</td>
                  <td className="px-3 py-4 border border-slate-300">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
          <SingleGuruSignature school={school} />
        </div>
      )}

      {template.code === 'F-05' && (
        <div>
          <InfoTable
            rows={[
              ['Kode / inisial murid', d['Kode / inisial murid'] || prefill?.namaSiswa],
              ['Kelas', prefill?.kelas],
              ['Tujuan pendampingan', d['Tujuan pendampingan']],
            ]}
          />
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-24 px-2 py-2 border border-slate-300 text-center">Tanggal</th>
                <th className="px-3 py-2 border border-slate-300 text-left">Tindakan</th>
                <th className="px-3 py-2 border border-slate-300 text-left">Perkembangan</th>
                <th className="px-3 py-2 border border-slate-300 text-left">Langkah selanjutnya</th>
                <th className="w-16 px-2 py-2 border border-slate-300 text-center">Paraf</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="px-2 py-6 border border-slate-300">
                    {idx === 0 ? prefill?.tanggal || '\u00A0' : '\u00A0'}
                  </td>
                  <td className="px-3 py-6 border border-slate-300">
                    {idx === 0 ? d['Catatan tindakan & perkembangan'] || '\u00A0' : '\u00A0'}
                  </td>
                  <td className="px-3 py-6 border border-slate-300">&nbsp;</td>
                  <td className="px-3 py-6 border border-slate-300">
                    {idx === 0 ? d['Langkah selanjutnya'] || '\u00A0' : '\u00A0'}
                  </td>
                  <td className="px-2 py-6 border border-slate-300">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {template.code === 'F-06' && (
        <div className="space-y-6 mt-2">
          <PermohonanCard />
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex-1 border-t border-dashed border-slate-400" />
            <span>gunting di sini</span>
            <span className="flex-1 border-t border-dashed border-slate-400" />
          </div>
          <PermohonanCard />
        </div>
      )}

      {template.code === 'F-07' && (
        <div>
          <InfoTable
            rows={[
              ['Kelas / tanggal', [selectedClass || prefill?.kelas, prefill?.tanggal].filter(Boolean).join(' / ')],
              ['Topik layanan / kode RPL', topik || d['Topik layanan / kode RPL']],
            ]}
          />
          <table className="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-9 px-1.5 py-1.5 border border-slate-300 text-center">No</th>
                <th className="px-2.5 py-1.5 border border-slate-300 text-left">Nama murid</th>
                <th className="w-14 px-1.5 py-1.5 border border-slate-300 text-center">L/P</th>
                <th className="w-24 px-2 py-1.5 border border-slate-300 text-center">Paraf</th>
                <th className="w-36 px-2 py-1.5 border border-slate-300 text-left">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.max(36, classStudents.length) }).map((_, idx) => {
                const st = classStudents[idx];
                return (
                  <tr key={idx}>
                    <td className="px-1.5 py-1 border border-slate-300 text-center tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-2.5 py-1 border border-slate-300">
                      {st ? st.namaLengkap : '\u00A0'}
                    </td>
                    <td className="px-1.5 py-1 border border-slate-300 text-center">
                      {st ? st.jenisKelamin : '\u00A0'}
                    </td>
                    <td className="px-2 py-1 border border-slate-300">&nbsp;</td>
                    <td className="px-2 py-1 border border-slate-300">&nbsp;</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <SingleGuruSignature school={school} />
        </div>
      )}

      {template.code === 'F-08' && (
        <div>
          <InfoTable
            rows={[
              ['Topik layanan', topik || d['Topik layanan']],
              ['Kelas / tanggal', [selectedClass || prefill?.kelas, prefill?.tanggal].filter(Boolean).join(' / ')],
            ]}
          />
          <p className="text-xs text-slate-800 mb-2">
            Beri tanda centang (&#10003;). <strong>1 = Belum</strong> &nbsp;|&nbsp; <strong>2 = Cukup</strong> &nbsp;|&nbsp;{' '}
            <strong>3 = Baik</strong> &nbsp;|&nbsp; <strong>4 = Sangat baik</strong>
          </p>
          <table className="w-full border-collapse border border-slate-300 text-xs mb-5">
            <thead>
              <tr className="bg-[#1e3a5f] text-white">
                <th className="w-10 px-2 py-1.5 border border-slate-300 text-center">No</th>
                <th className="px-3 py-1.5 border border-slate-300 text-left">Pernyataan</th>
                <th className="w-12 px-2 py-1.5 border border-slate-300 text-center">1</th>
                <th className="w-12 px-2 py-1.5 border border-slate-300 text-center">2</th>
                <th className="w-12 px-2 py-1.5 border border-slate-300 text-center">3</th>
                <th className="w-12 px-2 py-1.5 border border-slate-300 text-center">4</th>
              </tr>
            </thead>
            <tbody>
              {FORMULIR_F08_STATEMENTS.map((stmt, idx) => (
                <tr key={stmt}>
                  <td className="px-2 py-3 border border-slate-300 text-center">{idx + 1}</td>
                  <td className="px-3 py-3 border border-slate-300">{stmt}</td>
                  <td className="px-2 py-3 border border-slate-300 text-center">&nbsp;</td>
                  <td className="px-2 py-3 border border-slate-300 text-center">&nbsp;</td>
                  <td className="px-2 py-3 border border-slate-300 text-center">&nbsp;</td>
                  <td className="px-2 py-3 border border-slate-300 text-center">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
          <BoxSection
            title="Hal yang paling saya ingat atau saya sukai"
            heightClass="min-h-[104px]"
            value={d['Hal yang paling diingat atau disukai']}
          />
          <BoxSection
            title="Satu hal yang akan saya lakukan setelah ini"
            heightClass="min-h-[104px]"
            value={d['Satu hal yang akan dilakukan setelah ini']}
          />
          <BoxSection
            title="Saran, atau hal yang ingin saya bicarakan dengan guru BK (boleh dikosongkan)"
            heightClass="min-h-[104px]"
            value={d['Saran, atau hal yang ingin dibicarakan dengan guru BK']}
          />
        </div>
      )}

      {template.code === 'F-09' && (
        <div>
          <InfoTable
            rows={[
              ['Nama / inisial murid', d['Nama / inisial murid'] || prefill?.namaSiswa],
              ['Kelas', prefill?.kelas],
              ['Hari, tanggal, waktu', d['Hari, tanggal, waktu'] || prefill?.tanggal],
              ['Alamat kunjungan', d['Alamat kunjungan']],
              ['Ditemui oleh', d['Ditemui oleh']],
              ['Petugas yang berkunjung', d['Petugas yang berkunjung'] || school.namaGuruBk],
            ]}
          />
          <BoxSection title="Tujuan kunjungan" heightClass="min-h-[76px]" value={d['Tujuan kunjungan']} />
          <BoxSection
            title="Hal penting yang diperoleh (sesuai kebutuhan layanan)"
            heightClass="min-h-[132px]"
            value={d['Hal penting yang diperoleh (sesuai kebutuhan layanan)']}
          />
          <BoxSection
            title="Kesepakatan dengan orang tua / wali"
            heightClass="min-h-[96px]"
            value={d['Kesepakatan dengan orang tua / wali']}
          />
          <BoxSection
            title="Tindak lanjut dan jadwal"
            heightClass="min-h-[72px]"
            value={d['Tindak lanjut dan jadwal']}
          />
          <div className="grid grid-cols-3 gap-4 text-center text-xs mt-10 print-break-avoid">
            <div>
              <p className="mt-4">Orang Tua / Wali</p>
              <div className="h-16" />
              <p>(.........................)</p>
            </div>
            <div>
              <p className="mt-4">Guru BK</p>
              <div className="h-16" />
              <p>({school.namaGuruBk || '.........................'})</p>
            </div>
            <div>
              <p>Mengetahui,</p>
              <p>Kepala Sekolah</p>
              <div className="h-16" />
              <p>({school.kepalaSekolah || '.........................'})</p>
            </div>
          </div>
        </div>
      )}

      <SheetFooter pageNumber={template.pageNumber} />
    </div>
  );
};
