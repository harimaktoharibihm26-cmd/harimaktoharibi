import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { SchoolProfile, Student, TingkatKelas } from '../types/models';

export const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function formatTanggalIndo(dateStr?: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${Number(d)} ${BULAN_INDO[monthIdx]} ${y}`;
}

export function formatTimestampIndo(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '-';
  const d = ts.toDate();
  return `${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}, ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(dateStr?: string): string {
  if (!dateStr || dateStr.length < 7) return '';
  return dateStr.slice(0, 7);
}

export function inferTingkatFromKelas(kelas: string): TingkatKelas {
  const upper = kelas.toUpperCase().trim();
  if (upper.startsWith('IX') || upper.startsWith('9')) return 'IX';
  if (upper.startsWith('VIII') || upper.startsWith('8')) return 'VIII';
  return 'VII';
}

export function compareKelas(a: string, b: string): number {
  const rank = (k: string): number => {
    const t = inferTingkatFromKelas(k);
    if (t === 'VII') return 7;
    if (t === 'VIII') return 8;
    return 9;
  };
  const diff = rank(a) - rank(b);
  if (diff !== 0) return diff;
  return a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' });
}

export function sanitizeFileName(name: string): string {
  return (name || 'Dokumen')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 80);
}

function nextSequenceFromStrings(existingNumbers: string[], fallbackCount: number): number {
  let maxSeq = fallbackCount;
  for (const raw of existingNumbers) {
    const matches = raw.match(/\d+/g);
    if (!matches || matches.length === 0) continue;
    // Pick the 3-5 digit sequence chunk (ignoring 4-digit year at the end/middle when possible)
    const yearStr = String(new Date().getFullYear());
    const candidates = matches
      .filter((m) => m !== yearStr && m.length >= 2 && m.length <= 5)
      .map(Number)
      .filter((n) => !Number.isNaN(n) && n < 100000);
    if (candidates.length > 0) {
      const candidate = candidates[candidates.length - 1];
      if (candidate > maxSeq) maxSeq = candidate;
    }
  }
  return maxSeq + 1;
}

export function generateNomorKasus(
  prefix: string,
  existingCount: number,
  existingNumbers: string[] = []
): string {
  const year = new Date().getFullYear();
  const nextSeq =
    existingNumbers.length > 0
      ? nextSequenceFromStrings(existingNumbers, existingCount)
      : existingCount + 1;
  const seq = String(nextSeq).padStart(4, '0');
  return `${prefix || 'KS'}-${year}-${seq}`;
}

export function generateNomorSurat(
  prefix: string,
  existingCount: number,
  existingNumbers: string[] = []
): string {
  const now = new Date();
  const nextSeq =
    existingNumbers.length > 0
      ? nextSequenceFromStrings(existingNumbers, existingCount)
      : existingCount + 1;
  const seq = String(nextSeq).padStart(3, '0');
  const roman = ROMAN_MONTHS[now.getMonth()] || 'I';
  return `${prefix || '421.3/BK-SMPN53'}/${seq}/${roman}/${now.getFullYear()}`;
}

