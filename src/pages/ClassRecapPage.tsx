import React, { useMemo, useState } from 'react';
import { Printer, Search, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { compareKelas, exportTableToPDF } from '../utils/formatters';
import { EmptyState, PageHeader, btnPrimaryClass, btnSecondaryClass } from '../components/UiPrimitives';

export const ClassRecapPage: React.FC = () => {
  const { schoolProfile } = useAuth();
  const { students, classes } = useData();
  const [selectedTingkat, setSelectedTingkat] = useState<'ALL' | 'VII' | 'VIII' | 'IX'>('ALL');
  const [selectedKelas, setSelectedKelas] = useState<string>('');
  const [search, setSearch] = useState('');

  const recap = useMemo(() => {
    const map: Record<string, { kelas: string; tingkat: string; total: number; L: number; P: number }> = {};
    classes.forEach((c) => {
      if (c.namaKelas && !map[c.namaKelas]) {
        map[c.namaKelas] = { kelas: c.namaKelas, tingkat: c.tingkat, total: 0, L: 0, P: 0 };
      }
    });
    students
      .filter((s) => s.status === 'Aktif')
      .forEach((s) => {
        if (!map[s.kelas]) {
          map[s.kelas] = { kelas: s.kelas, tingkat: s.tingkat, total: 0, L: 0, P: 0 };
        }
        map[s.kelas].total += 1;
        if (s.jenisKelamin === 'L') map[s.kelas].L += 1;
        else map[s.kelas].P += 1;
      });
    return Object.values(map)
      .filter((r) => selectedTingkat === 'ALL' || r.tingkat === selectedTingkat)
      .sort((a, b) => compareKelas(a.kelas, b.kelas));
  }, [students, classes, selectedTingkat]);

  const activeKelas = selectedKelas || recap[0]?.kelas || '';

  const roster = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => s.status === 'Aktif' && (!activeKelas || s.kelas === activeKelas))
      .filter((s) => !q || s.namaLengkap.toLowerCase().includes(q) || (s.nis || '').toLowerCase().includes(q))
      .sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap));
  }, [students, activeKelas, search]);

  const handlePrintKelas = () => {
    if (!activeKelas) return;
    exportTableToPDF({
      school: schoolProfile,
      title: `Daftar Peserta Didik Kelas ${activeKelas}`,
      subtitle: `Tahun Pelajaran ${schoolProfile.tahunPelajaran} · Total: ${roster.length} Siswa`,
      headers: ['No', 'NIS', 'NISN', 'Nama Lengkap', 'JK', 'Orang Tua/Wali', 'No HP'],
      rows: roster.map((s, i) => [
        i + 1,
        s.nis || '-',
        s.nisn || '-',
        s.namaLengkap,
        s.jenisKelamin,
        s.namaOrangTua || '-',
        s.hpOrangTua || '-',
      ]),
      fileName: `Daftar_Siswa_Kelas_${activeKelas}.pdf`,
      orientation: 'portrait',
    });
  };

  return (
    <div>
      <PageHeader
        title="Rekap Kelas"
        description="Rekapitulasi jumlah siswa laki-laki dan perempuan setiap kelas VII, VIII, dan IX."
        actions={
          activeKelas && (
            <button onClick={handlePrintKelas} disabled={roster.length === 0} className={btnPrimaryClass}>
              <Printer className="w-4 h-4" />
              Cetak Daftar Kelas {activeKelas}
            </button>
          )
        }
      />

      {/* Segmented Tingkat Filter */}
      <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl mb-5">
        {(['ALL', 'VII', 'VIII', 'IX'] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setSelectedTingkat(t);
              setSelectedKelas('');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTingkat === t
                ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t === 'ALL' ? 'Semua Tingkat' : `Kelas ${t}`}
          </button>
        ))}
      </div>

      {recap.length === 0 ? (
        <div className="glass-card rounded-2xl">
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title="Belum ada data kelas terisi"
            description="Tambahkan data siswa terlebih dahulu untuk melihat rekapitulasi jumlah siswa per kelas."
          />
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            {recap.map((r) => {
              const active = r.kelas === activeKelas;
              return (
                <button
                  key={r.kelas}
                  onClick={() => setSelectedKelas(r.kelas)}
                  className={`w-full text-left p-4 rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white border-neutral-200 dark:border-white/15 hover:border-brand-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold">Kelas {r.kelas}</span>
                    <span className="text-lg font-semibold tabular-nums">{r.total}</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 text-xs mt-1.5 tabular-nums ${
                      active ? 'text-neutral-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>Laki-laki: {r.L}</span>
                    <span aria-hidden="true">·</span>
                    <span>Perempuan: {r.P}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Daftar Siswa Kelas {activeKelas}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{roster.length} siswa aktif</p>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau NIS..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm glass-input rounded-xl focus:outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-2.5 w-12">No</th>
                    <th className="px-4 py-2.5">NIS</th>
                    <th className="px-4 py-2.5">Nama Lengkap</th>
                    <th className="px-4 py-2.5">JK</th>
                    <th className="px-4 py-2.5">Orang Tua/Wali</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {roster.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        Belum ada siswa aktif di kelas ini.
                      </td>
                    </tr>
                  ) : (
                    roster.map((s, idx) => (
                      <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">{s.nis || '-'}</td>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{s.namaLengkap}</td>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-200">{s.jenisKelamin}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">{s.namaOrangTua || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-neutral-200 dark:border-white/15 flex justify-end">
              <button onClick={handlePrintKelas} disabled={roster.length === 0} className={btnSecondaryClass}>
                <Printer className="w-4 h-4" />
                Unduh PDF Kelas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
