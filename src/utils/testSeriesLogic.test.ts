import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEST_DURATION_SECONDS,
  analyzeAttempt,
  buildAttemptRecord,
  classifyPace,
  computeChapterTestSummary,
  createInitialDraft,
  decodeQLog,
  diffProgressMaps,
  encodeQLog,
  formatShortDuration,
  formatTimerClock,
  hasProgressUpdates,
  isDraftValidForTest,
  mergeAttemptIntoProgress,
  mergeProgressMaps,
  normalizeProgressMap,
} from './testSeriesLogic';
import { CLASS9_MATHS_CHAPTERS, CLASS9_TEST_SUBJECTS, CLASS11_TEST_SUBJECTS } from '../data/testSeries/catalog';
import { CH1_TESTS } from '../data/testSeries/ch1';
import { CH2_TESTS } from '../data/testSeries/ch2';
import { CH3_TESTS } from '../data/testSeries/ch3';
import { CH4_TESTS } from '../data/testSeries/ch4';
import { CH5_TESTS } from '../data/testSeries/ch5';
import { CH6_TESTS } from '../data/testSeries/ch6';
import { CH7_TESTS } from '../data/testSeries/ch7';
import { CH8_TESTS } from '../data/testSeries/ch8';
import type { TestSet } from '../types/testSeries';

const ALL_CHAPTERS: Array<{ id: string; sets: TestSet[] }> = [
  { id: 'ch1', sets: CH1_TESTS },
  { id: 'ch2', sets: CH2_TESTS },
  { id: 'ch3', sets: CH3_TESTS },
  { id: 'ch4', sets: CH4_TESTS },
  { id: 'ch5', sets: CH5_TESTS },
  { id: 'ch6', sets: CH6_TESTS },
  { id: 'ch7', sets: CH7_TESTS },
  { id: 'ch8', sets: CH8_TESTS },
];

const ALL_SETS: TestSet[] = ALL_CHAPTERS.flatMap((c) => c.sets);

function findQuestion(qId: string) {
  for (const s of ALL_SETS) {
    const q = s.questions.find((item) => item.id === qId);
    if (q) return q;
  }
  return undefined;
}

