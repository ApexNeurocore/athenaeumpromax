import type {
  ActiveTestDraft,
  CloudTestProgressMap,
  DetailedTestAnalysis,
  TestAttemptRecord,
  TestSet,
} from '../types/testSeries';

export const TEST_DURATION_SECONDS = 3600; // 1 hour

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`;
}

export function classifyPace(timeSec: number): 'Fast' | 'Steady' | 'Slow' | 'Extended' {
  if (timeSec <= 30) return 'Fast';
  if (timeSec <= 90) return 'Steady';
  if (timeSec <= 180) return 'Slow';
  return 'Extended';
}

export type QLogTuple = [number, number, 0 | 1];

function toFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/**
 * Encodes per-question attempt tuples into a compact, Firestore-safe string
 * (e.g. "0,18,0;2,45,1;-1,12,0"). Avoids Firestore's nested-array restriction
 * and keeps each 20-question test around ~120 bytes.
 */
export function encodeQLog(entries: QLogTuple[]): string {
  return entries
    .map(([sel, timeSec, marked]) => {
      const safeSel = sel >= 0 && sel <= 3 ? Math.floor(sel) : -1;
      const safeTime = Math.max(0, Math.round(toFiniteNumber(timeSec, 0)));
      const safeMarked: 0 | 1 = marked ? 1 : 0;
      return `${safeSel},${safeTime},${safeMarked}`;
    })
    .join(';');
}

/**
 * Decodes either the new packed string qLog or a legacy nested-array qLog
 * saved in older localStorage entries.
 */
export function decodeQLog(raw: unknown, expectedLength: number): QLogTuple[] {
  const result: QLogTuple[] = [];

  if (typeof raw === 'string' && raw.length > 0) {
    const parts = raw.split(';');
    for (let i = 0; i < expectedLength; i++) {
      const part = parts[i];
      if (!part) {
        result.push([-1, 0, 0]);
        continue;
      }
      const [sStr, tStr, mStr] = part.split(',');
      const parsedSel = Number.parseInt(sStr ?? '-1', 10);
      const parsedTime = Number.parseInt(tStr ?? '0', 10);
      const sel = Number.isFinite(parsedSel) && parsedSel >= 0 && parsedSel <= 3 ? parsedSel : -1;
      const timeSec = Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : 0;
      const marked: 0 | 1 = mStr === '1' ? 1 : 0;
      result.push([sel, timeSec, marked]);
    }
    return result;
  }

  if (Array.isArray(raw)) {
    for (let i = 0; i < expectedLength; i++) {
      const item = raw[i];
      if (Array.isArray(item)) {
        const parsedSel = Number(item[0]);
        const parsedTime = Number(item[1]);
        const sel = Number.isFinite(parsedSel) && parsedSel >= 0 && parsedSel <= 3 ? Math.floor(parsedSel) : -1;
        const timeSec = Number.isFinite(parsedTime) && parsedTime > 0 ? Math.round(parsedTime) : 0;
        const marked: 0 | 1 = item[2] === 1 || item[2] === true ? 1 : 0;
        result.push([sel, timeSec, marked]);
      } else {
        result.push([-1, 0, 0]);
      }
    }
    return result;
  }

  for (let i = 0; i < expectedLength; i++) {
    result.push([-1, 0, 0]);
  }
  return result;
}

/**
 * Normalizes a single attempt record so all numeric fields are finite and qLog
 * is guaranteed to be a Firestore-safe packed string (zero nested arrays).
 */
export function normalizeAttemptRecord(raw: unknown): TestAttemptRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.testId !== 'string' || typeof r.chapterId !== 'string') return null;

  const difficulty =
    r.difficulty === 'easy' || r.difficulty === 'moderate' || r.difficulty === 'hard'
      ? r.difficulty
      : 'easy';

  const totalQuestions = Math.max(0, Math.round(toFiniteNumber(r.totalQuestions, 20)));
  const decoded = decodeQLog(r.qLog, totalQuestions);

  return {
    testId: r.testId,
    chapterId: r.chapterId,
    difficulty,
    attemptedAt:
      typeof r.attemptedAt === 'string' && r.attemptedAt.length > 0
        ? r.attemptedAt
        : new Date(0).toISOString(),
    totalQuestions,
    correctCount: Math.max(0, Math.round(toFiniteNumber(r.correctCount, 0))),
    wrongCount: Math.max(0, Math.round(toFiniteNumber(r.wrongCount, 0))),
    skippedCount: Math.max(0, Math.round(toFiniteNumber(r.skippedCount, 0))),
    scorePercentage: toFiniteNumber(r.scorePercentage, 0),
    accuracyPercentage: toFiniteNumber(r.accuracyPercentage, 0),
    totalTimeSec: Math.max(0, Math.round(toFiniteNumber(r.totalTimeSec, 0))),
    avgTimePerQuestionSec: Math.max(0, toFiniteNumber(r.avgTimePerQuestionSec, 0)),
    durationLimitSec: Math.max(0, Math.round(toFiniteNumber(r.durationLimitSec, TEST_DURATION_SECONDS))),
    autoSubmitted: Boolean(r.autoSubmitted),
    qLog: encodeQLog(decoded),
  };
}

/**
 * Normalizes an entire progress map (migrating legacy nested-array localStorage
 * entries into the Firestore-safe packed format).
 */
export function normalizeProgressMap(raw: unknown): CloudTestProgressMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: CloudTestProgressMap = {};
  for (const [testId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const entry = value as Record<string, unknown>;
    const latest = normalizeAttemptRecord(entry.latest);
    if (!latest) continue;
    result[testId] = {
      bestScore: toFiniteNumber(entry.bestScore, latest.scorePercentage),
      bestAccuracy: toFiniteNumber(entry.bestAccuracy, latest.accuracyPercentage),
      bestTimeSec: Math.max(0, Math.round(toFiniteNumber(entry.bestTimeSec, latest.totalTimeSec))),
      attemptsCount: Math.max(1, Math.round(toFiniteNumber(entry.attemptsCount, 1))),
      latest,
    };
  }
  return result;
}

/**
 * Returns only the entries in `nextMap` that are missing or different from `baseMap`,
 * enabling tiny partial-merge Firestore writes (zero redundant field uploads).
 */
export function diffProgressMaps(
  baseMap: CloudTestProgressMap,
  nextMap: CloudTestProgressMap
): CloudTestProgressMap {
  const diff: CloudTestProgressMap = {};
  for (const [testId, nextEntry] of Object.entries(nextMap)) {
    const baseEntry = baseMap[testId];
    if (
      !baseEntry ||
      baseEntry.bestScore !== nextEntry.bestScore ||
      baseEntry.bestAccuracy !== nextEntry.bestAccuracy ||
      baseEntry.bestTimeSec !== nextEntry.bestTimeSec ||
      baseEntry.attemptsCount !== nextEntry.attemptsCount ||
      baseEntry.latest.attemptedAt !== nextEntry.latest.attemptedAt ||
      baseEntry.latest.qLog !== nextEntry.latest.qLog
    ) {
      diff[testId] = nextEntry;
    }
  }
  return diff;
}

/**
 * Returns true if `merged` contains any entry missing or different from `cloudMap`.
 */
export function hasProgressUpdates(
  merged: CloudTestProgressMap,
  cloudMap: CloudTestProgressMap
): boolean {
  return Object.keys(diffProgressMaps(cloudMap, merged)).length > 0;
}

export function buildAttemptRecord(params: {
  test: TestSet;
  answers: Array<number | null>;
  marked: boolean[];
  timeSpentSec: number[];
  totalTimeSec: number;
  autoSubmitted: boolean;
  attemptedAt?: string;
}): TestAttemptRecord {
  const { test, answers, marked, timeSpentSec, autoSubmitted } = params;
  const totalQuestions = test.questions.length;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  const qLogTuples: QLogTuple[] = [];

  for (let i = 0; i < totalQuestions; i++) {
    const q = test.questions[i];
    const sel = answers[i] ?? null;
    const spent = Math.max(0, Math.round(toFiniteNumber(timeSpentSec[i], 0)));
    const isMarked: 0 | 1 = marked[i] ? 1 : 0;

    if (sel === null || sel < 0 || sel > 3) {
      skippedCount += 1;
      qLogTuples.push([-1, spent, isMarked]);
    } else if (sel === q.correctIndex) {
      correctCount += 1;
      qLogTuples.push([sel, spent, isMarked]);
    } else {
      wrongCount += 1;
      qLogTuples.push([sel, spent, isMarked]);
    }
  }

  const attemptedCount = correctCount + wrongCount;
  const clampedTotalTime = Math.max(
    0,
    Math.min(test.durationSeconds, Math.round(toFiniteNumber(params.totalTimeSec, 0)))
  );
  const scorePercentage =
    totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 100).toFixed(1)) : 0;
  const accuracyPercentage =
    attemptedCount > 0 ? Number(((correctCount / attemptedCount) * 100).toFixed(1)) : 0;
  const avgTimePerQuestionSec =
    totalQuestions > 0 ? Number((clampedTotalTime / totalQuestions).toFixed(1)) : 0;

  return {
    testId: test.id,
    chapterId: test.chapterId,
    difficulty: test.difficulty,
    attemptedAt: params.attemptedAt ?? new Date().toISOString(),
    totalQuestions,
    correctCount,
    wrongCount,
    skippedCount,
    scorePercentage,
    accuracyPercentage,
    totalTimeSec: clampedTotalTime,
    avgTimePerQuestionSec,
    durationLimitSec: test.durationSeconds,
    autoSubmitted,
    qLog: encodeQLog(qLogTuples),
  };
}

export function analyzeAttempt(
  test: TestSet,
  attempt: TestAttemptRecord
): DetailedTestAnalysis {
  const totalQuestions = test.questions.length;
  let correctTimeSum = 0;
  let correctTimeCount = 0;
  let wrongTimeSum = 0;
  let wrongTimeCount = 0;
  let skippedTimeSum = 0;
  let skippedTimeCount = 0;

  const pacingBuckets = { fast: 0, steady: 0, deep: 0, extended: 0 };
  let fastest: DetailedTestAnalysis['fastestQuestion'] = null;
  let slowest: DetailedTestAnalysis['slowestQuestion'] = null;

  const decodedLog = decodeQLog(attempt.qLog, totalQuestions);
  const perQuestion = test.questions.map((q, index) => {
    const entry = decodedLog[index] ?? [-1, 0, 0];
    const selected = entry[0] === -1 ? null : entry[0];
    const timeSec = Math.max(0, Math.round(entry[1] ?? 0));
    const marked = entry[2] === 1;

    let status: 'correct' | 'wrong' | 'skipped';
    if (selected === null) {
      status = 'skipped';
      skippedTimeSum += timeSec;
      skippedTimeCount += 1;
    } else if (selected === q.correctIndex) {
      status = 'correct';
      correctTimeSum += timeSec;
      correctTimeCount += 1;
    } else {
      status = 'wrong';
      wrongTimeSum += timeSec;
      wrongTimeCount += 1;
    }

    if (timeSec <= 30) pacingBuckets.fast += 1;
    else if (timeSec <= 90) pacingBuckets.steady += 1;
    else if (timeSec <= 180) pacingBuckets.deep += 1;
    else pacingBuckets.extended += 1;

    if (selected !== null || timeSec > 0) {
      if (!fastest || timeSec < fastest.timeSec) {
        fastest = { index, timeSec, status };
      }
      if (!slowest || timeSec > slowest.timeSec) {
        slowest = { index, timeSec, status };
      }
    }

    return {
      index,
      questionId: q.id,
      selected,
      correctIndex: q.correctIndex,
      status,
      marked,
      timeSec,
      paceLabel: classifyPace(timeSec),
    };
  });

  const attemptedCount = attempt.correctCount + attempt.wrongCount;
  const timeRemainingSec = Math.max(0, attempt.durationLimitSec - attempt.totalTimeSec);
  const timeUtilizationPct =
    attempt.durationLimitSec > 0
      ? Number(Math.min(100, (attempt.totalTimeSec / attempt.durationLimitSec) * 100).toFixed(1))
      : 0;

  let verdictTitle = 'Solid Attempt';
  let verdictMessage = 'Review the explanations below to lock in every concept before your next set.';
  if (attempt.scorePercentage >= 90) {
    verdictTitle = 'Mastery Achieved';
    verdictMessage = 'Outstanding accuracy and composure. You are ready for higher-difficulty problems.';
  } else if (attempt.scorePercentage >= 75) {
    verdictTitle = 'Strong Performance';
    verdictMessage = 'Great command of the chapter. Tighten the few missed questions to reach 90%+.';
  } else if (attempt.scorePercentage >= 50) {
    verdictTitle = 'Steady Progress';
    verdictMessage = 'You have a working foundation. Focus on the wrong answers and timing gaps below.';
  } else if (attemptedCount === 0) {
    verdictTitle = 'Fresh Start Ready';
    verdictMessage = 'Walk through the step-by-step solutions below and try again at your own calm pace.';
  } else {
    verdictTitle = 'Building Momentum';
    verdictMessage = 'Every mistake caught here is one less mistake in the exam. Study the solutions carefully.';
  }

  return {
    totalQuestions,
    attemptedCount,
    correctCount: attempt.correctCount,
    wrongCount: attempt.wrongCount,
    skippedCount: attempt.skippedCount,
    scorePercentage: attempt.scorePercentage,
    accuracyPercentage: attempt.accuracyPercentage,
    totalTimeSec: attempt.totalTimeSec,
    durationLimitSec: attempt.durationLimitSec,
    timeRemainingSec,
    timeUtilizationPct,
    avgTimePerQuestionSec: attempt.avgTimePerQuestionSec,
    avgTimeCorrectSec:
      correctTimeCount > 0 ? Number((correctTimeSum / correctTimeCount).toFixed(1)) : 0,
    avgTimeWrongSec:
      wrongTimeCount > 0 ? Number((wrongTimeSum / wrongTimeCount).toFixed(1)) : 0,
    avgTimeSkippedSec:
      skippedTimeCount > 0 ? Number((skippedTimeSum / skippedTimeCount).toFixed(1)) : 0,
    fastestQuestion: fastest,
    slowestQuestion: slowest,
    pacingBuckets,
    perQuestion,
    verdictTitle,
    verdictMessage,
  };
}

export function mergeAttemptIntoProgress(
  current: CloudTestProgressMap,
  attempt: TestAttemptRecord
): CloudTestProgressMap {
  const existing = current[attempt.testId];
  if (!existing) {
    return {
      ...current,
      [attempt.testId]: {
        bestScore: attempt.scorePercentage,
        bestAccuracy: attempt.accuracyPercentage,
        bestTimeSec: attempt.totalTimeSec,
        attemptsCount: 1,
        latest: attempt,
      },
    };
  }

  const isBetterScore = attempt.scorePercentage > existing.bestScore;
  const isTiedFaster =
    attempt.scorePercentage === existing.bestScore &&
    attempt.totalTimeSec < existing.bestTimeSec;

  return {
    ...current,
    [attempt.testId]: {
      bestScore: Math.max(existing.bestScore, attempt.scorePercentage),
      bestAccuracy: Math.max(existing.bestAccuracy, attempt.accuracyPercentage),
      bestTimeSec: isBetterScore || isTiedFaster ? attempt.totalTimeSec : existing.bestTimeSec,
      attemptsCount: existing.attemptsCount + 1,
      latest: attempt,
    },
  };
}

/**
 * Merges local and cloud progress maps deterministically when signing in from another device.
 * Preserves the highest attempt count, best score, and newest latest attempt.
 */
export function mergeProgressMaps(
  localMap: CloudTestProgressMap,
  cloudMap: CloudTestProgressMap
): CloudTestProgressMap {
  const result: CloudTestProgressMap = { ...cloudMap };
  for (const [testId, localEntry] of Object.entries(localMap)) {
    const cloudEntry = result[testId];
    if (!cloudEntry) {
      result[testId] = localEntry;
      continue;
    }
    const localTime = Date.parse(localEntry.latest.attemptedAt || '') || 0;
    const cloudTime = Date.parse(cloudEntry.latest.attemptedAt || '') || 0;
    result[testId] = {
      bestScore: Math.max(localEntry.bestScore, cloudEntry.bestScore),
      bestAccuracy: Math.max(localEntry.bestAccuracy, cloudEntry.bestAccuracy),
      bestTimeSec:
        localEntry.bestScore > cloudEntry.bestScore
          ? localEntry.bestTimeSec
          : cloudEntry.bestScore > localEntry.bestScore
          ? cloudEntry.bestTimeSec
          : Math.min(localEntry.bestTimeSec, cloudEntry.bestTimeSec),
      attemptsCount: Math.max(localEntry.attemptsCount, cloudEntry.attemptsCount),
      latest: localTime > cloudTime ? localEntry.latest : cloudEntry.latest,
    };
  }
  return result;
}

export function computeChapterTestSummary(
  chapterTestIds: string[],
  progressMap: CloudTestProgressMap
): {
  attemptedTests: number;
  totalTests: number;
  avgBestScore: number;
  masteredTests: number;
} {
  let attemptedTests = 0;
  let scoreSum = 0;
  let masteredTests = 0;

  for (const id of chapterTestIds) {
    const entry = progressMap[id];
    if (entry && entry.attemptsCount > 0) {
      attemptedTests += 1;
      scoreSum += entry.bestScore;
      if (entry.bestScore >= 85) masteredTests += 1;
    }
  }

  return {
    attemptedTests,
    totalTests: chapterTestIds.length,
    avgBestScore: attemptedTests > 0 ? Number((scoreSum / attemptedTests).toFixed(1)) : 0,
    masteredTests,
  };
}

export function createInitialDraft(test: TestSet, nowMs = Date.now()): ActiveTestDraft {
  const n = test.questions.length;
  return {
    testId: test.id,
    startedAtMs: nowMs,
    elapsedSec: 0,
    currentIndex: 0,
    answers: Array<number | null>(n).fill(null),
    marked: Array<boolean>(n).fill(false),
    timeSpentSec: Array<number>(n).fill(0),
    updatedAtMs: nowMs,
  };
}

export function isDraftValidForTest(draft: unknown, test: TestSet): draft is ActiveTestDraft {
  if (!draft || typeof draft !== 'object') return false;
  const d = draft as Partial<ActiveTestDraft>;
  const n = test.questions.length;
  return (
    d.testId === test.id &&
    Array.isArray(d.answers) &&
    d.answers.length === n &&
    Array.isArray(d.marked) &&
    d.marked.length === n &&
    Array.isArray(d.timeSpentSec) &&
    d.timeSpentSec.length === n &&
    typeof d.elapsedSec === 'number' &&
    typeof d.currentIndex === 'number'
  );
}
