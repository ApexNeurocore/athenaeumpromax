import { SyllabusSubject } from '../data/class9Syllabus';
import { CLASS_11_SCIENCE_SYLLABUS, CLASS_11_SYLLABUS } from '../data/class11Syllabus';
import { Class11Stream } from '../types/theme';

export type Class11HindiCourseId = 'hindi-core' | 'hindi-elective';

export interface Class11HindiBookOption {
  id: string;
  hindiTitle: string;
  englishTitle: string;
  subtitle: string;
  chapterCount: number;
}

export type Class11HindiBooksMap = Record<Class11HindiCourseId, string[]>;

export interface Class11SubjectOption {
  id: string;
  name: string;
  shortCode: string;
  chapterCount: number;
  tagline: string;
  codeBadge?: string;
}

export interface Class11SubjectPreset {
  id: string;
  label: string;
  subjectIds: string[];
}

export const CLASS_11_HINDI_BOOKS: Record<Class11HindiCourseId, Class11HindiBookOption[]> = {
  'hindi-core': [
    {
      id: 'aroh-1',
      hindiTitle: 'आरोह, भाग–1',
      englishTitle: 'Aroh, Part 1',
      subtitle: 'पाठ्यपुस्तक (काव्य-खंड व गद्य-खंड)',
      chapterCount: 20,
    },
    {
      id: 'vitan-1',
      hindiTitle: 'वितान, भाग–1',
      englishTitle: 'Vitan, Part 1',
      subtitle: 'पूरक पाठ्यपुस्तक',
      chapterCount: 4,
    },
    {
      id: 'abhivyakti-core',
      hindiTitle: 'अभिव्यक्ति और माध्यम',
      englishTitle: 'Abhivyakti aur Madhyam',
      subtitle: 'इकाई 1–3 (सभी 16 अध्याय)',
      chapterCount: 16,
    },
  ],
  'hindi-elective': [
    {
      id: 'antra-1',
      hindiTitle: 'अंतरा, भाग–1',
      englishTitle: 'Antra, Part 1',
      subtitle: 'पाठ्यपुस्तक (गद्य-खंड व काव्य-खंड)',
      chapterCount: 16,
    },
    {
      id: 'antral-1',
      hindiTitle: 'अंतराल, भाग–1',
      englishTitle: 'Antral, Part 1',
      subtitle: 'पूरक पाठ्यपुस्तक',
      chapterCount: 2,
    },
    {
      id: 'abhivyakti-elective',
      hindiTitle: 'अभिव्यक्ति और माध्यम',
      englishTitle: 'Abhivyakti aur Madhyam',
      subtitle: 'कक्षा 11 के लिए निर्धारित 7 अध्याय',
      chapterCount: 7,
    },
  ],
};

export const DEFAULT_CLASS_11_HINDI_BOOKS: Class11HindiBooksMap = {
  'hindi-core': CLASS_11_HINDI_BOOKS['hindi-core'].map((b) => b.id),
  'hindi-elective': CLASS_11_HINDI_BOOKS['hindi-elective'].map((b) => b.id),
};

export function isClass11HindiCourseId(subjectId: string): subjectId is Class11HindiCourseId {
  return subjectId === 'hindi-core' || subjectId === 'hindi-elective';
}

const SUBJECT_TAGLINES: Record<string, string> = {
  physics: 'Mechanics, Thermodynamics & Waves',
  chemistry: 'Atomic Structure, Bonding & Organic',
  maths: 'NCERT Mathematics: Sets, Calculus & Conics',
  biology: 'Plant & Human Physiology, Cell Biology',
  english: 'Hornbill (Prose, Poems, Writing) & Snapshots',
  'hindi-core': 'आरोह भाग–1, वितान भाग–1, अभिव्यक्ति और माध्यम',
  'hindi-elective': 'अंतरा भाग–1, अंतराल भाग–1, अभिव्यक्ति और माध्यम',
  cs: 'NCERT Computer Science · Python & Cyber Safety',
  accountancy: 'NCERT Financial Accounting Part I & Part II',
  'business-studies': 'NCERT Business Studies (Part I & Part II)',
  economics: 'Statistics for Economics & Introductory Microeconomics',
  'applied-maths': 'CBSE Applied Mathematics Support Material (7 Units)',
  ip: 'NCERT Informatics Practices · Python, NumPy & SQL',
  'physical-education': 'CBSE Class XI Physical Education (10 Theory Units)',
  entrepreneurship: 'CBSE Entrepreneurship: Class XI (7 Units)',
  psychology: 'NCERT Psychology: Textbook for Class XI',
  'legal-studies': 'CBSE Legal Studies (3rd Ed. 2026) · 5 Units',
};