export function daysUntil(dateStr?: string): number {
  if (!dateStr) return 999;
  const target = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = target.getTime() - today.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function exportToExcel(
  rows: Record<string, string | number | boolean | null | undefined>[],
  sheetName: string,
  fileName: string
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  const finalName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(workbook, finalName);
}

export function downloadStudentTemplate(): void {
  const sampleRows = [
    {
      NIS: '2627001',
      NISN: '0123456789',
      'Nama Lengkap': 'Contoh Peserta Didik 1',
      'Jenis Kelamin (L/P)': 'L',
      'Tempat Lahir': 'Bekasi',
      'Tanggal Lahir (YYYY-MM-DD)': '2013-05-12',
      Alamat: 'Jl. Contoh No. 10 Bekasi Selatan',
      'Nama Orang Tua': 'Nama Orang Tua 1',
      'No HP Orang Tua': '081200000001',
      Kelas: 'VII-A',
      'Tahun Pelajaran': '2026/2027',
      Status: 'Aktif',
    },
  ];
  exportToExcel(sampleRows, 'Template Siswa', 'Template_Impor_Siswa_SMPN53.xlsx');
}

function normalizeExcelDate(val: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'number' && val > 20000 && val < 80000) {
    // Convert Excel serial date (days since 1899-12-30) to YYYY-MM-DD
    const utcMs = Math.round((val - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return str;
}

export async function parseStudentsExcel(
  file: File,
  defaultTahunPelajaran: string
): Promise<Partial<Student>[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return [];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheet]);

  return rawRows
    .map((row) => {
      const getRaw = (keys: string[]) => {
        for (const k of keys) {
          const found = Object.keys(row).find((rk) => rk.toLowerCase().trim() === k.toLowerCase());
          if (found && row[found] !== undefined && row[found] !== null) {
            return row[found];
          }
        }
        return '';
      };
      const get = (keys: string[]) => String(getRaw(keys) ?? '').trim();
      const nama = get(['Nama Lengkap', 'nama', 'Nama Siswa', 'namaLengkap']);
      if (!nama) return null;
      const jkRaw = get(['Jenis Kelamin (L/P)', 'Jenis Kelamin', 'JK', 'jenisKelamin']).toUpperCase();
      const jk: 'L' | 'P' = jkRaw.startsWith('P') || jkRaw.startsWith('W') ? 'P' : 'L';
      const kelas = get(['Kelas', 'kelas', 'Rombel']) || 'VII-A';
      const statusRaw = get(['Status', 'status']);
      const status: Student['status'] =
        statusRaw === 'Pindah' || statusRaw === 'Lulus' || statusRaw === 'Nonaktif'
          ? statusRaw
          : 'Aktif';
      return {
        nis: get(['NIS', 'nis']),
        nisn: get(['NISN', 'nisn']),
        namaLengkap: nama,
        jenisKelamin: jk,
        tempatLahir: get(['Tempat Lahir', 'tempatLahir']),
        tanggalLahir: normalizeExcelDate(
          getRaw(['Tanggal Lahir (YYYY-MM-DD)', 'Tanggal Lahir', 'tanggalLahir'])
        ),
        alamat: get(['Alamat', 'alamat']),
        namaOrangTua: get(['Nama Orang Tua', 'Nama Orang Tua/Wali', 'namaOrangTua']),
        hpOrangTua: get(['No HP Orang Tua', 'Nomor HP Orang Tua', 'hpOrangTua', 'No HP']),
        kelas,
        tingkat: inferTingkatFromKelas(kelas),
        tahunPelajaran: get(['Tahun Pelajaran', 'tahunPelajaran']) || defaultTahunPelajaran,
        status,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

export function exportTableToPDF(options: {
  school: SchoolProfile;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: (string | number)[][];
  fileName: string;
  orientation?: 'portrait' | 'landscape';
  showPrincipalSignature?: boolean;
}): void {
  const {
    school,
    title,
    subtitle,
    headers,
    rows,
    fileName,
    orientation = 'portrait',
    showPrincipalSignature = true,
  } = options;

  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const kota = school.kota || 'Kota Bekasi';
  const namaSekolah = school.namaSekolah || 'SMP NEGERI 53 KOTA BEKASI';

  // Official Letterhead
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`PEMERINTAH ${kota.toUpperCase()}`, pageWidth / 2, 13, { align: 'center' });
  doc.setFontSize(10);
  doc.text('DINAS PENDIDIKAN', pageWidth / 2, 18, { align: 'center' });
  doc.setFontSize(14);
  doc.text(namaSekolah.toUpperCase(), pageWidth / 2, 24, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const addrLine = `${school.alamat || '-'}, Kel. ${school.kelurahan || '-'}, Kec. ${school.kecamatan || '-'}, ${kota}, ${school.provinsi || 'Jawa Barat'}`;
  doc.text(addrLine, pageWidth / 2, 29, { align: 'center' });
  doc.text(
    `NPSN: ${school.npsn || '-'}  |  Telp: ${school.telepon || '-'}  |  Email: ${school.email || '-'}`,
    pageWidth / 2,
    33,
    { align: 'center' }
  );

  doc.setLineWidth(0.8);
  doc.line(14, 36, pageWidth - 14, 36);
  doc.setLineWidth(0.25);
  doc.line(14, 37.2, pageWidth - 14, 37.2);

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title.toUpperCase(), pageWidth / 2, 44, { align: 'center' });
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(subtitle, pageWidth / 2, 49, { align: 'center' });
  }

  autoTable(doc, {
    startY: subtitle ? 53 : 49,
    head: [headers],
    body: rows.map((r) => r.map((c) => String(c ?? '-'))),
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2.2,
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 35, 64],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14, bottom: 20 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 70;
  let sigY = finalY + 12;
  if (sigY + 35 > pageHeight - 12) {
    doc.addPage();
    sigY = 22;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const printDate = `${school.kota}, ${formatTanggalIndo(todayISO())}`;

  if (showPrincipalSignature) {
    doc.text('Mengetahui,', 24, sigY);
    doc.text('Kepala Sekolah,', 24, sigY + 5);
    doc.setFont('helvetica', 'bold');
    doc.text(school.kepalaSekolah || '______________________', 24, sigY + 26);
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP. ${school.nipKepalaSekolah || '-'}`, 24, sigY + 30.5);
  }

  const rightX = pageWidth - 78;
  doc.text(printDate, rightX, sigY);
  doc.text('Guru Bimbingan dan Konseling,', rightX, sigY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(school.namaGuruBk || 'Hari Maktoharibi, S.Pd.', rightX, sigY + 26);
  doc.setFont('helvetica', 'normal');
  doc.text(`NIP. ${school.nipGuruBk || '-'}`, rightX, sigY + 30.5);

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `SIM-BK ${school.namaSekolah} — Dicetak ${formatTanggalIndo(todayISO())}`,
      14,
      pageHeight - 8
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 8, { align: 'right' });
    doc.setTextColor(15, 23, 42);
  }

  const safeName = sanitizeFileName(fileName.replace(/\.pdf$/i, ''));
  doc.save(`${safeName}.pdf`);
}

export function exportDocumentBlocksToPDF(options: {
  school: SchoolProfile;
  title: string;
  subtitle?: string;
  sections: { heading: string; content: string }[];
  fileName: string;
  showPrincipalSignature?: boolean;
  metaRows?: { label: string; value: string }[];
}): void {
  const {
    school,
    title,
    subtitle,
    sections,
    fileName,
    showPrincipalSignature = true,
    metaRows = [],
  } = options;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;

  const kota = school.kota || 'Kota Bekasi';
  const namaSekolah = school.namaSekolah || 'SMP NEGERI 53 KOTA BEKASI';

  // Kop Surat
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`PEMERINTAH ${kota.toUpperCase()}`, pageWidth / 2, 13, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', pageWidth / 2, 18, { align: 'center' });
  doc.setFontSize(14);
  doc.text(namaSekolah.toUpperCase(), pageWidth / 2, 24, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `${school.alamat || '-'}, Kel. ${school.kelurahan || '-'}, Kec. ${school.kecamatan || '-'}, ${kota}, ${school.provinsi || 'Jawa Barat'}`,
    pageWidth / 2,
    29,
    { align: 'center' }
  );
  doc.text(`NPSN: ${school.npsn || '-'}  |  Email: ${school.email || '-'}`, pageWidth / 2, 33, {
    align: 'center',
  });
  doc.setLineWidth(0.8);
  doc.line(margin, 36, pageWidth - margin, 36);
  doc.setLineWidth(0.25);
  doc.line(margin, 37.2, pageWidth - margin, 37.2);

  let y = 45;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 5;
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(subtitle, pageWidth / 2, y, { align: 'center' });
    y += 7;
  } else {
    y += 3;
  }

  if (metaRows.length > 0) {
    doc.setFontSize(9.5);
    metaRows.forEach((m) => {
      if (y > pageHeight - 25) {
        doc.addPage();
        y = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.text(m.label, margin, y);
      doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(`: ${m.value || '-'}`, maxWidth - 48);
      doc.text(wrapped, margin + 48, y);
      y += Math.max(5.5, wrapped.length * 4.6);
    });
    y += 4;
  }

  sections.forEach((sec) => {
    if (y > pageHeight - 28) {
      doc.addPage();
      y = 18;
    }
    if (sec.heading) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setFillColor(240, 244, 249);
      doc.rect(margin, y - 4, maxWidth, 6.5, 'F');
      doc.text(sec.heading, margin + 2, y + 0.5);
      y += 6.5;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(sec.content || '-', maxWidth - 2);
    lines.forEach((line: string) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 18;
      }
      doc.text(line, margin + 1, y);
      y += 4.7;
    });
    y += 4;
  });

  if (y + 38 > pageHeight - 14) {
    doc.addPage();
    y = 22;
  } else {
    y += 8;
  }

  doc.setFontSize(9.5);
  if (showPrincipalSignature) {
    doc.setFont('helvetica', 'normal');
    doc.text('Mengetahui,', margin + 4, y);
    doc.text('Kepala Sekolah,', margin + 4, y + 5);
    doc.setFont('helvetica', 'bold');
    doc.text(school.kepalaSekolah || '______________________', margin + 4, y + 26);
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP. ${school.nipKepalaSekolah || '-'}`, margin + 4, y + 31);
  }

  const rightX = pageWidth - margin - 65;
  doc.setFont('helvetica', 'normal');
  doc.text(`${school.kota}, ${formatTanggalIndo(todayISO())}`, rightX, y);
  doc.text('Guru Bimbingan dan Konseling,', rightX, y + 5);
  doc.setFont('helvetica', 'bold');
  doc.text(school.namaGuruBk || 'Hari Maktoharibi, S.Pd.', rightX, y + 26);
  doc.setFont('helvetica', 'normal');
  doc.text(`NIP. ${school.nipGuruBk || '-'}`, rightX, y + 31);

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`SIM-BK ${school.namaSekolah}`, margin, pageHeight - 8);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    doc.setTextColor(15, 23, 42);
  }

  const safeName = sanitizeFileName(fileName.replace(/\.pdf$/i, ''));
  doc.save(`${safeName}.pdf`);
}
