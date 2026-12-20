import React from 'react';
import {
  RPL_EVALUASI_HASIL_PERNYATAAN,
  RPL_EVALUASI_PROSES_ASPEK,
  type RplPdfTemplate,
} from '../data/rplSiapPakaiPdf';
import type { SchoolProfile } from '../types/models';
import { formatTanggalIndo, todayISO } from '../utils/formatters';

interface RplPdfPrintSheetProps {
  template: RplPdfTemplate;
  school: SchoolProfile;
}

export const RplPdfPrintSheet: React.FC<RplPdfPrintSheetProps> = ({ template, school }) => {
  const kota = school.kota || 'Kota Bekasi';
  const tahun = school.tahunPelajaran || '2026/2027';

  return (
    <div className="space-y-6">
      {/* HALAMAN 1: Rencana Pelaksanaan Layanan (RPL) */}
      <div className="bg-white border border-neutral-200 rounded-md p-7 sm:p-10 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
        <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
          <span className="font-medium text-slate-600">{school.namaSekolah}</span>
          <span>RPL BK SMP / MTs</span>
        </div>

        <h2 className="text-base font-bold text-[#1e3a5f]">
          {template.code} &nbsp;|&nbsp; {template.topik}
        </h2>
        <div className="text-center my-2.5">
          <h3 className="text-xs sm:text-sm font-bold tracking-wide text-slate-900">
            RENCANA PELAKSANAAN LAYANAN (RPL) BIMBINGAN DAN KONSELING
          </h3>
          <p className="text-[11px] text-slate-600 mt-0.5">
            {school.namaSekolah} &bull; Tahun Ajaran {tahun} &bull; Semester {template.semester}
          </p>
        </div>

        {/* A. Identitas Layanan */}
        <h4 className="text-xs font-bold text-[#1e3a5f] mt-3 mb-1">A. Identitas Layanan</h4>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-3">
          <tbody>
            <tr>
              <td className="w-28 bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Komponen</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.komponen}</td>
              <td className="w-24 bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Bentuk</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.bentuk}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Bidang</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.bidangLayanan}</td>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Fungsi</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.fungsi}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Sasaran</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.sasaran}</td>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Waktu</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.waktu}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Profil lulusan</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.profilLulusan}</td>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Prinsip</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.prinsip}</td>
            </tr>
          </tbody>
        </table>

        {/* B. Tujuan Layanan */}
        <h4 className="text-xs font-bold text-[#1e3a5f] mt-3 mb-1">B. Tujuan Layanan</h4>
        <div className="text-[11px] leading-relaxed text-slate-900 mb-3">
          <p className="mb-1">Tujuan umum: {template.tujuanUmum}</p>
          <ol className="list-decimal pl-5 space-y-0.5">
            {template.tujuanKhusus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>

        {/* C. Materi, Metode, dan Media */}
        <h4 className="text-xs font-bold text-[#1e3a5f] mt-3 mb-1">C. Materi, Metode, dan Media</h4>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-3">
          <tbody>
            <tr>
              <td className="w-36 bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Materi pokok</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.materiPokok}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Metode / teknik</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.metodeTeknik}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Media dan tempat</td>
              <td className="px-2.5 py-1 border border-slate-300">{template.mediaTempat}</td>
            </tr>
          </tbody>
        </table>

        {/* D. Langkah Kegiatan */}
        <h4 className="text-xs font-bold text-[#1e3a5f] mt-3 mb-1">D. Langkah Kegiatan</h4>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-3">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-28 px-2.5 py-1.5 border border-slate-300 text-left">Tahap</th>
              <th className="px-2.5 py-1.5 border border-slate-300 text-left">Kegiatan guru BK dan murid</th>
              <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Menit</th>
            </tr>
          </thead>
          <tbody>
            {template.langkah.map((row) => (
              <tr key={row.tahap}>
                <td className="px-2.5 py-1.5 border border-slate-300 font-semibold align-top bg-[#f8fafc]">
                  <div>{row.tahap}</div>
                  {row.subLabel && <div className="font-normal text-slate-700">{row.subLabel}</div>}
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300 align-top">
                  <ul className="list-disc pl-4 space-y-0.5">
                    {row.kegiatan.map((k) => (
                      <li key={k}>{k}</li>
                    ))}
                  </ul>
                </td>
                <td className="px-2 py-1.5 border border-slate-300 text-center align-top tabular-nums">
                  {row.menit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* E. Asesmen dan Tindak Lanjut */}
        <h4 className="text-xs font-bold text-[#1e3a5f] mt-3 mb-1">E. Asesmen dan Tindak Lanjut</h4>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-5">
          <tbody>
            <tr>
              <td className="w-36 bg-[#eef4fb] font-semibold px-2.5 py-1.5 border border-slate-300 align-top">
                Asesmen awal
              </td>
              <td className="px-2.5 py-1.5 border border-slate-300">{template.asesmenAwal}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1.5 border border-slate-300 align-top">
                Evaluasi proses
              </td>
              <td className="px-2.5 py-1.5 border border-slate-300">{template.evaluasiProses}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1.5 border border-slate-300 align-top">
                Evaluasi hasil
              </td>
              <td className="px-2.5 py-1.5 border border-slate-300">
                <ul className="list-disc pl-4 space-y-0.5">
                  {template.evaluasiHasil.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1.5 border border-slate-300 align-top">
                Tindak lanjut
              </td>
              <td className="px-2.5 py-1.5 border border-slate-300">{template.tindakLanjut}</td>
            </tr>
          </tbody>
        </table>

        {/* Tanda Tangan Otomatis */}
        <div className="grid grid-cols-2 gap-8 text-center text-[11px] mt-5 print-break-avoid">
          <div>
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div className="h-14" />
            <p className="font-semibold underline">{school.kepalaSekolah || '...........................'}</p>
            <p className="font-mono text-[10px]">NIP. {school.nipKepalaSekolah || '...........................'}</p>
          </div>
          <div>
            <p>{kota}, {formatTanggalIndo(todayISO())}</p>
            <p>Guru BK</p>
            <div className="h-14" />
            <p className="font-semibold underline">{school.namaGuruBk || 'Hari Maktoharibi, S.Pd.'}</p>
            <p className="font-mono text-[10px]">NIP. {school.nipGuruBk || '...........................'}</p>
          </div>
        </div>

        <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">
          Halaman {template.pageStart}
        </div>
      </div>

      {/* HALAMAN 2: Lampiran 1, 2, dan 3 */}
      <div className="bg-white border border-neutral-200 rounded-md p-7 sm:p-10 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document print-page-break">
        <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
          <span className="font-medium text-slate-600">{school.namaSekolah}</span>
          <span>RPL BK SMP / MTs</span>
        </div>

        <h3 className="text-xs sm:text-sm font-bold text-[#1e3a5f] mb-2">
          {template.code} &nbsp;|&nbsp; Lampiran 1. Uraian Materi
        </h3>
        <table className="w-full border-collapse border border-slate-300 text-xs mb-6">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-44 px-3 py-1.5 border border-slate-300 text-left">Pokok</th>
              <th className="px-3 py-1.5 border border-slate-300 text-left">Penjelasan</th>
            </tr>
          </thead>
          <tbody>
            {template.lampiran1Materi.map((m) => (
              <tr key={m.pokok}>
                <td className="px-3 py-2 border border-slate-300 font-semibold bg-[#f8fafc]">{m.pokok}</td>
                <td className="px-3 py-2 border border-slate-300">{m.penjelasan}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="text-xs sm:text-sm font-bold text-[#1e3a5f] mb-1.5">
          Lampiran 2. Lembar Kerja Murid
        </h3>
        <p className="text-xs text-slate-800 mb-4">
          Nama: ......................................... &nbsp;&nbsp; Kelas: ............. &nbsp;&nbsp; Tanggal: .......................
        </p>
        <div className="space-y-6 mb-8 text-xs text-slate-900">
          {template.lampiran2LembarKerja.map((q) => (
            <div key={q}>
              <p className="font-medium mb-6">{q}</p>
              <div className="border-b border-dotted border-slate-400" />
            </div>
          ))}
        </div>

        <h3 className="text-xs sm:text-sm font-bold text-[#1e3a5f] mb-1.5">
          Lampiran 3. Lembar Evaluasi
        </h3>
        <p className="text-xs text-slate-800 mb-1.5">
          Penilaian proses (diisi guru BK). Skor: 1 kurang, 2 cukup, 3 baik, 4 sangat baik.
        </p>
        <table className="w-full border-collapse border border-slate-300 text-xs mb-5">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="px-3 py-1.5 border border-slate-300 text-left">Aspek yang diamati</th>
              <th className="w-11 px-2 py-1.5 border border-slate-300 text-center">1</th>
              <th className="w-11 px-2 py-1.5 border border-slate-300 text-center">2</th>
              <th className="w-11 px-2 py-1.5 border border-slate-300 text-center">3</th>
              <th className="w-11 px-2 py-1.5 border border-slate-300 text-center">4</th>
            </tr>
          </thead>
          <tbody>
            {RPL_EVALUASI_PROSES_ASPEK.map((a) => (
              <tr key={a}>
                <td className="px-3 py-2 border border-slate-300">{a}</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-slate-800 mb-1.5">Penilaian hasil (diisi murid). Beri tanda centang.</p>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="px-3 py-1.5 border border-slate-300 text-left">Pernyataan</th>
              <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Ya</th>
              <th className="w-20 px-2 py-1.5 border border-slate-300 text-center">Belum</th>
            </tr>
          </thead>
          <tbody>
            {RPL_EVALUASI_HASIL_PERNYATAAN.map((p) => (
              <tr key={p}>
                <td className="px-3 py-2 border border-slate-300">{p}</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
                <td className="px-2 py-2 border border-slate-300">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">
          Halaman {template.pageEnd}
        </div>
      </div>
    </div>
  );
};
