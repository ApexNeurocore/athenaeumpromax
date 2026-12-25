export type TestDifficulty = 'easy' | 'moderate' | 'hard';

export interface TestQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  topic?: string;
}

export interface TestSet {
  id: string;
  chapterId: string;
  setLabel: string; // e.g., "Set 1"
  sourceSetNumber: number; // Original PDF set number (1-10)
  title: string;
  subtitle: string;
  difficulty: TestDifficulty;
  durationSeconds: number; // 3600 (1 hour)
  questions: TestQuestion[];
}

export interface TestSetMeta {
  id: string;
  chapterId: string;
  setLabel: string;
  sourceSetNumber: number;
  title: string;
  subtitle: string;
  difficulty: TestDifficulty;
  durationSeconds: number;
  questionCount: number;
}

export interface TestChapterMeta {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  focusAreas: string;
  bookTag: string;
  tests: TestSetMeta[];
}

export interface TestAttemptQuestionSnapshot {
  qIndex: number;
  selected: number | null; // 0-3 or null if skipped
  correct: boolean;
  timeSec: number;
  marked: boolean;
}

/**
 * Compact cloud-persisted summary for a single test set.
 * Keeps Firestore documents tiny (<20 KB total across all 48 tests).
 */
export interface TestAttemptRecord {
  testId: string;
  chapterId: string;
  difficulty: TestDifficulty;
  attemptedAt: string; // ISO string
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  scorePercentage: number; // 0-100 rounded to 1 decimal
  accuracyPercentage: number; // correct / attempted * 100
  totalTimeSec: number;
  avgTimePerQuestionSec: number;
  durationLimitSec: number;
  autoSubmitted: boolean;
  // Compact Firestore-safe packed record: "sel,timeSec,marked;..."
  // (sel: -1 if skipped, 0-3 otherwise; timeSec: int; marked: 0|1)
  qLog: string;
}

export interface TestProgressEntry {
  bestScore: number;
  bestAccuracy: number;
  bestTimeSec: number;
  attemptsCount: number;
  latest: TestAttemptRecord;
}

export type CloudTestProgressMap = Record<string, TestProgressEntry>;

export interface ActiveTestDraft {
  testId: string;
  startedAtMs: number;
  elapsedSec: number;
  currentIndex: number;
  answers: Array<number | null>;
  marked: boolean[];
  timeSpentSec: number[];
  updatedAtMs: number;
}

export interface DetailedTestAnalysis {
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  scorePercentage: number;
  accuracyPercentage: number;
  totalTimeSec: number;
  durationLimitSec: number;
  timeRemainingSec: number;
  timeUtilizationPct: number;
  avgTimePerQuestionSec: number;
  avgTimeCorrectSec: number;
  avgTimeWrongSec: number;
  avgTimeSkippedSec: number;
  fastestQuestion: { index: number; timeSec: number; status: 'correct' | 'wrong' | 'skipped' } | null;
  slowestQuestion: { index: number; timeSec: number; status: 'correct' | 'wrong' | 'skipped' } | null;
  pacingBuckets: {
    fast: number; // <= 30s
    steady: number; // 31 - 90s
    deep: number; // 91 - 180s
    extended: number; // > 180s
  };
  perQuestion: Array<{
    index: number;
    questionId: string;
    selected: number | null;
    correctIndex: number;
    status: 'correct' | 'wrong' | 'skipped';
    marked: boolean;
    timeSec: number;
    paceLabel: 'Fast' | 'Steady' | 'Slow' | 'Extended';
  }>;
  verdictTitle: string;
  verdictMessage: string;
}