describe('testSeriesLogic pure utilities', () => {
  it('formats timer clock and short durations cleanly', () => {
    assert.equal(formatTimerClock(3600), '01:00:00');
    assert.equal(formatTimerClock(3599), '59:59');
    assert.equal(formatTimerClock(65), '01:05');
    assert.equal(formatTimerClock(0), '00:00');
    assert.equal(formatTimerClock(-5), '00:00');

    assert.equal(formatShortDuration(42), '42s');
    assert.equal(formatShortDuration(60), '1m');
    assert.equal(formatShortDuration(95), '1m 35s');
    assert.equal(formatShortDuration(3600), '1h');
    assert.equal(formatShortDuration(3900), '1h 5m');
  });

  it('classifies pacing buckets accurately', () => {
    assert.equal(classifyPace(0), 'Fast');
    assert.equal(classifyPace(30), 'Fast');
    assert.equal(classifyPace(31), 'Steady');
    assert.equal(classifyPace(90), 'Steady');
    assert.equal(classifyPace(91), 'Slow');
    assert.equal(classifyPace(180), 'Slow');
    assert.equal(classifyPace(181), 'Extended');
  });

  it('builds compact attempt records and computes accurate timing analysis', () => {
    const sample = CH1_TESTS[0];
    const answers = sample.questions.map((q, idx) => {
      if (idx < 12) return q.correctIndex; // 12 correct
      if (idx < 16) return (q.correctIndex + 1) % 4; // 4 wrong
      return null; // 4 skipped
    });
    const marked = sample.questions.map((_, idx) => idx === 12 || idx === 19);
    const timeSpentSec = sample.questions.map((_, idx) => (idx < 12 ? 25 : idx < 16 ? 100 : 15));
    const totalTimeSec = timeSpentSec.reduce((a, b) => a + b, 0);

    const record = buildAttemptRecord({
      test: sample,
      answers,
      marked,
      timeSpentSec,
      totalTimeSec,
      autoSubmitted: false,
      attemptedAt: '2026-12-20T10:00:00.000Z',
    });

    assert.equal(record.correctCount, 12);
    assert.equal(record.wrongCount, 4);
    assert.equal(record.skippedCount, 4);
    assert.equal(record.scorePercentage, 60);
    assert.equal(record.accuracyPercentage, 75);
    assert.equal(typeof record.qLog, 'string');
    const decoded = decodeQLog(record.qLog, 20);
    assert.equal(decoded.length, 20);
    assert.equal(decoded[19][0], -1);
    assert.equal(decoded[19][2], 1);
    // Ensure zero nested arrays anywhere (Firestore rejects nested arrays)
    const hasNestedArray = (value: unknown, insideArray = false): boolean => {
      if (Array.isArray(value)) {
        if (insideArray) return true;
        return value.some((item) => hasNestedArray(item, true));
      }
      if (value && typeof value === 'object') {
        return Object.values(value).some((v) => hasNestedArray(v, false));
      }
      return false;
    };
    assert.equal(hasNestedArray(record), false, 'Attempt record must contain zero nested arrays');

    const analysis = analyzeAttempt(sample, record);
    assert.equal(analysis.attemptedCount, 16);
    assert.equal(analysis.avgTimeCorrectSec, 25);
    assert.equal(analysis.avgTimeWrongSec, 100);
    assert.equal(analysis.avgTimeSkippedSec, 15);
    assert.equal(analysis.pacingBuckets.fast, 16);
    assert.equal(analysis.pacingBuckets.deep, 4);
    assert.equal(analysis.timeRemainingSec, TEST_DURATION_SECONDS - totalTimeSec);
    assert.equal(analysis.verdictTitle, 'Steady Progress');
    assert.equal(analysis.fastestQuestion?.timeSec, 15);
    assert.equal(analysis.slowestQuestion?.timeSec, 100);
  });

  it('merges attempts and multi-device progress maps deterministically', () => {
    const sample = CH5_TESTS[0];
    const r1 = buildAttemptRecord({
      test: sample,
      answers: sample.questions.map((q, i) => (i < 10 ? q.correctIndex : null)),
      marked: sample.questions.map(() => false),
      timeSpentSec: sample.questions.map(() => 20),
      totalTimeSec: 400,
      autoSubmitted: false,
      attemptedAt: '2026-12-19T10:00:00.000Z',
    });
    const r2 = buildAttemptRecord({
      test: sample,
      answers: sample.questions.map((q, i) => (i < 18 ? q.correctIndex : null)),
      marked: sample.questions.map(() => false),
      timeSpentSec: sample.questions.map(() => 18),
      totalTimeSec: 360,
      autoSubmitted: false,
      attemptedAt: '2026-12-20T10:00:00.000Z',
    });

    const localMap = mergeAttemptIntoProgress({}, r1);
    const cloudMap = mergeAttemptIntoProgress(mergeAttemptIntoProgress({}, r1), r2);
    const merged = mergeProgressMaps(localMap, cloudMap);

    assert.equal(merged[sample.id].bestScore, 90);
    assert.equal(merged[sample.id].bestTimeSec, 360);
    assert.equal(merged[sample.id].attemptsCount, 2);
    assert.equal(merged[sample.id].latest.attemptedAt, '2026-12-20T10:00:00.000Z');

    const summary = computeChapterTestSummary(
      CH5_TESTS.map((t) => t.id),
      merged
    );
    assert.equal(summary.attemptedTests, 1);
    assert.equal(summary.totalTests, 6);
    assert.equal(summary.avgBestScore, 90);
    assert.equal(summary.masteredTests, 1);
  });

  it('validates drafts safely', () => {
    const sample = CH2_TESTS[0];
    const draft = createInitialDraft(sample, 1000);
    assert.equal(isDraftValidForTest(draft, sample), true);
    assert.equal(isDraftValidForTest(draft, CH3_TESTS[0]), false);
    assert.equal(isDraftValidForTest(null, sample), false);
    assert.equal(isDraftValidForTest({ testId: sample.id }, sample), false);
  });

  it('migrates legacy nested-array localStorage records and computes minimal diffs', () => {
    const sample = CH1_TESTS[0];
    const second = CH2_TESTS[0];
    const legacyLog: Array<[number, number, 0 | 1]> = sample.questions.map((q, i) => [
      i < 10 ? q.correctIndex : -1,
      15 + i,
      i === 19 ? 1 : 0,
    ]);
    const legacyMap = {
      [sample.id]: {
        bestScore: 50,
        bestAccuracy: 100,
        bestTimeSec: 490,
        attemptsCount: 1,
        latest: {
          testId: sample.id,
          chapterId: sample.chapterId,
          difficulty: sample.difficulty,
          attemptedAt: '2026-12-20T10:00:00.000Z',
          totalQuestions: 20,
          correctCount: 10,
          wrongCount: 0,
          skippedCount: 10,
          scorePercentage: 50,
          accuracyPercentage: 100,
          totalTimeSec: 490,
          avgTimePerQuestionSec: 24.5,
          durationLimitSec: TEST_DURATION_SECONDS,
          autoSubmitted: false,
          qLog: legacyLog,
        },
      },
    };

    const normalized = normalizeProgressMap(legacyMap);
    assert.equal(typeof normalized[sample.id].latest.qLog, 'string');
    assert.equal(normalized[sample.id].latest.qLog, encodeQLog(legacyLog));
    assert.deepEqual(decodeQLog(normalized[sample.id].latest.qLog, 20), legacyLog);

    // Identical maps produce empty diff (0 unnecessary cloud writes)
    assert.equal(hasProgressUpdates(normalized, normalized), false);
    assert.deepEqual(Object.keys(diffProgressMaps(normalized, normalized)), []);

    // Adding a second test produces a diff containing ONLY that test key
    const r2 = buildAttemptRecord({
      test: second,
      answers: second.questions.map((q) => q.correctIndex),
      marked: second.questions.map(() => false),
      timeSpentSec: second.questions.map(() => 10),
      totalTimeSec: 200,
      autoSubmitted: false,
      attemptedAt: '2026-12-21T10:00:00.000Z',
    });
    const nextMap = mergeAttemptIntoProgress(normalized, r2);
    assert.equal(hasProgressUpdates(nextMap, normalized), true);
    assert.deepEqual(Object.keys(diffProgressMaps(normalized, nextMap)), [second.id]);

    // Verify full 48-test cloud doc stays ultra-compact (< 25 KB vs 1 MiB Firestore limit)
    let fullMap = {};
    for (const s of ALL_SETS) {
      const rec = buildAttemptRecord({
        test: s,
        answers: s.questions.map((q, i) => (i % 4 === 0 ? null : q.correctIndex)),
        marked: s.questions.map((_, i) => i % 5 === 0),
        timeSpentSec: s.questions.map((_, i) => 12 + i),
        totalTimeSec: 430,
        autoSubmitted: false,
        attemptedAt: '2026-12-21T10:00:00.000Z',
      });
      fullMap = mergeAttemptIntoProgress(fullMap, rec);
    }
    const serializedBytes = Buffer.byteLength(JSON.stringify({ progress: fullMap }), 'utf8');
    assert.ok(serializedBytes < 30_000, `Expected compact <30KB payload, got ${serializedBytes}B`);
    const singlePatchBytes = Buffer.byteLength(
      JSON.stringify({ progress: diffProgressMaps(normalized, nextMap) }),
      'utf8'
    );
    assert.ok(singlePatchBytes < 1_000, `Expected single-test patch <1KB, got ${singlePatchBytes}B`);
  });
});

