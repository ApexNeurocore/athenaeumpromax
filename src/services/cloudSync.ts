import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { ErrorBookEntry } from '../types/errorBook';
import { AcademicClass, Class11Stream } from '../types/theme';
import type { CloudTestProgressMap } from '../types/testSeries';
import { CloudWriteQueue } from '../utils/cloudWriteQueue';
import { diffProgressMaps, normalizeProgressMap } from '../utils/testSeriesLogic';

export interface CloudUserData {
  userName?: string;
  displayName?: string;
  userAvatarId?: string;
  selectedClass?: AcademicClass;
  class11Stream?: Class11Stream;
  class11Subjects?: string[];
  class11HindiBooks?: Record<string, string[]>;
  themePalette?: string;
  themeMode?: string;
  progressStyle?: string;
  updatedAt?: string;
}

export interface StageStatusRecord {
  completed: boolean;
  completedAt?: string;
}

export type SyllabusCompletionMap = Record<string, StageStatusRecord>;

const cloudWriteQueue = new CloudWriteQueue();
const syncedUserProfileCache = new Map<string, Partial<CloudUserData>>();
const pendingUserProfilePatch = new Map<string, Partial<CloudUserData>>();

function userProfileChanged(userId: string, patch: Partial<CloudUserData>): boolean {
  const cached = syncedUserProfileCache.get(userId);
  if (!cached) return true;
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || k === 'updatedAt') continue;
    const prevVal = (cached as Record<string, unknown>)[k];
    if ((typeof v === 'object' && v !== null) || (typeof prevVal === 'object' && prevVal !== null)) {
      if (JSON.stringify(prevVal) !== JSON.stringify(v)) {
        return true;
      }
    } else if (prevVal !== v) {
      return true;
    }
  }
  return false;
}

function mergeUserProfileCache(userId: string, data: Partial<CloudUserData>): void {
  const prev = syncedUserProfileCache.get(userId) || {};
  syncedUserProfileCache.set(userId, { ...prev, ...data });
}

export async function fetchCloudUserData(userId: string): Promise<CloudUserData | null> {
  try {
    const ref = doc(db, 'users', userId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as CloudUserData;
      mergeUserProfileCache(userId, data);
      return data;
    }
  } catch (err) {
    console.error('Failed to load user profile from cloud:', err);
  }
  return null;
}

export async function saveCloudUserData(userId: string, data: Partial<CloudUserData>): Promise<void> {
  try {
    const cleanPatch = cleanFirestoreData(data);
    if (!userProfileChanged(userId, cleanPatch) && !pendingUserProfilePatch.has(userId)) {
      return;
    }
    // Accumulate rapid patches (e.g. name + avatar + class edited together) so none are ever dropped
    const combinedPatch: Partial<CloudUserData> = {
      ...(pendingUserProfilePatch.get(userId) || {}),
      ...cleanPatch,
    };
    pendingUserProfilePatch.set(userId, combinedPatch);

    const mergedState = { ...(syncedUserProfileCache.get(userId) || {}), ...combinedPatch };
    await cloudWriteQueue.enqueue(`users/${userId}`, mergedState, async () => {
      const patchToFlush = pendingUserProfilePatch.get(userId);
      if (!patchToFlush || Object.keys(patchToFlush).length === 0) return;
      pendingUserProfilePatch.delete(userId);

      const ref = doc(db, 'users', userId);
      try {
        await setDoc(ref, { ...patchToFlush, updatedAt: new Date().toISOString() }, { merge: true });
        mergeUserProfileCache(userId, patchToFlush);
      } catch (writeErr) {
        // Restore unsent patch if write failed so subsequent saves can retry it
        pendingUserProfilePatch.set(userId, {
          ...patchToFlush,
          ...(pendingUserProfilePatch.get(userId) || {}),
        });
        throw writeErr;
      }
    });
  } catch (err) {
    console.error('Failed to save user profile to cloud:', err);
  }
}

