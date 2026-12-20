import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDocFromServer,
  collection,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  QueryConstraint,
  DocumentData,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createPersistentDb(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createPersistentDb();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function markLastSavedAt(): void {
  try {
    localStorage.setItem('simbk_last_saved_at', new Date().toISOString());
  } catch {
    // Ignore storage errors in restricted/private mode
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFriendlyFirestoreError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('Quota exceeded')) {
    return 'Kuota harian database Firestore tercapai. Kuota akan direset otomatis besok (tengah malam Pacific).';
  }
  if (raw.includes('Missing or insufficient permissions') || raw.includes('PERMISSION_DENIED')) {
    return 'Akses ditolak. Akun Anda tidak memiliki kewenangan untuk melakukan tindakan ini.';
  }
  if (raw.includes('client is offline')) {
    return 'Koneksi ke database sedang terputus. Periksa jaringan internet Anda.';
  }
  try {
    const parsed = JSON.parse(raw) as FirestoreErrorInfo;
    if (parsed.error) {
      if (parsed.error.includes('permissions')) {
        return 'Akses ditolak oleh aturan keamanan database.';
      }
      return parsed.error;
    }
  } catch {
    // plain message
  }
  return raw;
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // Permission denied on nonexistent test doc still proves Firestore is reachable
    return true;
  }
}

export function truncateString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

export function cleanPayload(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      result[k] = v;
    }
  }
  return result;
}

export async function listCollection<T extends { id: string }>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function createRecord(
  collectionName: string,
  data: Record<string, unknown>,
  options: { withTimestamps?: 'both' | 'createdOnly'; withCreatedBy?: boolean } = {}
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Pengguna belum login.');
  const { withTimestamps = 'both', withCreatedBy = true } = options;
  const payload: Record<string, unknown> = { ...cleanPayload(data) };
  if (withCreatedBy) payload.createdBy = uid;
  if (withTimestamps === 'both') {
    payload.createdAt = serverTimestamp();
    payload.updatedAt = serverTimestamp();
  } else {
    payload.createdAt = serverTimestamp();
  }
  try {
    const ref = await addDoc(collection(db, collectionName), payload);
    markLastSavedAt();
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, collectionName);
  }
}

export async function updateRecord(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>,
  withUpdatedAt = true
): Promise<void> {
  const payload: Record<string, unknown> = { ...cleanPayload(data) };
  if (withUpdatedAt) payload.updatedAt = serverTimestamp();
  try {
    await updateDoc(doc(db, collectionName, docId), payload);
    markLastSavedAt();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${docId}`);
  }
}

export async function setSingletonRecord(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>,
  merge = false
): Promise<void> {
  const uid = auth.currentUser?.uid;
  const payload: Record<string, unknown> = {
    ...cleanPayload(data),
    updatedBy: uid ?? '',
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, collectionName, docId), payload, { merge });
    markLastSavedAt();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId}`);
  }
}

export async function deleteRecord(collectionName: string, docId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    markLastSavedAt();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}

export async function logActivity(
  action: string,
  module: string,
  detail: string,
  userName?: string,
  userRole?: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await addDoc(collection(db, 'activity_logs'), {
      userId: uid,
      userName: truncateString(userName || auth.currentUser?.displayName || 'Pengguna', 120),
      userRole: truncateString(userRole || 'staff', 40),
      action: truncateString(action, 80),
      module: truncateString(module, 80),
      detail: truncateString(detail, 400),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log write
  }
}