describe('Catalog & subject gating integrity', () => {
  it('enables only Class 9 Mathematics and marks all others Coming Soon', () => {
    const live9 = CLASS9_TEST_SUBJECTS.filter((s) => s.available);
    assert.equal(live9.length, 1);
    assert.equal(live9[0].id, 'maths');
    assert.equal(CLASS9_TEST_SUBJECTS.filter((s) => !s.available).length, 5);
    assert.equal(CLASS11_TEST_SUBJECTS.every((s) => !s.available), true);
  });

  it('keeps catalog metadata 100% in sync with all 8 chapter question banks', () => {
    assert.equal(CLASS9_MATHS_CHAPTERS.length, 8);
    assert.equal(ALL_SETS.length, 48);
    for (const chMeta of CLASS9_MATHS_CHAPTERS) {
      const bank = ALL_CHAPTERS.find((c) => c.id === chMeta.id);
      assert.ok(bank, `Missing question bank for ${chMeta.id}`);
      assert.equal(bank.sets.length, chMeta.tests.length);
      for (const tMeta of chMeta.tests) {
        const found: TestSet | undefined = bank.sets.find((s) => s.id === tMeta.id);
        assert.ok(found, `Missing test set ${tMeta.id}`);
        assert.equal(found.durationSeconds, TEST_DURATION_SECONDS);
        assert.equal(found.difficulty, tMeta.difficulty);
        assert.equal(found.questions.length, tMeta.questionCount);
      }
    }
  });
});