export async function fetchCloudSyllabusMap(
  userId: string,
  academicClass: AcademicClass
): Promise<SyllabusCompletionMap | null> {
  try {
    const ref = doc(db, 'users', userId, 'data', `syllabus_${academicClass}`);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      if (data.stagesMap && typeof data.stagesMap === 'object') {
        const stagesMap = data.stagesMap as SyllabusCompletionMap;
        cloudWriteQueue.recordSynced(`users/${userId}/data/syllabus_${academicClass}`, stagesMap);
        return stagesMap;
      }
      if (Array.isArray(data.completedStageKeys)) {
        const map: SyllabusCompletionMap = {};
        data.completedStageKeys.forEach((key: string) => {
          map[key] = { completed: true };
        });
        cloudWriteQueue.recordSynced(`users/${userId}/data/syllabus_${academicClass}`, map);
        return map;
      }
    }
  } catch (err) {
    console.error(`Failed to load Class ${academicClass} syllabus from cloud:`, err);
  }
  return null;
}

export async function saveCloudSyllabusMap(
  userId: string,
  academicClass: AcademicClass,
  stagesMap: SyllabusCompletionMap
): Promise<void> {
  try {
    const cleanMap = cleanFirestoreData(stagesMap);
    const docKey = `users/${userId}/data/syllabus_${academicClass}`;
    await cloudWriteQueue.enqueue(docKey, cleanMap, async () => {
      const ref = doc(db, 'users', userId, 'data', `syllabus_${academicClass}`);
      const completedCount = Object.values(cleanMap).filter((s) => s.completed).length;
      await setDoc(ref, {
        stagesMap: cleanMap,
        completedCount,
        updatedAt: new Date().toISOString(),
      });
    });
  } catch (err) {
    console.error(`Failed to save Class ${academicClass} syllabus to cloud:`, err);
  }
}

/**
 * Deep sanitization function to strip any `undefined` values.
 * Firestore strictly rejects payloads containing `undefined` properties.
 */
export function cleanFirestoreData<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => cleanFirestoreData(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const clean: Record<string, any> = {};
    for (const [key, val] of Object.entries(obj)) {
      if (val !== undefined) {
        clean[key] = cleanFirestoreData(val);
      }
    }
    return clean as T;
  }
  return obj;
}

export async function fetchCloudErrorBook(userId: string, academicClass: AcademicClass): Promise<ErrorBookEntry[] | null> {
  try {
    const ref = doc(db, 'users', userId, 'data', `error_book_${academicClass}`);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const entries = Array.isArray(data.entries) ? (data.entries as ErrorBookEntry[]) : [];
      cloudWriteQueue.recordSynced(`users/${userId}/data/error_book_${academicClass}`, cleanFirestoreData(entries));
      return entries;
    }
  } catch (err) {
    console.error(`Failed to load Class ${academicClass} error book from cloud:`, err);
  }
  return null;
}

export async function saveCloudErrorBook(
  userId: string,
  academicClass: AcademicClass,
  entries: ErrorBookEntry[]
): Promise<void> {
  try {
    const cleanEntries = cleanFirestoreData(entries);
    const docKey = `users/${userId}/data/error_book_${academicClass}`;
    await cloudWriteQueue.enqueue(docKey, cleanEntries, async () => {
      const ref = doc(db, 'users', userId, 'data', `error_book_${academicClass}`);
      await setDoc(ref, {
        entries: cleanEntries,
        count: cleanEntries.length,
        updatedAt: new Date().toISOString(),
      });
    });
  } catch (err) {
    console.error(`Failed to save Class ${academicClass} error book to cloud:`, err);
  }
}

export async function fetchCloudDailyGoals(userId: string, academicClass: AcademicClass): Promise<any[] | null> {
  try {
    const ref = doc(db, 'users', userId, 'data', `daily_goals_${academicClass}`);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const goals = Array.isArray(data.goals) ? data.goals : [];
      cloudWriteQueue.recordSynced(`users/${userId}/data/daily_goals_${academicClass}`, cleanFirestoreData(goals));
      return goals;
    }
  } catch (err) {
    console.error(`Failed to load Class ${academicClass} daily goals from cloud:`, err);
  }
  return null;
}

