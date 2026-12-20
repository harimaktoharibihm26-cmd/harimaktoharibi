import React, { useMemo, useState } from 'react';
import { Printer, FileText, Download, Archive } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, logActivity } from '../lib/firebase';
import {
  BIDANG_LAYANAN_LIST,
  JENIS_LAPORAN_LIST,
  JENIS_LAYANAN_LIST,
} from '../types/models';
import { exportTableToPDF, exportToExcel, formatTanggalIndo } from '../utils/formatters';
import {
  AccessRestricted,
  PageHeader,
  SchoolLetterhead,
  SchoolSignatureBlock,
  btnPrimaryClass,
  btnSecondaryClass,
} from '../components/UiPrimitives';

export const ReportsPage: React.FC = () => {
  const { schoolProfile, isGuruBK, isWaliKelas, canViewConfidential, profile, role } = useAuth();
  const { services, cases, followups, akpdResponses, programs, students, rpls, reports, refreshCollection } = useData();
  const { showToast } = useToast();

  const [reportId, setReportId] = useState<string>(JENIS_LAPORAN_LIST[0].id);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [filterJenis, setFilterJenis] = useState('ALL');
  const [savingArchive, setSavingArchive] = useState(false);

  const selectedMeta = JENIS_LAPORAN_LIST.find((r) => r.id === reportId) || JENIS_LAPORAN_LIST[0];

  const classOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.kelas))).sort(),
    [students]
  );

  const reportData = useMemo<{ headers: string[]; rows: (string | number)[][]; summary: string }>(() => {
    const filteredServices = services.filter((s) => {
      if (dateStart && s.tanggal < dateStart) return false;
      if (dateEnd && s.tanggal > dateEnd) return false;
      if (filterKelas !== 'ALL' && s.kelas !== filterKelas) return false;
      if (filterJenis !== 'ALL' && s.jenisLayanan !== filterJenis) return false;
      return true;
    });

    switch (reportId) {
      case 'layanan-harian':
      case 'layanan-bulanan':
      case 'layanan-semester':
      case 'tahunan-bk':
        return {
          headers: ['No', 'Tanggal', 'Jenis Layanan', 'Bidang', 'Sasaran', 'Kelas', 'Topik', 'Hasil'],
          rows: filteredServices.map((s, i) => [
            i + 1,
            formatTanggalIndo(s.tanggal),
            s.jenisLayanan,
            s.bidangLayanan,
            s.namaSasaran,
            s.kelas,
            s.topik,
            s.hasil || '-',
          ]),
          summary: `Total pelaksanaan layanan BK pada periode terpilih: ${filteredServices.length} kegiatan.`,
        };
      case 'rekap-kelas': {
        const map: Record<string, number> = {};
        filteredServices.forEach((s) => { map[s.kelas] = (map[s.kelas] || 0) + 1; });
        const rows = Object.entries(map).sort().map(([k, v], i) => [i + 1, k, v]);
        return { headers: ['No', 'Kelas', 'Jumlah Layanan'], rows, summary: `Sebaran layanan pada ${rows.length} kelompok kelas.` };
      }
      case 'rekap-jenis': {
        const rows = JENIS_LAYANAN_LIST.map((j, i) => [
          i + 1,
          j,
          filteredServices.filter((s) => s.jenisLayanan === j).length,
        ]);
        return { headers: ['No', 'Jenis Layanan', 'Jumlah'], rows, summary: `Rekapitulasi seluruh 11 jenis layanan BK.` };
      }
      case 'rekap-bidang': {
        const rows = BIDANG_LAYANAN_LIST.map((b, i) => [
          i + 1,
          b,
          filteredServices.filter((s) => s.bidangLayanan === b).length,
        ]);
        return { headers: ['No', 'Bidang Layanan', 'Jumlah Layanan'], rows, summary: `Rekapitulasi 4 bidang layanan BK.` };
      }
      case 'rekap-kasus': {
        if (!canViewConfidential) {
          return {
            headers: ['Keterangan'],
            rows: [['Data kasus bersifat rahasia dan tidak ditampilkan untuk peran Anda.']],
            summary: 'Akses terbatas.',
          };
        }
        const filteredCases = cases.filter((c) => {
          if (dateStart && c.tanggalKejadian < dateStart) return false;
          if (dateEnd && c.tanggalKejadian > dateEnd) return false;
          if (filterKelas !== 'ALL' && c.kelas !== filterKelas) return false;
          return true;
        });
        return {
          headers: ['No', 'No. Kasus', 'Tanggal', 'Siswa', 'Kelas', 'Kategori', 'Prioritas', 'Status'],
          rows: filteredCases.map((c, i) => [i + 1, c.nomorKasus, formatTanggalIndo(c.tanggalKejadian), c.namaSiswa, c.kelas, c.kategori, c.prioritas, c.status]),
          summary: `Total kasus tercatat: ${filteredCases.length} (${filteredCases.filter((c) => c.status === 'Selesai').length} selesai).`,
        };
      }
      case 'tindak-lanjut': {
        if (!canViewConfidential) {
          return {
            headers: ['Keterangan'],
            rows: [['Data tindak lanjut bersifat rahasia.']],
            summary: 'Akses terbatas.',
          };
        }
        const filteredFollowups = followups.filter((f) => {
          if (dateStart && f.tanggalRencana < dateStart) return false;
          if (dateEnd && f.tanggalRencana > dateEnd) return false;
          if (filterKelas !== 'ALL' && f.kelas !== filterKelas) return false;
          return true;
        });
        return {
          headers: ['No', 'Siswa', 'Kelas', 'Asal', 'Rencana', 'Target', 'Status'],
          rows: filteredFollowups.map((f, i) => [i + 1, f.namaSiswa, f.kelas, f.asalJenis, f.rencana, formatTanggalIndo(f.tanggalRencana), f.status]),
          summary: `Total tindak lanjut: ${filteredFollowups.length}.`,
        };
      }
      case 'hasil-akpd': {
        const filteredAkpd = akpdResponses.filter((r) => {
          if (dateStart && r.tanggalPengisian < dateStart) return false;
          if (dateEnd && r.tanggalPengisian > dateEnd) return false;
          if (filterKelas !== 'ALL' && r.kelas !== filterKelas) return false;
          return true;
        });
        return {
          headers: ['No', 'Nama Siswa', 'Kelas', 'Tanggal', 'Pribadi', 'Sosial', 'Belajar', 'Karier'],
          rows: filteredAkpd.map((r, i) => [i + 1, r.namaSiswa, r.kelas, formatTanggalIndo(r.tanggalPengisian), r.skorPribadi, r.skorSosial, r.skorBelajar, r.skorKarier]),
          summary: `Total responden AKPD: ${filteredAkpd.length} siswa.`,
        };
      }
      case 'program-tahunan':
      case 'program-semester': {
        const target = reportId === 'program-tahunan' ? 'Tahunan' : 'Semester';
        const list = programs.filter((p) => p.tipeProgram === target);
        return {
          headers: ['No', 'Bidang', 'Komponen', 'Kegiatan', 'Sasaran', 'Pelaksanaan', 'Target', 'Status'],
          rows: list.map((p, i) => [i + 1, p.bidangLayanan, p.komponenLayanan || '-', p.jenisKegiatan, p.sasaran || '-', p.bulanPelaksanaan || '-', p.targetKetercapaian || '-', p.statusPelaksanaan]),
          summary: `Total program ${target.toLowerCase()}: ${list.length}.`,
        };
      }
      case 'evaluasi-program': {
        const terlaksana = programs.filter((p) => p.statusPelaksanaan === 'Terlaksana').length;
        const pct = programs.length === 0 ? 0 : Math.round((terlaksana / programs.length) * 100);
        return {
          headers: ['Status', 'Jumlah Program', 'Persentase'],
          rows: ['Direncanakan', 'Berjalan', 'Terlaksana', 'Ditunda'].map((st) => {
            const cnt = programs.filter((p) => p.statusPelaksanaan === st).length;
            return [st, cnt, `${programs.length ? Math.round((cnt / programs.length) * 100) : 0}%`];
          }),
          summary: `Tingkat keterlaksanaan program BK: ${pct}% (${terlaksana} dari ${programs.length}).`,
        };
      }
      case 'evaluasi-layanan':
        return {
          headers: ['No', 'Tanggal', 'Topik', 'Jenis', 'Hasil', 'Evaluasi'],
          rows: filteredServices.map((s, i) => [i + 1, formatTanggalIndo(s.tanggal), s.topik, s.jenisLayanan, s.hasil || '-', s.evaluasi || '-']),
          summary: `Evaluasi hasil terhadap ${filteredServices.length} layanan BK.`,
        };
      case 'kinerja-guru':
        return {
          headers: ['Indikator Kinerja', 'Realisasi'],
          rows: [
            ['Total Peserta Didik Dampingan', students.length],
            ['Total Layanan BK Dilaksanakan', services.length],
            ['Total Perangkat RPL BK Tersusun', rpls.length],
            ['Total Program Kerja BK', programs.length],
            ['Total Responden AKPD Terolah', akpdResponses.length],
            ['Kasus Ditangani (Total)', canViewConfidential ? cases.length : 'Terbatas'],
          ],
          summary: `Ringkasan kinerja Guru BK: ${schoolProfile.namaGuruBk} · TP ${schoolProfile.tahunPelajaran}.`,
        };
      default:
        return { headers: [], rows: [], summary: '' };
    }
  }, [reportId, services, cases, followups, akpdResponses, programs, students, rpls, dateStart, dateEnd, filterKelas, filterJenis, canViewConfidential, schoolProfile]);

  if (isWaliKelas) {
    return (
      <div>
        <PageHeader title="Laporan & Evaluasi" />
        <AccessRestricted message="Pusat laporan resmi BK dikhususkan bagi Guru BK, Super Admin, dan Kepala Sekolah." />
      </div>
    );
  }

  const handleExportPdf = () => {
    exportTableToPDF({
      school: schoolProfile,
      title: selectedMeta.title,
      subtitle: `Tahun Pelajaran ${schoolProfile.tahunPelajaran} (${schoolProfile.semester}) · ${reportData.summary}`,
      headers: reportData.headers,
      rows: reportData.rows,
      fileName: `${selectedMeta.title.replace(/\s+/g, '_')}.pdf`,
      orientation: selectedMeta.orientation,
    });
  };

  const handleExportExcel = () => {
    const objRows = reportData.rows.map((r) => {
      const obj: Record<string, string | number> = {};
      reportData.headers.forEach((h, i) => {
        obj[h] = r[i] ?? '';
      });
      return obj;
    });
    exportToExcel(objRows, selectedMeta.title, `${selectedMeta.title.replace(/\s+/g, '_')}.xlsx`);
  };

  const handleSaveArchive = async () => {
    if (!isGuruBK) return;
    setSavingArchive(true);
    try {
      await createRecord(
        'counseling_reports',
        {
          jenisLaporan: selectedMeta.title,
          judul: `${selectedMeta.title} (${schoolProfile.tahunPelajaran})`,
          periodeAwal: dateStart,
          periodeAkhir: dateEnd,
          tahunPelajaran: schoolProfile.tahunPelajaran,
          semester: schoolProfile.semester,
          kelas: filterKelas,
          ringkasan: reportData.summary,
          jumlahData: reportData.rows.length,
        },
        { withTimestamps: 'createdOnly' }
      );
      await logActivity('Simpan Arsip Laporan', 'Laporan & Evaluasi', selectedMeta.title, profile?.nama, role);
      await refreshCollection('reports');
      showToast('Arsip laporan tersimpan ke database.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan arsip.', 'error');
    } finally {
      setSavingArchive(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Laporan & Evaluasi"
        description="15 jenis laporan administrasi dan evaluasi BK bersumber langsung dari database aktual."
        actions={
          <>
            {isGuruBK && (
              <button onClick={handleSaveArchive} disabled={savingArchive} className={btnSecondaryClass}>
                <Archive className="w-4 h-4" />
                Arsipkan
              </button>
            )}
            <button onClick={handleExportExcel} className={btnSecondaryClass}>
              <Download className="w-4 h-4" />
              Excel
            </button>
            <button onClick={() => window.print()} className={btnSecondaryClass}>
              <Printer className="w-4 h-4" />
              Cetak
            </button>
            <button onClick={handleExportPdf} className={btnPrimaryClass}>
              <FileText className="w-4 h-4" />
              PDF A4
            </button>
          </>
        }
      />

      <div className="glass-card rounded-2xl p-4 mb-5 space-y-3 no-print">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select value={reportId} onChange={(e) => setReportId(e.target.value)} className="lg:col-span-2 px-3 py-2 text-sm border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75 font-medium">
            {JENIS_LAPORAN_LIST.map((r, i) => (
              <option key={r.id} value={r.id}>
                {i + 1}. {r.title}
              </option>
            ))}
          </select>
          <input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} className="px-3 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg" title="Tanggal awal" />
          <input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} className="px-3 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg" title="Tanggal akhir" />
          <div className="flex gap-2">
            <select value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)} className="flex-1 min-w-0 px-2 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
              <option value="ALL">Semua Kelas</option>
              {classOptions.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <select value={filterJenis} onChange={(e) => setFilterJenis(e.target.value)} className="flex-1 min-w-0 px-2 py-2 text-xs border border-neutral-200 dark:border-white/15 rounded-lg bg-white dark:bg-slate-900/75">
              <option value="ALL">Semua Jenis</option>
              {JENIS_LAYANAN_LIST.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
        </div>
        {(dateStart || dateEnd || filterKelas !== 'ALL' || filterJenis !== 'ALL') && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setDateStart('');
                setDateEnd('');
                setFilterKelas('ALL');
                setFilterJenis('ALL');
              }}
              className="text-xs font-medium text-brand-700 dark:text-sky-300 hover:text-brand-900 dark:hover:text-sky-200 hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* Printable A4 Report Preview */}
      <div className="bg-white border border-neutral-200 rounded-md p-6 sm:p-10 shadow-sm text-slate-900 print-document">
        <SchoolLetterhead school={schoolProfile} />
        <div className="text-center mb-5">
          <h2 className="text-base font-bold uppercase text-slate-900">{selectedMeta.title}</h2>
          <p className="text-xs text-slate-600 mt-1">{reportData.summary}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-navy-900 text-white">
                {reportData.headers.map((h) => (
                  <th key={h} className="px-3 py-2 text-left border border-slate-300 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reportData.rows.length === 0 ? (
                <tr>
                  <td colSpan={reportData.headers.length} className="px-4 py-8 text-center text-slate-500">
                    Tidak ada data pada filter terpilih.
                  </td>
                </tr>
              ) : (
                reportData.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="even:bg-slate-50">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 border border-neutral-200 text-slate-800">{String(cell ?? '-')}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <SchoolSignatureBlock school={schoolProfile} />
      </div>

      {reports.length > 0 && (
        <div className="mt-6 glass-card rounded-2xl p-5 no-print">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Riwayat Arsip Laporan ({reports.length})</h3>
          <ul className="divide-y divide-slate-100 dark:divide-white/10 text-xs">
            {reports.slice(0, 10).map((rp) => (
              <li key={rp.id} className="py-2 flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800 dark:text-slate-100">{rp.judul}</span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">{rp.jumlahData || 0} baris</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