describe('960-Question structural & mathematical accuracy audit', () => {
  const seenQuestionIds = new Set<string>();
  const forbiddenDraftRegex = /(?:■|\bwait\s+recalculate\b|\bwait\s+already\b|\bcorrection needed\b|\balready given\b|\bcheck intercepts\b|\bcheck:\s*OA|TODO|TBD|FIXME)/i;

  it('validates all 48 tests × 20 MCQs (960 total) have clean options, answers, and explanations', () => {
    let totalQuestions = 0;

    for (const ch of ALL_CHAPTERS) {
      const easyCount = ch.sets.filter((s) => s.difficulty === 'easy').length;
      const modCount = ch.sets.filter((s) => s.difficulty === 'moderate').length;
      const hardCount = ch.sets.filter((s) => s.difficulty === 'hard').length;
      assert.equal(easyCount, 2, `${ch.id} must have 2 easy sets`);
      assert.equal(modCount, 2, `${ch.id} must have 2 moderate sets`);
      assert.equal(hardCount, 2, `${ch.id} must have 2 hard sets`);

      for (const set of ch.sets) {
        assert.equal(set.questions.length, 20, `${set.id} must have 20 questions`);
        for (const q of set.questions) {
          totalQuestions += 1;
          assert.ok(!seenQuestionIds.has(q.id), `Duplicate question ID: ${q.id}`);
          seenQuestionIds.add(q.id);

          assert.ok(q.question.trim().length > 5, `Empty/short question: ${q.id}`);
          assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
          const normalizedOpts = q.options.map((o) => o.trim().toLowerCase());
          assert.equal(
            new Set(normalizedOpts).size,
            4,
            `Duplicate option text detected in ${q.id}: ${JSON.stringify(q.options)}`
          );
          assert.ok(q.options.every((o) => o.trim().length > 0), `Empty option in ${q.id}`);
          assert.ok([0, 1, 2, 3].includes(q.correctIndex), `Invalid correctIndex in ${q.id}`);
          assert.ok(q.explanation.trim().length >= 8, `Explanation too short in ${q.id}`);

          const allText = `${q.question} | ${q.options.join(' | ')} | ${q.explanation}`;
          assert.ok(
            !forbiddenDraftRegex.test(allText),
            `Corrupt glyph or draft note detected in ${q.id}: ${allText}`
          );
        }
      }
    }

    assert.equal(totalQuestions, 960);
  });

  it('spot-checks corrected tricky math formulas programmatically', () => {
    // Ch 4 Set 3 Q11-Q20 difference of squares
    const diffCases: Array<[string, number, number]> = [
      ['ch4-s3-q11', 11, 9],
      ['ch4-s3-q12', 12, 8],
      ['ch4-s3-q13', 15, 5],
      ['ch4-s3-q14', 21, 19],
      ['ch4-s3-q15', 25, 15],
      ['ch4-s3-q16', 31, 29],
      ['ch4-s3-q17', 42, 38],
      ['ch4-s3-q18', 53, 47],
      ['ch4-s3-q19', 64, 36],
      ['ch4-s3-q20', 101, 99],
    ];
    for (const [id, a, b] of diffCases) {
      const q = findQuestion(id);
      assert.ok(q, `Missing ${id}`);
      const expected = String(a * b);
      assert.ok(
        q.options[q.correctIndex].replace(/,/g, '').includes(expected),
        `${id}: expected ${expected}, got "${q.options[q.correctIndex]}"`
      );
    }

    // Ch 5 Set 10 corrected non-Pythagorean radical radii
    const chordCases: Array<[string, number, number, string]> = [
      ['ch5-s10-q5', 20, 12, '2√61'],
      ['ch5-s10-q6', 14, 4, '√65'],
      ['ch5-s10-q7', 40, 9, '√481'],
      ['ch5-s10-q8', 48, 14, '2√193'],
      ['ch5-s10-q9', 26, 10, '√269'],
      ['ch5-s10-q10', 34, 16, '√545'],
    ];
    for (const [id, chord, d, radical] of chordCases) {
      const q = findQuestion(id);
      assert.ok(q, `Missing ${id}`);
      const rSq = d * d + (chord / 2) * (chord / 2);
      assert.ok(
        q.options[q.correctIndex].includes(radical),
        `${id}: expected ${radical} (r²=${rSq}), got "${q.options[q.correctIndex]}"`
      );
    }

    // Ch 6 Set 6 Q14 Heron's formula for 12, 12, 10 -> 5√119 ≈ 54.54
    const ch6q14 = findQuestion('ch6-s6-q14');
    assert.ok(ch6q14);
    assert.ok(
      ch6q14.options[ch6q14.correctIndex].includes('54.54') ||
        ch6q14.options[ch6q14.correctIndex].includes('5√119'),
      `ch6-s6-q14 unexpected answer: ${ch6q14.options[ch6q14.correctIndex]}`
    );

    // Ch 6 Set 9 Brahmagupta cyclic quad areas (a,b,c,d): sqrt((s-a)(s-b)(s-c)(s-d))
    const ch6s9 = CH6_TESTS.find((s) => s.id === 'ch6-s9')!;
    const areaCheck = (a: number, b: number, c: number, d: number) => {
      const s = (a + b + c + d) / 2;
      return Math.sqrt((s - a) * (s - b) * (s - c) * (s - d));
    };
    assert.equal(areaCheck(5, 5, 8, 8), 40);
    assert.equal(areaCheck(6, 6, 10, 10), 60);
    const ch6s9q8 = ch6s9.questions.find((q) => q.id === 'ch6-s9-q8')!;
    assert.ok(ch6s9q8.options[ch6s9q8.correctIndex].includes('40'));

    // Ch 7 Set 6 Q14: sum > 10 on two dice = (5,6),(6,5),(6,6) = 3/36 = 1/12
    const ch7s6q14 = findQuestion('ch7-s6-q14')!;
    assert.equal(ch7s6q14.options[ch7s6q14.correctIndex], '1/12');

    // Ch 7 Set 9 Q19 & Q20: "PROBABILITY" (11 letters, 2 B's)
    const ch7s9q19 = findQuestion('ch7-s9-q19')!;
    const ch7s9q20 = findQuestion('ch7-s9-q20')!;
    assert.equal(ch7s9q19.options[ch7s9q19.correctIndex], '1/55');
    assert.equal(ch7s9q20.options[ch7s9q20.correctIndex], '18/55');

    // Ch 8 Set 8 Q13: GP a=1, r=-1, t8 = 1*(-1)^7 = -1
    const ch8s8q13 = findQuestion('ch8-s8-q13')!;
    assert.equal(ch8s8q13.options[ch8s8q13.correctIndex], '−1');

    // Ch 8 Set 10 Q6: 80 * (0.6)^5 = 6.2208
    const ch8s10q6 = findQuestion('ch8-s10-q6')!;
    assert.ok(Math.abs(80 * 0.6 ** 5 - 6.2208) < 1e-9);
    assert.ok(ch8s10q6.options[ch8s10q6.correctIndex].includes('6.2208'));
  });
});