export async function saveCloudDailyGoals(
  userId: string,
  academicClass: AcademicClass,
  goals: any[]
): Promise<void> {
  try {
    const cleanGoals = cleanFirestoreData(goals);
    const docKey = `users/${userId}/data/daily_goals_${academicClass}`;
    await cloudWriteQueue.enqueue(docKey, cleanGoals, async () => {
      const ref = doc(db, 'users', userId, 'data', `daily_goals_${academicClass}`);
      await setDoc(ref, {
        goals: cleanGoals,
        count: cleanGoals.length,
        updatedAt: new Date().toISOString(),
      });
    });
  } catch (err) {
    console.error(`Failed to save Class ${academicClass} daily goals to cloud:`, err);
  }
}

/**
 * Lightweight real-time listener for syllabus completion changes.
 * Pushes updates from Firestore across devices with ZERO polling.
 * Ignores local write echoes.
 */
export function subscribeToCloudSyllabus(
  userId: string,
  academicClass: AcademicClass,
  onUpdate: (map: SyllabusCompletionMap) => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `syllabus_${academicClass}`);
  const docKey = `users/${userId}/data/syllabus_${academicClass}`;
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        if (data.stagesMap && typeof data.stagesMap === 'object') {
          const map = data.stagesMap as SyllabusCompletionMap;
          cloudWriteQueue.recordSynced(docKey, map);
          onUpdate(map);
        } else if (Array.isArray(data.completedStageKeys)) {
          const map: SyllabusCompletionMap = {};
          data.completedStageKeys.forEach((key: string) => {
            map[key] = { completed: true };
          });
          cloudWriteQueue.recordSynced(docKey, map);
          onUpdate(map);
        } else {
          cloudWriteQueue.recordSynced(docKey, {});
          onUpdate({});
        }
      }
      // If !snap.exists(), do not wipe local progress — brand-new accounts seed from local state first.
    },
    (err) => {
      console.warn(`Realtime syllabus sync warning for class ${academicClass}:`, err);
    }
  );
}

/**
 * Lightweight real-time listener for user profile (username, avatar, class).
 * Automatically syncs name changes across devices immediately.
 */
export function subscribeToCloudUserData(
  userId: string,
  onUpdate: (data: CloudUserData) => void
): () => void {
  const ref = doc(db, 'users', userId);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data() as CloudUserData;
        mergeUserProfileCache(userId, data);
        onUpdate(data);
      }
    },
    (err) => {
      console.warn('Realtime profile sync warning:', err);
    }
  );
}

/**
 * Lightweight real-time listener for Error Book entries across devices.
 */
export function subscribeToCloudErrorBook(
  userId: string,
  academicClass: AcademicClass,
  onUpdate: (entries: ErrorBookEntry[]) => void,
  onMissing?: () => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `error_book_${academicClass}`);
  const docKey = `users/${userId}/data/error_book_${academicClass}`;
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        const entries = Array.isArray(data.entries) ? (data.entries as ErrorBookEntry[]) : [];
        cloudWriteQueue.recordSynced(docKey, cleanFirestoreData(entries));
        onUpdate(entries);
      } else if (onMissing) {
        onMissing();
      }
    },
    (err) => {
      console.warn(`Realtime error book sync warning for class ${academicClass}:`, err);
    }
  );
}

/**
 * Lightweight real-time listener for Daily Goals / Rhythm across devices.
 */
export function subscribeToCloudDailyGoals(
  userId: string,
  academicClass: AcademicClass,
  onUpdate: (goals: any[]) => void,
  onMissing?: () => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `daily_goals_${academicClass}`);
  const docKey = `users/${userId}/data/daily_goals_${academicClass}`;
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        const goals = Array.isArray(data.goals) ? data.goals : [];
        cloudWriteQueue.recordSynced(docKey, cleanFirestoreData(goals));
        onUpdate(goals);
      } else if (onMissing) {
        onMissing();
      }
    },
    (err) => {
      console.warn(`Realtime daily goals sync warning for class ${academicClass}:`, err);
    }
  );
}

const syncedTestSeriesCache = new Map<string, CloudTestProgressMap>();

export interface TestSeriesSaveResult {
  ok: boolean;
  wrote: boolean;
  error?: string;
}

function getTestSeriesDocKey(userId: string, academicClass: AcademicClass): string {
  return `users/${userId}/data/test_series_${academicClass}`;
}

