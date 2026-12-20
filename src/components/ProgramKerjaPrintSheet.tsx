import React from 'react';
import {
  ANGKET_20_ITEMS,
  PROGRAM_SEMESTER_SMP_GANJIL,
  PROGRAM_SEMESTER_SMP_GENAP,
  PROGRAM_TAHUNAN_P01,
  type ProgramKerjaSheetId,
  type ProgramSemesterRow,
} from '../data/programKerjaPdf';
import type { SchoolProfile } from '../types/models';
import { formatTanggalIndo, todayISO } from '../utils/formatters';

interface ProgramKerjaPrintSheetProps {
  sheetId: ProgramKerjaSheetId;
  school: SchoolProfile;
}

const SheetHeader: React.FC<{ schoolName: string }> = ({ schoolName }) => (
  <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-200 pb-1.5 mb-3">
    <span className="font-medium text-slate-600">{schoolName}</span>
    <span>Program Kerja BK</span>
  </div>
);

const DualSignature: React.FC<{ school: SchoolProfile }> = ({ school }) => {
  const kota = school.kota || 'Kota Bekasi';
  return (
    <div className="grid grid-cols-2 gap-8 text-center text-[11px] mt-7 text-slate-900 print-break-avoid">
      <div>
        <p>Mengetahui,</p>
        <p>Kepala Sekolah</p>
        <div className="h-14" />
        <p className="font-semibold underline">{school.kepalaSekolah || '...........................'}</p>
        <p className="font-mono text-[10px]">NIP. {school.nipKepalaSekolah || '...........................'}</p>
      </div>
      <div>
        <p>
          {kota}, {formatTanggalIndo(todayISO())}
        </p>
        <p>Guru BK</p>
        <div className="h-14" />
        <p className="font-semibold underline">{school.namaGuruBk || 'Hari Maktoharibi, S.Pd.'}</p>
        <p className="font-mono text-[10px]">NIP. {school.nipGuruBk || '...........................'}</p>
      </div>
    </div>
  );
};

const SemesterTable: React.FC<{
  kode: string;
  judul: string;
  rows: ProgramSemesterRow[];
  school: SchoolProfile;
  pageLabel: string;
}> = ({ kode, judul, rows, school, pageLabel }) => {
  const tahun = school.tahunPelajaran || '2026/2027';
  return (
    <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-9 max-w-[297mm] mx-auto shadow-sm text-slate-900 print-document">
      <SheetHeader schoolName={school.namaSekolah} />
      <h2 className="text-base font-bold text-[#1e3a5f]">
        {kode} &nbsp;|&nbsp; {judul}
      </h2>
      <p className="text-[11px] text-slate-700 mt-0.5 mb-3">
        <strong>{school.namaSekolah}</strong> &nbsp;|&nbsp; Tahun Ajaran {tahun} &nbsp;|&nbsp; Guru BK:{' '}
        {school.namaGuruBk || '-'}
      </p>

      <table className="w-full border-collapse border border-slate-300 text-[11px] text-slate-900">
        <thead>
          <tr className="bg-[#1e3a5f] text-white">
            <th className="w-20 px-2 py-1.5 border border-slate-300 text-left">Bulan</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Minggu</th>
            <th className="px-2.5 py-1.5 border border-slate-300 text-left">Kegiatan / topik layanan</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">RPL</th>
            <th className="w-36 px-2 py-1.5 border border-slate-300 text-left">Sasaran</th>
            <th className="w-36 px-2 py-1.5 border border-slate-300 text-left">Komponen</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Bidang</th>
            <th className="w-20 px-2 py-1.5 border border-slate-300 text-center">Terlaksana</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={`${r.bulan}-${r.kegiatan}-${idx}`}>
              <td className="px-2 py-1.5 border border-slate-300">{r.bulan}</td>
              <td className="px-2 py-1.5 border border-slate-300 text-center tabular-nums">{r.minggu}</td>
              <td className="px-2.5 py-1.5 border border-slate-300">{r.kegiatan}</td>
              <td className="px-2 py-1.5 border border-slate-300 text-center font-mono text-[10px]">{r.rpl}</td>
              <td className="px-2 py-1.5 border border-slate-300">{r.sasaran}</td>
              <td className="px-2 py-1.5 border border-slate-300">{r.komponen}</td>
              <td className="px-2 py-1.5 border border-slate-300 text-center">{r.bidang}</td>
              <td className="px-2 py-1.5 border border-slate-300">&nbsp;</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-[10px] italic text-slate-600 mt-2">
        Kode pada kolom RPL mengacu pada file RPL BK Siap Pakai (SMP-01 s.d. SMP-08). Topik dan bulan boleh diganti
        sesuai hasil angket.
      </p>

      <DualSignature school={school} />

      <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">
        {pageLabel}
      </div>
    </div>
  );
};