const SUBJECT_CODE_BADGES: Record<string, string> = {
  'hindi-core': 'Code 302',
  'hindi-elective': 'Code 002',
  accountancy: 'Code 055',
  'business-studies': 'Code 054',
  economics: 'Code 030',
  'applied-maths': 'Code 241',
  ip: 'Code 065',
  'physical-education': 'Code 048',
  entrepreneurship: 'Code 066',
  psychology: 'Code 037',
  'legal-studies': 'Code 074',
};

const COMMERCE_SHARED_CODE_BADGES: Record<string, string> = {
  english: 'Code 301',
  maths: 'Code 041',
  cs: 'Code 083',
};

const SYLLABUS_BY_ID = new Map<string, SyllabusSubject>(
  CLASS_11_SYLLABUS.map((sub) => [sub.id, sub])
);

function buildSubjectOption(sub: SyllabusSubject, stream?: Class11Stream): Class11SubjectOption {
  return {
    id: sub.id,
    name: sub.name,
    shortCode: sub.shortCode,
    chapterCount: sub.chapters.length,
    tagline: SUBJECT_TAGLINES[sub.id] || `${sub.chapters.length} NCERT Chapters`,
    codeBadge:
      SUBJECT_CODE_BADGES[sub.id] ||
      (stream === 'commerce' ? COMMERCE_SHARED_CODE_BADGES[sub.id] : undefined),
  };
}

export const CLASS_11_SCIENCE_SUBJECT_IDS: string[] = CLASS_11_SCIENCE_SYLLABUS.map((sub) => sub.id);

export const CLASS_11_COMMERCE_SUBJECT_IDS: string[] = [
  'english',
  'accountancy',
  'business-studies',
  'economics',
  'maths',
  'applied-maths',
  'ip',
  'cs',
  'physical-education',
  'entrepreneurship',
  'psychology',
  'legal-studies',
  'hindi-core',
];

export const CLASS_11_SCIENCE_SUBJECT_OPTIONS: Class11SubjectOption[] = CLASS_11_SCIENCE_SYLLABUS.map(
  (sub) => buildSubjectOption(sub, 'science')
);

export const CLASS_11_COMMERCE_SUBJECT_OPTIONS: Class11SubjectOption[] = CLASS_11_COMMERCE_SUBJECT_IDS
  .map((id) => SYLLABUS_BY_ID.get(id))
  .filter((sub): sub is SyllabusSubject => Boolean(sub))
  .map((sub) => buildSubjectOption(sub, 'commerce'));

/** Canonical Science subject IDs (kept as ALL_CLASS_11_SUBJECT_IDS for legacy compatibility). */
export const ALL_CLASS_11_SUBJECT_IDS: string[] = CLASS_11_SCIENCE_SUBJECT_IDS;

/** Every unique Class 11 subject ID across all implemented streams. */
export const ALL_CLASS_11_TRACKABLE_SUBJECT_IDS: string[] = CLASS_11_SYLLABUS.map((sub) => sub.id);

const VALID_ALL_CLASS_11_ID_SET = new Set<string>(ALL_CLASS_11_TRACKABLE_SUBJECT_IDS);
const VALID_SCIENCE_ID_SET = new Set<string>(CLASS_11_SCIENCE_SUBJECT_IDS);
const VALID_COMMERCE_ID_SET = new Set<string>(CLASS_11_COMMERCE_SUBJECT_IDS);

export const CLASS_11_SUBJECT_PRESETS: Class11SubjectPreset[] = [
  { id: 'pcm-eng', label: 'PCM + English', subjectIds: ['physics', 'chemistry', 'maths', 'english'] },
  { id: 'pcb-eng', label: 'PCB + English', subjectIds: ['physics', 'chemistry', 'biology', 'english'] },
  { id: 'pcm-cs', label: 'PCM + Eng + CS', subjectIds: ['physics', 'chemistry', 'maths', 'english', 'cs'] },
  { id: 'all', label: 'All Subjects', subjectIds: CLASS_11_SCIENCE_SUBJECT_IDS },
];

export const CLASS_11_COMMERCE_SUBJECT_PRESETS: Class11SubjectPreset[] = [
  {
    id: 'comm-core',
    label: 'Core Commerce',
    subjectIds: ['english', 'accountancy', 'business-studies', 'economics'],
  },
  {
    id: 'comm-maths',
    label: 'Commerce + Maths',
    subjectIds: ['english', 'accountancy', 'business-studies', 'economics', 'maths'],
  },
  {
    id: 'comm-app-maths',
    label: 'Commerce + Applied Maths',
    subjectIds: ['english', 'accountancy', 'business-studies', 'economics', 'applied-maths'],
  },
  {
    id: 'comm-ip',
    label: 'Commerce + IP',
    subjectIds: ['english', 'accountancy', 'business-studies', 'economics', 'ip'],
  },
  {
    id: 'comm-all',
    label: 'All 13 Subjects',
    subjectIds: CLASS_11_COMMERCE_SUBJECT_IDS,
  },
];