function formatSyncError(err: unknown): string {
  if (err && typeof err === 'object') {
    const code = (err as { code?: unknown }).code;
    if (code === 'permission-denied') {
      return 'Cloud permission denied for test results. Please check Firestore rules.';
    }
    if (code === 'unavailable') {
      return 'Offline right now. Results are saved on this device and will sync when back online.';
    }
    const message = (err as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }
  return 'Could not save test results to the cloud right now.';
}

/**
 * Fetch compact Test Series progress map (best score/accuracy/time + latest attempt log)
 * for a single academic class. One single Firestore document read.
 */
export async function fetchCloudTestSeries(
  userId: string,
  academicClass: AcademicClass
): Promise<CloudTestProgressMap | null> {
  try {
    const ref = doc(db, 'users', userId, 'data', `test_series_${academicClass}`);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const progressMap = normalizeProgressMap(data.progress);
      const docKey = getTestSeriesDocKey(userId, academicClass);
      syncedTestSeriesCache.set(docKey, progressMap);
      cloudWriteQueue.recordSynced(docKey, cleanFirestoreData(progressMap));
      return progressMap;
    }
  } catch (err) {
    console.error(`Failed to load Class ${academicClass} test series progress from cloud:`, err);
  }
  return null;
}

/**
 * Persist Test Series progress map with strict deduplication/coalescing via CloudWriteQueue.
 * Uses Firestore-safe packed qLog strings (no nested arrays) and atomic map-key merge
 * so only changed test sets are uploaded and concurrent devices never overwrite each other.
 * Called ONLY when a test finishes or when reconciling unsynced local attempts (0 writes during active test).
 */
export async function saveCloudTestSeries(
  userId: string,
  academicClass: AcademicClass,
  progressMap: CloudTestProgressMap
): Promise<TestSeriesSaveResult> {
  try {
    const normalized = normalizeProgressMap(progressMap);
    const cleanProgress = cleanFirestoreData(normalized);
    const docKey = getTestSeriesDocKey(userId, academicClass);

    const wrote = await cloudWriteQueue.enqueue(docKey, cleanProgress, async () => {
      const baseMap = syncedTestSeriesCache.get(docKey) ?? {};
      const patch = diffProgressMaps(baseMap, cleanProgress);
      const patchKeys = Object.keys(patch);
      if (patchKeys.length === 0) return;

      const ref = doc(db, 'users', userId, 'data', `test_series_${academicClass}`);
      const mergedForCache: CloudTestProgressMap = { ...baseMap, ...patch };
      await setDoc(
        ref,
        {
          progress: patch,
          completedTestsCount: Object.keys(mergedForCache).length,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      syncedTestSeriesCache.set(docKey, mergedForCache);
    });

    return { ok: true, wrote };
  } catch (err) {
    console.error(`Failed to save Class ${academicClass} test series progress to cloud:`, err);
    return { ok: false, wrote: false, error: formatSyncError(err) };
  }
}

/**
 * Scoped single real-time listener for Test Series progress.
 * Mounted ONLY while the student is inside TestSeriesPage and unsubscribed on exit.
 * Eliminates duplicate getDoc + onSnapshot reads on mount.
 */
export function subscribeToCloudTestSeries(
  userId: string,
  academicClass: AcademicClass,
  onUpdate: (progressMap: CloudTestProgressMap) => void,
  onMissing?: () => void,
  onError?: (err: unknown, message: string) => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `test_series_${academicClass}`);
  const docKey = getTestSeriesDocKey(userId, academicClass);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        const progressMap = normalizeProgressMap(data.progress);
        syncedTestSeriesCache.set(docKey, progressMap);
        cloudWriteQueue.recordSynced(docKey, cleanFirestoreData(progressMap));
        onUpdate(progressMap);
      } else {
        syncedTestSeriesCache.set(docKey, {});
        cloudWriteQueue.recordSynced(docKey, {});
        onMissing?.();
      }
    },
    (err) => {
      console.warn(`Realtime test series sync warning for class ${academicClass}:`, err);
      onError?.(err, formatSyncError(err));
    }
  );
}
