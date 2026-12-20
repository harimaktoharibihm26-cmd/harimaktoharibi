import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db, logActivity, truncateString } from '../lib/firebase';
import type { ClassRoom, Student } from '../types/models';
import { SEED_CLASSES_250, SEED_STUDENTS_250 } from './studentsSeed250';

export const SEED_REPLACE_VERSION = 'simbk_replace_with_250_v2';

const VALID_STUDENT_IDS = new Set(SEED_STUDENTS_250.map((s) => `st_${s.nis}`));
const VALID_CLASS_IDS = new Set(SEED_CLASSES_250.map((c) => `cls_${c.namaKelas}`));

export interface SeedImportResult {
  deletedStudents: number;
  deletedClasses: number;
  addedClasses: number;
  addedStudents: number;
  skippedStudents: number;
}

export function countMissingSeedStudents(existingStudents: Student[]): number {
  const existingIds = new Set(existingStudents.map((s) => s.id));
  let missing = 0;
  for (const s of SEED_STUDENTS_250) {
    if (!existingIds.has(`st_${s.nis}`)) {
      missing += 1;
    }
  }
  return missing;
}

export function countOldStudents(existingStudents: Student[]): number {
  return existingStudents.filter((s) => !VALID_STUDENT_IDS.has(s.id)).length;
}

export function countOldClasses(existingClasses: ClassRoom[]): number {
  return existingClasses.filter((c) => !VALID_CLASS_IDS.has(c.id)).length;
}

export function markSeedReplaceCompleted(): void {
  try {
    localStorage.setItem(SEED_REPLACE_VERSION, 'done');
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function isSeedReplaceMarkedCompleted(): boolean {
  try {
    return localStorage.getItem(SEED_REPLACE_VERSION) === 'done';
  } catch {
    return false;
  }
}

/**
 * Deletes all previous student & class documents outside the 250-student seed set,
 * and ensures all 6 normalized classes (VIII-1..3, IX-1..3) and all 250 students exist.
 */
export async function replaceWithSeedStudents250(params: {
  existingStudents: Student[];
  existingClasses: ClassRoom[];
  tahunPelajaran: string;
  userName?: string;
  userRole?: string;
}): Promise<SeedImportResult> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Pengguna belum login.');

  const CHUNK_SIZE = 50;
  const tahun = truncateString(params.tahunPelajaran || '2026/2027', 20);

  // 1. Delete old student documents
  const oldStudents = params.existingStudents.filter((s) => !VALID_STUDENT_IDS.has(s.id));
  let deletedStudents = 0;
  for (let i = 0; i < oldStudents.length; i += CHUNK_SIZE) {
    const chunk = oldStudents.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const s of chunk) {
      batch.delete(doc(db, 'students', s.id));
    }
    await batch.commit();
    deletedStudents += chunk.length;
  }

  // 2. Delete old class documents
  const oldClasses = params.existingClasses.filter((c) => !VALID_CLASS_IDS.has(c.id));
  let deletedClasses = 0;
  if (oldClasses.length > 0) {
    const delClassBatch = writeBatch(db);
    for (const c of oldClasses) {
      delClassBatch.delete(doc(db, 'classes', c.id));
    }
    await delClassBatch.commit();
    deletedClasses = oldClasses.length;
  }

  // 3. Add missing normalized classes (VIII-1..3, IX-1..3)
  const existingClassIds = new Set(params.existingClasses.map((c) => c.id));
  const classesToAdd = SEED_CLASSES_250.filter((c) => !existingClassIds.has(`cls_${c.namaKelas}`));
  if (classesToAdd.length > 0) {
    const classBatch = writeBatch(db);
    for (const c of classesToAdd) {
      const ref = doc(db, 'classes', `cls_${c.namaKelas}`);
      classBatch.set(ref, {
        namaKelas: truncateString(c.namaKelas, 30),
        tingkat: c.tingkat,
        waliKelas: '',
        ruangan: '',
        tahunPelajaran: tahun,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await classBatch.commit();
  }

  // 4. Add missing seed students (by deterministic ID st_${nis})
  const existingStudentIds = new Set(params.existingStudents.map((s) => s.id));
  const studentsToAdd = SEED_STUDENTS_250.filter((s) => !existingStudentIds.has(`st_${s.nis}`));
  let addedStudents = 0;
  for (let i = 0; i < studentsToAdd.length; i += CHUNK_SIZE) {
    const chunk = studentsToAdd.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const s of chunk) {
      const ref = doc(db, 'students', `st_${s.nis}`);
      batch.set(ref, {
        nis: truncateString(s.nis, 30),
        nisn: truncateString(s.nisn, 30),
        namaLengkap: truncateString(s.namaLengkap, 140),
        jenisKelamin: s.jenisKelamin,
        tempatLahir: truncateString(s.tempatLahir, 80),
        tanggalLahir: truncateString(s.tanggalLahir, 20),
        alamat: truncateString(s.alamat, 300),
        namaOrangTua: truncateString(s.namaOrangTua, 120),
        hpOrangTua: truncateString(s.hpOrangTua, 30),
        kelas: truncateString(s.kelas, 30),
        tingkat: s.tingkat,
        tahunPelajaran: tahun,
        status: s.status,
        catatanUmum: truncateString(s.catatanUmum, 500),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    addedStudents += chunk.length;
  }

  if (deletedStudents > 0 || deletedClasses > 0 || addedStudents > 0 || classesToAdd.length > 0) {
    await logActivity(
      'Ganti Data Siswa',
      'Data Siswa',
      `Menghapus ${deletedStudents} siswa lama & ${deletedClasses} kelas lama; menambahkan ${addedStudents} siswa & ${classesToAdd.length} kelas (VIII-1 s.d. IX-3)`,
      params.userName,
      params.userRole
    );
  }

  markSeedReplaceCompleted();

  return {
    deletedStudents,
    deletedClasses,
    addedClasses: classesToAdd.length,
    addedStudents,
    skippedStudents: SEED_STUDENTS_250.length - studentsToAdd.length,
  };
}