export const ProgramKerjaPrintSheet: React.FC<ProgramKerjaPrintSheetProps> = ({ sheetId, school }) => {
  const tahun = school.tahunPelajaran || '2026/2027';

  if (sheetId === 'A-01') {
    return (
      <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-9 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
        <SheetHeader schoolName={school.namaSekolah} />
        <h2 className="text-base font-bold text-[#1e3a5f]">A-01 &nbsp;|&nbsp; Angket Kebutuhan Murid</h2>
        <p className="text-[11px] italic text-slate-600 mb-3">
          Disusun sederhana untuk memetakan kebutuhan; bukan instrumen baku (seperti AKPD atau DCM).
        </p>

        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-3">
          <tbody>
            <tr>
              <td className="w-36 bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Nama / inisial</td>
              <td className="px-2.5 py-1 border border-slate-300">&nbsp;</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Kelas</td>
              <td className="px-2.5 py-1 border border-slate-300">&nbsp;</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Tanggal</td>
              <td className="px-2.5 py-1 border border-slate-300">&nbsp;</td>
            </tr>
          </tbody>
        </table>

        <p className="text-[11px] text-slate-800 mb-2">
          Petunjuk: tidak ada jawaban benar atau salah. Beri tanda centang (&#10003;) pada Ya bila sesuai dengan dirimu.
          Jawabanmu dijaga.
        </p>

        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-10 px-2 py-1.5 border border-slate-300 text-center">No</th>
              <th className="px-2.5 py-1.5 border border-slate-300 text-left">Pernyataan</th>
              <th className="w-14 px-2 py-1.5 border border-slate-300 text-center">Ya</th>
              <th className="w-14 px-2 py-1.5 border border-slate-300 text-center">Tidak</th>
            </tr>
          </thead>
          <tbody>
            {ANGKET_20_ITEMS.map((item) => (
              <tr key={item.no}>
                <td className="px-2 py-1.5 border border-slate-300 text-center tabular-nums">{item.no}</td>
                <td className="px-2.5 py-1.5 border border-slate-300">{item.pernyataan}</td>
                <td className="px-2 py-1.5 border border-slate-300">&nbsp;</td>
                <td className="px-2 py-1.5 border border-slate-300">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-[11px] text-slate-800 mt-4">
          Hal lain yang ingin saya sampaikan: ..........................................................................................................
        </p>

        <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">Halaman 2</div>
      </div>
    );
  }

  if (sheetId === 'A-02') {
    return (
      <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-9 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
        <SheetHeader schoolName={school.namaSekolah} />
        <h2 className="text-base font-bold text-[#1e3a5f]">A-02 &nbsp;|&nbsp; Rekap Angket dan Prioritas</h2>
        <p className="text-[11px] italic text-slate-600 mb-3">
          Persentase = jumlah &lsquo;Ya&rsquo; dibagi jumlah murid yang mengisi, dikali 100. Cara cepat: gunakan menu AKPD
          Digital / Rekap &amp; Prioritas.
        </p>

        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-3">
          <tbody>
            <tr>
              <td className="w-48 bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">Kelas</td>
              <td className="px-2.5 py-1 border border-slate-300">&nbsp;</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-1 border border-slate-300">
                Jumlah murid yang mengisi
              </td>
              <td className="px-2.5 py-1 border border-slate-300">&nbsp;</td>
            </tr>
          </tbody>
        </table>

        <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-8 px-1.5 py-1.5 border border-slate-300 text-center">No</th>
              <th className="w-16 px-2 py-1.5 border border-slate-300 text-left">Bidang</th>
              <th className="px-2 py-1.5 border border-slate-300 text-left">Pernyataan</th>
              <th className="w-12 px-1.5 py-1.5 border border-slate-300 text-center">Jml Ya</th>
              <th className="w-10 px-1.5 py-1.5 border border-slate-300 text-center">%</th>
              <th className="w-14 px-1.5 py-1.5 border border-slate-300 text-center">RPL SD</th>
              <th className="w-14 px-1.5 py-1.5 border border-slate-300 text-center">RPL SMP</th>
              <th className="w-14 px-1.5 py-1.5 border border-slate-300 text-center">RPL SMA</th>
            </tr>
          </thead>
          <tbody>
            {ANGKET_20_ITEMS.map((item) => (
              <tr key={item.no}>
                <td className="px-1.5 py-1 border border-slate-300 text-center tabular-nums">{item.no}</td>
                <td className="px-2 py-1 border border-slate-300">{item.bidang}</td>
                <td className="px-2 py-1 border border-slate-300">{item.pernyataan}</td>
                <td className="px-1.5 py-1 border border-slate-300">&nbsp;</td>
                <td className="px-1.5 py-1 border border-slate-300">&nbsp;</td>
                <td className="px-1.5 py-1 border border-slate-300 text-center font-mono text-[10px]">{item.rplSd}</td>
                <td className="px-1.5 py-1 border border-slate-300 text-center font-mono text-[10px] font-semibold text-[#1e3a5f]">
                  {item.rplSmp}
                </td>
                <td className="px-1.5 py-1 border border-slate-300 text-center font-mono text-[10px]">{item.rplSma}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-[10.5px] italic text-slate-700 mt-3">
          Patokan prioritas (boleh diubah): <strong>50% ke atas = Tinggi</strong>;{' '}
          <strong>25% sampai 49% = Sedang</strong>; <strong>di bawah 25% = Rendah</strong>.
        </p>

        <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">Halaman 3</div>
      </div>
    );
  }

  if (sheetId === 'P-01') {
    return (
      <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-10 max-w-[210mm] mx-auto shadow-sm text-slate-900 print-document">
        <SheetHeader schoolName={school.namaSekolah} />
        <h2 className="text-base font-bold text-[#1e3a5f]">P-01 &nbsp;|&nbsp; Program Tahunan BK</h2>
        <p className="text-[11px] italic text-slate-600 mb-3">
          Ganti bagian dalam kurung [ ]. Rencana kegiatan rinci ada pada Program Semester.
        </p>

        <div className="text-center font-bold text-xs sm:text-sm text-slate-900 mb-4">
          {school.namaSekolah} &nbsp;|&nbsp; Tahun Ajaran {tahun}
        </div>

        <h3 className="text-xs font-bold text-[#1e3a5f] mb-1">A. Rasional</h3>
        <p className="text-[11.5px] leading-relaxed text-slate-900 mb-4">
          {PROGRAM_TAHUNAN_P01.rasionalTemplate(school.namaSekolah)}
        </p>

        <h3 className="text-xs font-bold text-[#1e3a5f] mb-1">B. Dasar</h3>
        <ul className="list-disc pl-5 text-[11.5px] space-y-1 text-slate-900 mb-4">
          {PROGRAM_TAHUNAN_P01.dasar.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>

        <h3 className="text-xs font-bold text-[#1e3a5f] mb-1">C. Tujuan</h3>
        <ol className="list-decimal pl-5 text-[11.5px] space-y-1 text-slate-900 mb-4">
          {PROGRAM_TAHUNAN_P01.tujuan.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>

        <h3 className="text-xs font-bold text-[#1e3a5f] mb-1.5">D. Komponen dan kegiatan</h3>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-4">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-36 px-2.5 py-1.5 border border-slate-300 text-left">Komponen</th>
              <th className="px-2.5 py-1.5 border border-slate-300 text-left">Kegiatan utama</th>
              <th className="w-32 px-2.5 py-1.5 border border-slate-300 text-left">Sasaran</th>
              <th className="w-28 px-2.5 py-1.5 border border-slate-300 text-left">Waktu</th>
            </tr>
          </thead>
          <tbody>
            {PROGRAM_TAHUNAN_P01.komponenRows.map((row) => (
              <tr key={row.komponen}>
                <td className="px-2.5 py-2 border border-slate-300 font-semibold">{row.komponen}</td>
                <td className="px-2.5 py-2 border border-slate-300">{row.kegiatanUtama}</td>
                <td className="px-2.5 py-2 border border-slate-300">{row.sasaran}</td>
                <td className="px-2.5 py-2 border border-slate-300">{row.waktu}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="text-xs font-bold text-[#1e3a5f] mb-1.5">E. Sarana, biaya, dan evaluasi</h3>
        <table className="w-full border-collapse border border-slate-300 text-[11px] mb-4">
          <tbody>
            <tr>
              <td className="w-36 bg-[#eef4fb] font-semibold px-2.5 py-2 border border-slate-300">Sarana</td>
              <td className="px-2.5 py-2 border border-slate-300">{PROGRAM_TAHUNAN_P01.sarana}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-2 border border-slate-300">Perkiraan biaya</td>
              <td className="px-2.5 py-2 border border-slate-300">{PROGRAM_TAHUNAN_P01.biaya}</td>
            </tr>
            <tr>
              <td className="bg-[#eef4fb] font-semibold px-2.5 py-2 border border-slate-300">Evaluasi</td>
              <td className="px-2.5 py-2 border border-slate-300">{PROGRAM_TAHUNAN_P01.evaluasi}</td>
            </tr>
          </tbody>
        </table>

        <DualSignature school={school} />

        <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">Halaman 4</div>
      </div>
    );
  }

  if (sheetId === 'P-03-GANJIL') {
    return (
      <SemesterTable
        kode="P-03"
        judul="Program Semester Ganjil | SMP / MTs"
        rows={PROGRAM_SEMESTER_SMP_GANJIL}
        school={school}
        pageLabel="Halaman 7"
      />
    );
  }

  if (sheetId === 'P-03-GENAP') {
    return (
      <SemesterTable
        kode="P-03"
        judul="Program Semester Genap | SMP / MTs"
        rows={PROGRAM_SEMESTER_SMP_GENAP}
        school={school}
        pageLabel="Halaman 8"
      />
    );
  }

  // P-05: Format Program Semester Kosong (14 rows)
  return (
    <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-9 max-w-[297mm] mx-auto shadow-sm text-slate-900 print-document">
      <SheetHeader schoolName={school.namaSekolah} />
      <h2 className="text-base font-bold text-[#1e3a5f]">P-05 &nbsp;|&nbsp; Format Program Semester Kosong</h2>
      <p className="text-[11px] text-slate-700 mt-0.5 mb-3">
        <strong>{school.namaSekolah}</strong> &nbsp;|&nbsp; Tahun Ajaran {tahun} &nbsp;|&nbsp; Semester [Ganjil / Genap]
      </p>

      <table className="w-full border-collapse border border-slate-300 text-[11px]">
        <thead>
          <tr className="bg-[#1e3a5f] text-white">
            <th className="w-20 px-2 py-1.5 border border-slate-300 text-left">Bulan</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Minggu</th>
            <th className="px-2.5 py-1.5 border border-slate-300 text-left">Kegiatan / topik layanan</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">RPL</th>
            <th className="w-36 px-2 py-1.5 border border-slate-300 text-left">Sasaran</th>
            <th className="w-36 px-2 py-1.5 border border-slate-300 text-left">Komponen</th>
            <th className="w-16 px-2 py-1.5 border border-slate-300 text-center">Bidang</th>
            <th className="w-20 px-2 py-1.5 border border-slate-300 text-center">Terlaksana</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 14 }).map((_, i) => (
            <tr key={i} className="h-7">
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
              <td className="px-2 border border-slate-300">&nbsp;</td>
            </tr>
          ))}
        </tbody>
      </table>

      <DualSignature school={school} />

      <div className="mt-6 pt-2 text-center text-[10px] text-slate-500 border-t border-slate-100">Halaman 11</div>
    </div>
  );
};
