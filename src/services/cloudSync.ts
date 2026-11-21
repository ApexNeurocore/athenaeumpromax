import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { ErrorBookEntry } from '../types/errorBook';
import { AcademicClass } from '../types/theme';

export interface CloudUserData {
  userName?: string;
  displayName?: string;
  userAvatarId?: string;
  selectedClass?: AcademicClass;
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

export async function fetchCloudUserData(userId: string): Promise<CloudUserData | null> {
  try {
    const ref = doc(db, 'users', userId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as CloudUserData;
    }
  } catch (err) {
    console.error('Failed to load user profile from cloud:', err);
  }
  return null;
}

export async function saveCloudUserData(userId: string, data: Partial<CloudUserData>): Promise<void> {
  try {
    const ref = doc(db, 'users', userId);
    await setDoc(ref, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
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
        return data.stagesMap as SyllabusCompletionMap;
      }
      if (Array.isArray(data.completedStageKeys)) {
        const map: SyllabusCompletionMap = {};
        data.completedStageKeys.forEach((key: string) => {
          map[key] = { completed: true };
        });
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
    const ref = doc(db, 'users', userId, 'data', `syllabus_${academicClass}`);
    const completedCount = Object.values(stagesMap).filter((s) => s.completed).length;
    await setDoc(ref, {
      stagesMap,
      completedCount,
      updatedAt: new Date().toISOString(),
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
      return Array.isArray(data.entries) ? (data.entries as ErrorBookEntry[]) : [];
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
    const ref = doc(db, 'users', userId, 'data', `error_book_${academicClass}`);
    const cleanEntries = cleanFirestoreData(entries);
    await setDoc(ref, {
      entries: cleanEntries,
      count: cleanEntries.length,
      updatedAt: new Date().toISOString(),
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
      return Array.isArray(data.goals) ? data.goals : [];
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
    const ref = doc(db, 'users', userId, 'data', `daily_goals_${academicClass}`);
    const cleanGoals = cleanFirestoreData(goals);
    await setDoc(ref, {
      goals: cleanGoals,
      count: cleanGoals.length,
      updatedAt: new Date().toISOString(),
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
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        if (data.stagesMap && typeof data.stagesMap === 'object') {
          onUpdate(data.stagesMap as SyllabusCompletionMap);
        } else if (Array.isArray(data.completedStageKeys)) {
          const map: SyllabusCompletionMap = {};
          data.completedStageKeys.forEach((key: string) => {
            map[key] = { completed: true };
          });
          onUpdate(map);
        } else {
          onUpdate({});
        }
      } else {
        onUpdate({});
      }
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
        onUpdate(snap.data() as CloudUserData);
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
  onUpdate: (entries: ErrorBookEntry[]) => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `error_book_${academicClass}`);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.entries)) {
          onUpdate(data.entries as ErrorBookEntry[]);
        }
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
  onUpdate: (goals: any[]) => void
): () => void {
  const ref = doc(db, 'users', userId, 'data', `daily_goals_${academicClass}`);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.goals)) {
          onUpdate(data.goals);
        }
      }
    },
    (err) => {
      console.warn(`Realtime daily goals sync warning for class ${academicClass}:`, err);
    }
  );
}
