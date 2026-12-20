import React, { useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2, CalendarDays, CalendarCheck2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { createRecord, deleteRecord, logActivity, truncateString, updateRecord } from '../lib/firebase';
import { STATUS_AGENDA_LIST, type CounselingAgenda, type NavSectionId } from '../types/models';
import { BULAN_INDO, formatTanggalIndo, todayISO } from '../utils/formatters';
import { KALDIK_CATEGORY_META, getKaldikEventsForDate } from '../data/kaldik2627';
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  StatusLabel,
  btnPrimaryClass,
  btnSecondaryClass,
  getStatusTone,
  inputClass,
} from '../components/UiPrimitives';

interface AgendaPageProps {
  onNavigate?: (section: NavSectionId) => void;
}

export const AgendaPage: React.FC<AgendaPageProps> = ({ onNavigate }) => {
  const { isGuruBK, profile, role } = useAuth();
  const { agendas, refreshCollection } = useData();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'bulan' | 'minggu' | 'daftar'>('bulan');
  const [cursor, setCursor] = useState(() => new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CounselingAgenda | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CounselingAgenda | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyAgenda = () => ({
    namaKegiatan: '',
    tanggal: todayISO(),
    waktu: '08:00 - 09:00 WIB',
    tempat: 'Ruang BK',
    sasaranKelas: '',
    deskripsi: '',
    status: 'Terjadwal' as CounselingAgenda['status'],
  });
  const [form, setForm] = useState(emptyAgenda());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const monthCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: { day: number | null; iso?: string; items: CounselingAgenda[] }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, items: [] });
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        iso,
        items: agendas.filter((a) => a.tanggal === iso),
      });
    }
    return cells;
  }, [year, month, agendas]);

  const weekDays = useMemo(() => {
    const start = new Date(cursor);
    start.setDate(cursor.getDate() - cursor.getDay());
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      return {
        label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }),
        iso,
        items: agendas.filter((a) => a.tanggal === iso),
      };
    });
  }, [cursor, agendas]);

  const sortedList = useMemo(
    () => agendas.slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [agendas]
  );

  const openCreate = (date?: string) => {
    setEditing(null);
    setForm({ ...emptyAgenda(), tanggal: date || todayISO() });
    setModalOpen(true);
  };

  const openEdit = (a: CounselingAgenda) => {
    setEditing(a);
    setForm({
      namaKegiatan: a.namaKegiatan,
      tanggal: a.tanggal,
      waktu: a.waktu || '',
      tempat: a.tempat || '',
      sasaranKelas: a.sasaranKelas || '',
      deskripsi: a.deskripsi || '',
      status: a.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      namaKegiatan: truncateString(form.namaKegiatan, 200),
      tanggal: truncateString(form.tanggal, 20),
      waktu: truncateString(form.waktu, 40),
      tempat: truncateString(form.tempat, 150),
      sasaranKelas: truncateString(form.sasaranKelas, 100),
      deskripsi: truncateString(form.deskripsi, 1500),
      status: form.status,
    };
    try {
      if (editing) {
        await updateRecord('counseling_agendas', editing.id, payload);
        await logActivity('Edit Agenda', 'Agenda BK', payload.namaKegiatan, profile?.nama, role);
        showToast('Agenda BK diperbarui.', 'success');
      } else {
        await createRecord('counseling_agendas', payload);
        await logActivity('Tambah Agenda', 'Agenda BK', payload.namaKegiatan, profile?.nama, role);
        showToast('Agenda BK ditambahkan.', 'success');
      }
      await refreshCollection('agendas');
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan agenda.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('counseling_agendas', deleteTarget.id);
      await logActivity('Hapus Agenda', 'Agenda BK', deleteTarget.namaKegiatan, profile?.nama, role);
      await refreshCollection('agendas');
      showToast('Agenda dihapus.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus agenda.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Agenda BK"
        description="Kalender bulanan, mingguan, dan daftar pengingat kegiatan Bimbingan dan Konseling."
        actions={
          <>
            {onNavigate && (
              <button onClick={() => onNavigate('jadwal-kbm')} className={btnSecondaryClass}>
                <CalendarCheck2 className="w-4 h-4" />
                Jadwal KBM
              </button>
            )}
            {isGuruBK && (
              <button onClick={() => openCreate()} className={btnPrimaryClass}>
                <Plus className="w-4 h-4" />
                Tambah Agenda
              </button>
            )}
          </>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-1 p-1 bg-white/45 dark:bg-white/10 backdrop-blur-sm border border-white/70 dark:border-white/15 rounded-xl">
          {([
            ['bulan', 'Bulanan'],
            ['minggu', 'Mingguan'],
            ['daftar', 'Daftar Agenda'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setViewMode(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === key ? 'bg-white dark:bg-slate-900/75 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {viewMode !== 'daftar' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const next = new Date(cursor);
                if (viewMode === 'bulan') next.setMonth(month - 1);
                else next.setDate(cursor.getDate() - 7);
                setCursor(next);
              }}
              className="p-2 glass-card rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900 dark:text-white min-w-[150px] text-center">
              {BULAN_INDO[month]} {year}
            </span>
            <button
              onClick={() => {
                const next = new Date(cursor);
                if (viewMode === 'bulan') next.setMonth(month + 1);
                else next.setDate(cursor.getDate() + 7);
                setCursor(next);
              }}
              className="p-2 glass-card rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button onClick={() => setCursor(new Date())} className={btnSecondaryClass}>
              Hari Ini
            </button>
          </div>
        )}
      </div>

      {viewMode === 'bulan' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 bg-slate-50 dark:bg-white/5 border-b border-neutral-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                  <div key={d} className="px-2 py-2.5 text-center border-r last:border-r-0 border-neutral-200 dark:border-white/15">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthCells.map((cell, idx) => {
                  const isToday = cell.iso === todayISO();
                  const kaldikHits = cell.iso ? getKaldikEventsForDate(cell.iso, { highlightOnly: true }) : [];
                  return (
                    <div
                      key={idx}
                      onClick={() => isGuruBK && cell.iso && openCreate(cell.iso)}
                      className={`min-h-[96px] p-1.5 border-b border-r border-slate-100 dark:border-white/10 text-xs ${
                        cell.day
                          ? 'bg-white dark:bg-slate-900/75 hover:bg-slate-50/70 dark:hover:bg-white/10 cursor-pointer'
                          : 'bg-white/20 dark:bg-white/[0.03]'
                      }`}
                    >
                      {cell.day && (
                        <>
                          <span
                            className={`inline-flex w-6 h-6 items-center justify-center rounded-full tabular-nums ${
                              isToday ? 'bg-navy-900 dark:bg-sky-500 text-white font-semibold' : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {cell.day}
                          </span>
                          <div className="mt-1 space-y-1">
                            {kaldikHits.slice(0, 2).map((ev) => (
                              <div
                                key={ev.id}
                                className={`w-full text-left px-1.5 py-0.5 rounded border truncate text-[10px] font-medium ${KALDIK_CATEGORY_META[ev.category].badgeClass}`}
                                title={`Kaldik: ${ev.kegiatan} (${ev.tanggalLabel})`}
                              >
                                {ev.kegiatan}
                              </div>
                            ))}
                            {cell.items.map((a) => (
                              <button
                                key={a.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isGuruBK) openEdit(a);
                                }}
                                className="w-full text-left px-1.5 py-0.5 rounded bg-brand-50 dark:bg-sky-500/15 text-brand-900 dark:text-sky-200 truncate text-[11px] font-medium hover:bg-brand-100 dark:hover:bg-sky-500/25 cursor-pointer"
                                title={`${a.namaKegiatan} (${a.waktu || '-'})`}
                              >
                                {a.namaKegiatan}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'minggu' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((wd) => (
            <div
              key={wd.iso}
              onClick={() => isGuruBK && openCreate(wd.iso)}
              className={`glass-card rounded-2xl p-3 min-h-[200px] ${
                isGuruBK ? 'cursor-pointer hover:border-brand-200' : ''
              }`}
            >
              <p className={`text-xs font-semibold pb-2 mb-2 border-b border-slate-100 dark:border-white/10 ${wd.iso === todayISO() ? 'text-brand-700 dark:text-sky-300' : 'text-slate-700 dark:text-slate-200'}`}>
                {wd.label}
              </p>
              <div className="space-y-2">
                {getKaldikEventsForDate(wd.iso, { highlightOnly: true }).map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-1.5 rounded-lg border text-[10px] font-medium ${KALDIK_CATEGORY_META[ev.category].badgeClass}`}
                  >
                    <p className="font-semibold leading-snug">{ev.kegiatan}</p>
                    <p className="opacity-80 mt-0.5">Kaldik · {ev.tanggalLabel}</p>
                  </div>
                ))}
                {wd.items.length === 0 && getKaldikEventsForDate(wd.iso, { highlightOnly: true }).length === 0 ? (
                  <p className="text-[11px] text-slate-400 dark:text-slate-400">Tidak ada agenda</p>
                ) : (
                  wd.items.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isGuruBK) openEdit(a);
                      }}
                      className={`w-full text-left p-2 bg-slate-50 dark:bg-white/5 border border-neutral-200 dark:border-white/15 rounded-lg text-xs transition-colors ${
                        isGuruBK ? 'hover:border-brand-500 hover:bg-brand-50/60 dark:hover:bg-sky-500/20 cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">{a.namaKegiatan}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{a.waktu || '-'}</p>
                      <p className="text-slate-500 dark:text-slate-400">{a.tempat || '-'}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'daftar' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          {sortedList.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="w-5 h-5" />}
              title="Belum ada agenda BK"
              description="Tambahkan jadwal kegiatan layanan, rapat koordinasi, atau kunjungan rumah."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/45 dark:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="px-4 py-3">Tanggal & Waktu</th>
                    <th className="px-4 py-3">Nama Kegiatan</th>
                    <th className="px-4 py-3">Tempat / Sasaran</th>
                    <th className="px-4 py-3">Status</th>
                    {isGuruBK && <th className="px-4 py-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {sortedList.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 text-xs whitespace-nowrap tabular-nums">
                        <div className="font-medium text-slate-900 dark:text-white">{formatTanggalIndo(a.tanggal)}</div>
                        <div className="text-slate-500 dark:text-slate-400">{a.waktu || '-'}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-slate-900 dark:text-white">{a.namaKegiatan}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-sm">{a.deskripsi}</div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <div>{a.tempat || '-'}</div>
                        <div className="text-slate-400 dark:text-slate-400">{a.sasaranKelas || '-'}</div>
                      </td>
                      <td className="px-4 py-2.5"><StatusLabel label={a.status} tone={getStatusTone(a.status)} /></td>
                      {isGuruBK && (
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <button onClick={() => openEdit(a)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-sky-300 hover:bg-brand-50 dark:hover:bg-sky-500/20 rounded-md cursor-pointer"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteTarget(a)} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Agenda BK' : 'Tambah Agenda BK'}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" form="agenda-form" disabled={saving} className={btnPrimaryClass}>
              {saving ? 'Menyimpan...' : 'Simpan Agenda'}
            </button>
          </>
        }
      >
        <form id="agenda-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel label="Nama Kegiatan" required />
            <input type="text" required value={form.namaKegiatan} onChange={(e) => setForm({ ...form, namaKegiatan: e.target.value })} className={inputClass} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Tanggal" required />
              <input type="date" required value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Waktu" />
              <input type="text" value={form.waktu} onChange={(e) => setForm({ ...form, waktu: e.target.value })} placeholder="08:00 - 09:00 WIB" className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Tempat" />
              <input type="text" value={form.tempat} onChange={(e) => setForm({ ...form, tempat: e.target.value })} className={inputClass} />
            </div>
            <div>
              <FieldLabel label="Sasaran Kelas" />
              <input type="text" value={form.sasaranKelas} onChange={(e) => setForm({ ...form, sasaranKelas: e.target.value })} placeholder="VII-A / Semua Kelas" className={inputClass} />
            </div>
          </div>
          <div>
            <FieldLabel label="Status Kegiatan" required />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CounselingAgenda['status'] })} className={inputClass}>
              {STATUS_AGENDA_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel label="Deskripsi Kegiatan" />
            <textarea rows={3} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className={inputClass} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Agenda"
        message={`Hapus agenda "${deleteTarget?.namaKegiatan}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