export function getClass11SubjectIdsForStream(stream: Class11Stream = 'science'): string[] {
  return stream === 'commerce' ? CLASS_11_COMMERCE_SUBJECT_IDS : CLASS_11_SCIENCE_SUBJECT_IDS;
}

export function getClass11SubjectOptionsForStream(stream: Class11Stream = 'science'): Class11SubjectOption[] {
  return stream === 'commerce' ? CLASS_11_COMMERCE_SUBJECT_OPTIONS : CLASS_11_SCIENCE_SUBJECT_OPTIONS;
}

export function getClass11PresetsForStream(stream: Class11Stream = 'science'): Class11SubjectPreset[] {
  return stream === 'commerce' ? CLASS_11_COMMERCE_SUBJECT_PRESETS : CLASS_11_SUBJECT_PRESETS;
}

export function getDefaultClass11SubjectsForStream(stream: Class11Stream = 'science'): string[] {
  return stream === 'commerce'
    ? ['english', 'accountancy', 'business-studies', 'economics']
    : ['physics', 'chemistry', 'maths', 'english'];
}

function getCanonicalAndValidSet(stream?: Class11Stream): { order: string[]; validSet: Set<string> } {
  if (stream === 'commerce') {
    return { order: CLASS_11_COMMERCE_SUBJECT_IDS, validSet: VALID_COMMERCE_ID_SET };
  }
  if (stream === 'science') {
    return { order: CLASS_11_SCIENCE_SUBJECT_IDS, validSet: VALID_SCIENCE_ID_SET };
  }
  return { order: ALL_CLASS_11_TRACKABLE_SUBJECT_IDS, validSet: VALID_ALL_CLASS_11_ID_SET };
}

/**
 * Validates and orders a raw list of Class 11 subject IDs into canonical stream/syllabus order.
 * Migrates legacy 'hindi' -> 'hindi-core' and 'computer' -> 'cs' seamlessly.
 * Returns null when no preference has been saved yet (legacy user compatibility).
 */
export function sanitizeSelectedClass11Subjects(
  input: unknown,
  stream?: Class11Stream
): string[] | null {
  if (!Array.isArray(input)) {
    return null;
  }
  const { order, validSet } = getCanonicalAndValidSet(stream);
  const picked = new Set<string>();
  for (const item of input) {
    if (typeof item !== 'string') continue;
    const normalized = item === 'hindi' ? 'hindi-core' : item === 'computer' ? 'cs' : item;
    if (validSet.has(normalized)) {
      picked.add(normalized);
    }
  }
  if (picked.size === 0) {
    return null;
  }
  return order.filter((id) => picked.has(id));
}

/**
 * Validates and normalizes the per-course selected Hindi book IDs.
 * Always falls back safely to all 3 books for any course with missing/empty selection.
 */
export function sanitizeClass11HindiBooks(input: unknown): Class11HindiBooksMap {
  const result: Class11HindiBooksMap = {
    'hindi-core': [...DEFAULT_CLASS_11_HINDI_BOOKS['hindi-core']],
    'hindi-elective': [...DEFAULT_CLASS_11_HINDI_BOOKS['hindi-elective']],
  };

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return result;
  }

  const raw = input as Record<string, unknown>;
  (['hindi-core', 'hindi-elective'] as Class11HindiCourseId[]).forEach((courseId) => {
    const candidate = raw[courseId];
    if (!Array.isArray(candidate)) return;
    const validIds = CLASS_11_HINDI_BOOKS[courseId].map((b) => b.id);
    const validSet = new Set(validIds);
    const picked = new Set<string>();
    for (const item of candidate) {
      if (typeof item === 'string' && validSet.has(item)) {
        picked.add(item);
      }
    }
    if (picked.size > 0) {
      result[courseId] = validIds.filter((id) => picked.has(id));
    }
  });

  return result;
}

/**
 * Toggles a single book inside a Hindi course (Core or Elective), preserving canonical book order.
 * Returns null if the user tries to deselect the last remaining book (caller can show a gentle notice).
 */
