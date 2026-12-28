import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CommunityReport, ScamCategory } from '../scanner/types.ts';
import { sanitizeUrlForSharing } from '../scanner/urlValidator.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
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
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return false;
    }
    return true;
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function mapDocToReport(id: string, data: Record<string, unknown>): CommunityReport {
  const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
  return {
    id,
    url: String(data.url || ''),
    hostname: String(data.hostname || ''),
    category: (data.category as ScamCategory) || 'other',
    note: String(data.note || ''),
    riskScore: Number(data.riskScore || 0),
    confirmationsCount: Number(data.confirmationsCount || 0),
    reporterUid: String(data.reporterUid || ''),
    reporterName: String(data.reporterName || 'Community Member'),
    status: (data.status as 'active' | 'resolved') || 'active',
    createdAtMs: ts,
  };
}

export function subscribeScamReports(
  category: 'all' | ScamCategory,
  onData: (reports: CommunityReport[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'scam_reports';
  const constraints = [where('status', '==', 'active')];
  if (category !== 'all') {
    constraints.push(where('category', '==', category));
  }
  const q = query(collection(db, path), ...constraints, orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDocToReport(d.id, d.data() as Record<string, unknown>));
      onData(list);
    },
    (err) => {
      onError(err.message || 'Community feed is unavailable right now.');
    }
  );
}

export async function lookupHostCommunityReports(hostname: string): Promise<CommunityReport[]> {
  if (!hostname) return [];
  const path = 'scam_reports';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'active'),
      where('hostname', '==', hostname.toLowerCase()),
      limit(10)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToReport(d.id, d.data() as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function submitScamReport(params: {
  url: string;
  hostname: string;
  category: ScamCategory;
  note: string;
  riskScore: number;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in with a verified Google account to submit a report.');
  }

  const safeUrl = sanitizeUrlForSharing(params.url);
  if (!/^(https?|tg):\/\//i.test(safeUrl) || safeUrl.length < 8 || safeUrl.length > 2048) {
    throw new Error('Only valid HTTP, HTTPS, or tg:// links can be reported.');
  }

  const reportRef = doc(collection(db, 'scam_reports'));
  const payload = {
    url: safeUrl,
    hostname: params.hostname.toLowerCase().slice(0, 253),
    category: params.category,
    note: params.note.trim().slice(0, 280),
    riskScore: Math.max(0, Math.min(100, Math.round(params.riskScore))),
    confirmationsCount: 0,
    reporterUid: user.uid,
    reporterName: (user.displayName || 'Community Member').slice(0, 80),
    status: 'active' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(reportRef, payload);
    await batch.commit();
    return reportRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `scam_reports/${reportRef.id}`);
  }
}

export async function hasUserConfirmedReport(reportId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  try {
    const snap = await getDoc(doc(db, 'scam_reports', reportId, 'confirmations', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function toggleReportConfirmation(
  reportId: string,
  currentlyConfirmed: boolean,
  currentCount: number
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Sign in with Google to confirm community sightings.');
  }

  const reportRef = doc(db, 'scam_reports', reportId);
  const confirmRef = doc(db, 'scam_reports', reportId, 'confirmations', user.uid);
  const batch = writeBatch(db);

  try {
    if (currentlyConfirmed) {
      batch.delete(confirmRef);
      batch.update(reportRef, {
        confirmationsCount: Math.max(0, currentCount - 1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return false;
    } else {
      batch.set(confirmRef, {
        reportId,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      batch.update(reportRef, {
        confirmationsCount: currentCount + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `scam_reports/${reportId}`);
  }
}

export async function deleteOwnReport(reportId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in to manage your reports.');
  }
  try {
    await deleteDoc(doc(db, 'scam_reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `scam_reports/${reportId}`);
  }
}