export function toggleHindiBookSelection(
  currentMap: Class11HindiBooksMap,
  courseId: Class11HindiCourseId,
  bookId: string
): Class11HindiBooksMap | null {
  const validIds = CLASS_11_HINDI_BOOKS[courseId].map((b) => b.id);
  if (!validIds.includes(bookId)) {
    return currentMap;
  }
  const currentList = currentMap[courseId] || validIds;
  const nextSet = new Set(currentList.filter((id) => validIds.includes(id)));
  if (nextSet.has(bookId)) {
    if (nextSet.size <= 1) {
      return null;
    }
    nextSet.delete(bookId);
  } else {
    nextSet.add(bookId);
  }
  return {
    ...currentMap,
    [courseId]: validIds.filter((id) => nextSet.has(id)),
  };
}

/**
 * Counts how many chapters are active for a Hindi course given the chosen book IDs.
 */
export function getSelectedHindiChapterCount(
  courseId: Class11HindiCourseId,
  selectedBookIds?: string[]
): number {
  const books = CLASS_11_HINDI_BOOKS[courseId];
  if (!selectedBookIds || selectedBookIds.length === 0) {
    return books.reduce((sum, b) => sum + b.chapterCount, 0);
  }
  const allowed = new Set(selectedBookIds);
  const count = books
    .filter((b) => allowed.has(b.id))
    .reduce((sum, b) => sum + b.chapterCount, 0);
  return count > 0 ? count : books.reduce((sum, b) => sum + b.chapterCount, 0);
}

/**
 * Toggles a subject ID in/out of the user's selected list while preserving canonical stream order.
 */
export function toggleSubjectSelection(
  currentIds: string[],
  subjectId: string,
  stream?: Class11Stream
): string[] {
  const { order, validSet } = getCanonicalAndValidSet(stream);
  if (!validSet.has(subjectId)) {
    return currentIds;
  }
  const nextSet = new Set<string>(currentIds.filter((id) => validSet.has(id)));
  if (nextSet.has(subjectId)) {
    nextSet.delete(subjectId);
  } else {
    nextSet.add(subjectId);
  }
  return order.filter((id) => nextSet.has(id));
}

/**
 * Filters the full Class 11 syllabus down to the student's chosen stream, subjects, and Hindi books.
 * Scopes strictly to the active stream's canonical order so Science and Commerce never leak into each other.
 */
export function filterClass11Syllabus(
  fullSyllabus: SyllabusSubject[],
  selectedSubjectIds: string[] | null,
  selectedHindiBooks?: Class11HindiBooksMap | null,
  stream: Class11Stream = 'science'
): SyllabusSubject[] {
  const streamOrder = getClass11SubjectIdsForStream(stream);
  const subjectById = new Map<string, SyllabusSubject>(fullSyllabus.map((sub) => [sub.id, sub]));

  const streamSubjects = streamOrder
    .map((id) => subjectById.get(id))
    .filter((sub): sub is SyllabusSubject => Boolean(sub));

  const fallbackPool = streamSubjects.length > 0 ? streamSubjects : fullSyllabus;

  const baseSubjects =
    !selectedSubjectIds || selectedSubjectIds.length === 0
      ? fallbackPool
      : (() => {
          const allowed = new Set(selectedSubjectIds);
          const filtered = fallbackPool.filter((sub) => allowed.has(sub.id));
          return filtered.length > 0 ? filtered : fallbackPool;
        })();

  if (!selectedHindiBooks) {
    return baseSubjects;
  }

  return baseSubjects.map((sub) => {
    if (!isClass11HindiCourseId(sub.id)) {
      return sub;
    }
    const chosenBookIds = selectedHindiBooks[sub.id];
    if (!chosenBookIds || chosenBookIds.length === 0) {
      return sub;
    }
    const allowedBooks = new Set(chosenBookIds);
    const filteredChapters = sub.chapters.filter((ch) => !ch.bookId || allowedBooks.has(ch.bookId));
    return {
      ...sub,
      chapters: filteredChapters.length > 0 ? filteredChapters : sub.chapters,
    };
  });
}

/**
 * Formats a concise human-readable summary of tracked Class 11 subjects for the active stream.
 */
export function formatSelectedSubjectsSummary(
  selectedSubjectIds: string[] | null,
  stream: Class11Stream = 'science'
): string {
  const streamIds = getClass11SubjectIdsForStream(stream);
  const streamOptions = getClass11SubjectOptionsForStream(stream);
  const nameById = new Map<string, string>(streamOptions.map((opt) => [opt.id, opt.name]));

  const effectiveIds =
    selectedSubjectIds && selectedSubjectIds.length > 0
      ? streamIds.filter((id) => selectedSubjectIds.includes(id))
      : streamIds;

  const resolvedIds = effectiveIds.length > 0 ? effectiveIds : streamIds;
  const names = resolvedIds
    .map((id) => nameById.get(id))
    .filter((n): n is string => Boolean(n));

  if (names.length === 0) return 'All Subjects';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

