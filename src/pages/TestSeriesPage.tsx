import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cloud,
  Flame,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  BarChart3,
  Keyboard,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { AcademicClass, ColorTokens } from '../types/theme';
import type {
  CloudTestProgressMap,
  TestAttemptRecord,
  TestChapterMeta,
  TestDifficulty,
  TestSet,
  TestSetMeta,
} from '../types/testSeries';
import {
  CLASS9_MATHS_CHAPTERS,
  TEST_SERIES_DURATION_SECONDS,
  getAllTestMetaForClass9Maths,
  getSubjectsForClass,
  type TestSeriesSubjectMeta,
} from '../data/testSeries/catalog';
import { loadChapterTests, loadSingleTest } from '../data/testSeries/loader';
import {
  computeChapterTestSummary,
  formatShortDuration,
  hasProgressUpdates,
  mergeAttemptIntoProgress,
  mergeProgressMaps,
  normalizeProgressMap,
} from '../utils/testSeriesLogic';
import {
  saveCloudTestSeries,
  subscribeToCloudTestSeries,
} from '../services/cloudSync';
import { useAuth } from '../contexts/AuthContext';
import { useBackStep } from '../contexts/BackNavigationContext';
import { TestRunner } from '../components/testSeries/TestRunner';
import { TestResultsView } from '../components/testSeries/TestResultsView';

interface TestSeriesPageProps {
  tokens: ColorTokens;
  selectedClass: AcademicClass;
  userName?: string;
  onBack: () => void;
}

type ViewStep = 'subjects' | 'chapters' | 'tests' | 'briefing' | 'active' | 'results';

const DIFFICULTY_META: Record<
  TestDifficulty,
  { label: string; tagline: string; color: string; bg: string; border: string }
> = {
  easy: {
    label: 'Easy',
    tagline: 'Build core confidence & fluency',
    color: '#059669',
    bg: 'rgba(16, 185, 129, 0.11)',
    border: 'rgba(16, 185, 129, 0.35)',
  },
  moderate: {
    label: 'Moderate',
    tagline: 'Strengthen application & speed',
    color: '#b45309',
    bg: 'rgba(217, 119, 6, 0.11)',
    border: 'rgba(217, 119, 6, 0.35)',
  },
  hard: {
    label: 'Hard',
    tagline: 'Exam-grade reasoning & mastery',
    color: '#c24152',
    bg: 'rgba(224, 108, 117, 0.12)',
    border: 'rgba(224, 108, 117, 0.38)',
  },
};

function getLocalProgressKey(academicClass: AcademicClass): string {
  return `athenaeum_test_series_${academicClass}`;
}

function readLocalProgress(academicClass: AcademicClass): CloudTestProgressMap {
  try {
    const raw = localStorage.getItem(getLocalProgressKey(academicClass));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const normalized = normalizeProgressMap(parsed);
    // Transparently upgrade any legacy nested-array localStorage records once
    if (
      parsed &&
      typeof parsed === 'object' &&
      JSON.stringify(parsed) !== JSON.stringify(normalized) &&
      Object.keys(normalized).length > 0
    ) {
      writeLocalProgress(academicClass, normalized);
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeLocalProgress(academicClass: AcademicClass, map: CloudTestProgressMap): void {
  try {
    localStorage.setItem(getLocalProgressKey(academicClass), JSON.stringify(map));
  } catch {
    // ignore quota issues
  }
}

function hasSavedDraft(testId: string): boolean {
  try {
    const raw = localStorage.getItem(`athenaeum_test_draft_${testId}`);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { elapsedSec?: number };
    return typeof parsed?.elapsedSec === 'number' && parsed.elapsedSec > 5 && parsed.elapsedSec < TEST_SERIES_DURATION_SECONDS;
  } catch {
    return false;
  }
}

export const TestSeriesPage: React.FC<TestSeriesPageProps> = ({
  tokens,
  selectedClass,
  userName,
  onBack,
}) => {
  const { currentUser } = useAuth();
  const [step, setStep] = useState<ViewStep>('subjects');
  const [selectedSubject, setSelectedSubject] = useState<TestSeriesSubjectMeta | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<TestChapterMeta | null>(null);
  const [selectedTestMeta, setSelectedTestMeta] = useState<TestSetMeta | null>(null);
  const [loadedTest, setLoadedTest] = useState<TestSet | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<TestAttemptRecord | null>(null);
  const [loadingTest, setLoadingTest] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<CloudTestProgressMap>(() =>
    readLocalProgress(selectedClass)
  );
  const progressRef = useRef<CloudTestProgressMap>(progressMap);
  const activeSyncContextRef = useRef<{ uid: string | null; academicClass: AcademicClass }>({
    uid: currentUser?.uid ?? null,
    academicClass: selectedClass,
  });
  activeSyncContextRef.current = { uid: currentUser?.uid ?? null, academicClass: selectedClass };
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>(
    () => (currentUser?.uid ? 'syncing' : 'local')
  );
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const subjects = useMemo(() => getSubjectsForClass(selectedClass), [selectedClass]);
  const allMathsTestIds = useMemo(
    () => getAllTestMetaForClass9Maths().map((x) => x.test.id),
    []
  );
  const overallMathsSummary = useMemo(
    () => computeChapterTestSummary(allMathsTestIds, progressMap),
    [allMathsTestIds, progressMap]
  );

  const syncMapToCloud = useCallback(
    async (uid: string, academicClass: AcademicClass, map: CloudTestProgressMap) => {
      setCloudSyncStatus('syncing');
      setCloudSyncError(null);
      const res = await saveCloudTestSeries(uid, academicClass, map);
      const ctx = activeSyncContextRef.current;
      if (ctx.uid !== uid || ctx.academicClass !== academicClass) return;
      if (res.ok) {
        setCloudSyncStatus('synced');
        setCloudSyncError(null);
      } else {
        setCloudSyncStatus('error');
        setCloudSyncError(res.error ?? 'Could not save test results to the cloud right now.');
      }
    },
    []
  );

  const handleRetryCloudSync = useCallback(() => {
    const uid = currentUser?.uid;
    if (!uid) return;
    void syncMapToCloud(uid, selectedClass, progressRef.current);
  }, [currentUser?.uid, selectedClass, syncMapToCloud]);

  // Reset drill-down if class changes while open
  useEffect(() => {
    const localMap = readLocalProgress(selectedClass);
    progressRef.current = localMap;
    setProgressMap(localMap);
    setStep('subjects');
    setSelectedSubject(null);
    setSelectedChapter(null);
    setSelectedTestMeta(null);
    setLoadedTest(null);
    setActiveAttempt(null);
  }, [selectedClass]);

  // Scoped Cloud Sync: SINGLE onSnapshot listener while inside TestSeriesPage
  // (eliminates duplicate getDoc + onSnapshot reads and uploads unsynced local attempts once).
  useEffect(() => {
    const localMap = readLocalProgress(selectedClass);
    progressRef.current = localMap;
    setProgressMap(localMap);

    const uid = currentUser?.uid;
    if (!uid) {
      setCloudSyncStatus('local');
      setCloudSyncError(null);
      return;
    }

    let cancelled = false;
    let isFirstSnapshot = true;
    setCloudSyncStatus('syncing');
    setCloudSyncError(null);

    const unsubscribe = subscribeToCloudTestSeries(
      uid,
      selectedClass,
      (remoteMap) => {
        if (cancelled) return;
        const baseLocal = isFirstSnapshot ? localMap : progressRef.current;
        const merged = mergeProgressMaps(baseLocal, remoteMap);
        progressRef.current = merged;
        setProgressMap(merged);
        writeLocalProgress(selectedClass, merged);

        if (isFirstSnapshot) {
          isFirstSnapshot = false;
          if (hasProgressUpdates(merged, remoteMap)) {
            void syncMapToCloud(uid, selectedClass, merged);
          } else {
            setCloudSyncStatus('synced');
            setCloudSyncError(null);
          }
          return;
        }
        setCloudSyncStatus('synced');
        setCloudSyncError(null);
      },
      () => {
        if (cancelled) return;
        // Cloud document does not exist yet: seed once if local progress exists
        if (isFirstSnapshot) {
          isFirstSnapshot = false;
          if (Object.keys(localMap).length > 0) {
            void syncMapToCloud(uid, selectedClass, localMap);
          } else {
            setCloudSyncStatus('synced');
            setCloudSyncError(null);
          }
        }
      },
      (_err, message) => {
        if (cancelled) return;
        isFirstSnapshot = false;
        setCloudSyncStatus('error');
        setCloudSyncError(message);
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [currentUser?.uid, selectedClass, syncMapToCloud]);

  const scrollTopInstant = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  // Back navigation integration for smooth single-step history
  useBackStep(step === 'chapters' ? 'ts:chapters' : null, () => {
    setStep('subjects');
    setSelectedSubject(null);
    scrollTopInstant();
  }, 'chapters');

  useBackStep(step === 'tests' ? 'ts:tests' : null, () => {
    setStep('chapters');
    setSelectedChapter(null);
    scrollTopInstant();
  }, 'tests');

  useBackStep(step === 'briefing' ? 'ts:briefing' : null, () => {
    setStep('tests');
    setSelectedTestMeta(null);
    scrollTopInstant();
  }, 'briefing');

  useBackStep(step === 'active' ? 'ts:active' : null, () => {
    setStep('tests');
    scrollTopInstant();
  }, 'active');

  useBackStep(step === 'results' ? 'ts:results' : null, () => {
    setStep('tests');
    setActiveAttempt(null);
    scrollTopInstant();
  }, 'results');

  const handleOpenSubject = (subject: TestSeriesSubjectMeta) => {
    if (!subject.available) return;
    setSelectedSubject(subject);
    setStep('chapters');
    scrollTopInstant();
  };

  const handleOpenChapter = (chapter: TestChapterMeta) => {
    setSelectedChapter(chapter);
    setLoadError(null);
    setStep('tests');
    scrollTopInstant();
    // Warm the lazy chunk silently in the background when browsing tests
    void loadChapterTests(chapter.id).catch(() => {});
  };

  const handleOpenBriefing = (meta: TestSetMeta) => {
    setSelectedTestMeta(meta);
    setLoadError(null);
    setStep('briefing');
    scrollTopInstant();
  };

  const handleStartTest = async (meta: TestSetMeta) => {
    setLoadingTest(true);
    setLoadError(null);
    try {
      const test = await loadSingleTest(meta.chapterId, meta.id);
      if (!test) throw new Error('Test set not found.');
      setLoadedTest(test);
      setSelectedTestMeta(meta);
      setStep('active');
      scrollTopInstant();
    } catch {
      setLoadError('Unable to load this test set right now. Please try again.');
    } finally {
      setLoadingTest(false);
    }
  };

  const handleViewLatestAnalysis = async (meta: TestSetMeta) => {
    const entry = progressMap[meta.id];
    if (!entry) return;
    setLoadingTest(true);
    setLoadError(null);
    try {
      const test = await loadSingleTest(meta.chapterId, meta.id);
      if (!test) throw new Error('Test set not found.');
      setLoadedTest(test);
      setSelectedTestMeta(meta);
      setActiveAttempt(entry.latest);
      setStep('results');
      scrollTopInstant();
    } catch {
      setLoadError('Unable to open analysis for this test right now.');
    } finally {
      setLoadingTest(false);
    }
  };

  const handleTestComplete = useCallback(
    (attempt: TestAttemptRecord) => {
      const nextMap = mergeAttemptIntoProgress(progressRef.current, attempt);
      progressRef.current = nextMap;
      setProgressMap(nextMap);
      writeLocalProgress(selectedClass, nextMap);
      setActiveAttempt(attempt);
      setStep('results');
      scrollTopInstant();

      // Single compact deduplicated partial-merge Firestore write when test finishes (0 writes during test)
      if (currentUser?.uid) {
        void syncMapToCloud(currentUser.uid, selectedClass, nextMap);
      }
    },
    [currentUser?.uid, scrollTopInstant, selectedClass, syncMapToCloud]
  );

  const handleNextTest = useCallback(() => {
    if (!selectedChapter || !selectedTestMeta) return;
    const idx = selectedChapter.tests.findIndex((t) => t.id === selectedTestMeta.id);
    const nextMeta = idx >= 0 ? selectedChapter.tests[idx + 1] : undefined;
    if (nextMeta) {
      handleOpenBriefing(nextMeta);
    }
  }, [selectedChapter, selectedTestMeta]);

  const hasNextTestInChapter = useMemo(() => {
    if (!selectedChapter || !selectedTestMeta) return false;
    const idx = selectedChapter.tests.findIndex((t) => t.id === selectedTestMeta.id);
    return idx >= 0 && idx < selectedChapter.tests.length - 1;
  }, [selectedChapter, selectedTestMeta]);

  // Active exam view renders standalone for zero distraction
  if (step === 'active' && loadedTest && selectedChapter) {
    return (
      <TestRunner
        test={loadedTest}
        chapterTitle={`Ch ${selectedChapter.number}: ${selectedChapter.shortTitle}`}
        tokens={tokens}
        onComplete={handleTestComplete}
        onExit={() => {
          setStep('tests');
          scrollTopInstant();
        }}
      />
    );
  }

  // Results view with interactive SVG charts + formatted solutions
  if (step === 'results' && loadedTest && activeAttempt && selectedChapter) {
    return (
      <TestResultsView
        test={loadedTest}
        attempt={activeAttempt}
        chapterTitle={`Ch ${selectedChapter.number}`}
        tokens={tokens}
        hasNextTest={hasNextTestInChapter}
        syncStatus={cloudSyncStatus}
        syncError={cloudSyncError}
        onRetrySync={currentUser?.uid ? handleRetryCloudSync : undefined}
        onRetake={() => {
          if (selectedTestMeta) {
            void handleStartTest(selectedTestMeta);
          }
        }}
        onNextTest={hasNextTestInChapter ? handleNextTest : undefined}
        onBackToChapter={() => {
          setActiveAttempt(null);
          setStep('tests');
          scrollTopInstant();
        }}
      />
    );
  }

  const backLabel =
    step === 'subjects'
      ? 'Back to Home'
      : step === 'chapters'
      ? 'All Subjects'
      : step === 'tests'
      ? 'All Chapters'
      : selectedChapter
      ? `Ch ${selectedChapter.number}: ${selectedChapter.shortTitle}`
      : 'Back';

  const handleHeaderBack = () => {
    if (step === 'subjects') {
      onBack();
    } else if (step === 'chapters') {
      setStep('subjects');
      setSelectedSubject(null);
      scrollTopInstant();
    } else if (step === 'tests') {
      setStep('chapters');
      setSelectedChapter(null);
      scrollTopInstant();
    } else if (step === 'briefing') {
      setStep('tests');
      setSelectedTestMeta(null);
      scrollTopInstant();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-14">
      {/* Top Breadcrumb / Back Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleHeaderBack}
          className="inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors hover:brightness-95"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.borderSubtle,
            color: tokens.textSecondary,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono" style={{ color: tokens.textMuted }}>
          {cloudSyncStatus === 'error' ? (
            <button
              type="button"
              onClick={handleRetryCloudSync}
              title={cloudSyncError ?? 'Retry cloud sync'}
              className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Sync paused · Retry</span>
            </button>
          ) : (
            <>
              <Cloud
                className="w-3.5 h-3.5 shrink-0"
                style={{
                  color:
                    cloudSyncStatus === 'synced' || cloudSyncStatus === 'syncing'
                      ? tokens.accentPrimary
                      : tokens.textMuted,
                }}
              />
              <span>
                {cloudSyncStatus === 'synced'
                  ? 'Synced to cloud'
                  : cloudSyncStatus === 'syncing'
                  ? 'Syncing to cloud…'
                  : 'Saved locally · Sign in to sync devices'}
              </span>
            </>
          )}
        </div>
      </div>

      {loadError && (
        <div
          className="rounded-2xl border px-4 py-3 flex items-center gap-2.5 text-sm"
          style={{
            backgroundColor: 'rgba(224, 108, 117, 0.1)',
            borderColor: 'rgba(224, 108, 117, 0.4)',
            color: '#d14d58',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STEP 1: CHOOSE SUBJECT */}
        {step === 'subjects' && (
          <motion.div
            key="view-subjects"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <header className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest" style={{ color: tokens.accentPrimary }}>
                <Trophy className="w-3.5 h-3.5" />
                <span>Athenaeum Test Series · Class {selectedClass}th</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                Choose a Subject
              </h1>
              <p className="text-sm sm:text-base font-body max-w-2xl leading-relaxed" style={{ color: tokens.textSecondary }}>
                {selectedClass === '9'
                  ? `Begin with NCERT Ganita Manjari Part 1 — 48 timed 1-hour mock tests with detailed timing charts and verified solutions, ${userName || 'Scholar'}.`
                  : 'Curated Class 11 timed mock test series are currently being prepared. Switch to Class 9th in Settings to explore Mathematics right away.'}
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {subjects.map((subject) => {
                const isLive = subject.available;
                return (
                  <motion.button
                    key={subject.id}
                    type="button"
                    disabled={!isLive}
                    onClick={() => handleOpenSubject(subject)}
                    whileHover={isLive ? { y: -3 } : undefined}
                    whileTap={isLive ? { scale: 0.99 } : undefined}
                    className={`text-left rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                      isLive ? 'cursor-pointer shadow-xs hover:shadow-md' : 'cursor-not-allowed opacity-70'
                    }`}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: isLive ? tokens.accentPrimary : tokens.borderSubtle,
                      boxShadow: isLive ? `0 0 0 1px ${tokens.ringColor}` : 'none',
                    }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-12 h-12 rounded-xl border flex items-center justify-center"
                          style={{
                            backgroundColor: isLive ? tokens.accentSoftBg : tokens.canvas,
                            borderColor: isLive ? tokens.borderStrong : tokens.borderSubtle,
                            color: isLive ? tokens.accentPrimary : tokens.textMuted,
                          }}
                        >
                          {isLive ? <BookOpen className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                        </div>

                        <span
                          className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md border"
                          style={
                            isLive
                              ? {
                                  backgroundColor: tokens.accentSoftBg,
                                  borderColor: tokens.borderStrong,
                                  color: tokens.accentPrimary,
                                }
                              : {
                                  backgroundColor: tokens.canvas,
                                  borderColor: tokens.borderSubtle,
                                  color: tokens.textMuted,
                                }
                          }
                        >
                          {isLive ? `${subject.chapterCount} Chapters · ${subject.testCount} Tests` : 'Coming Soon'}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                          {subject.name}
                        </h2>
                        {subject.bookLabel && (
                          <div className="text-xs font-mono mt-0.5" style={{ color: tokens.accentPrimary }}>
                            {subject.bookLabel}
                          </div>
                        )}
                        <p className="text-xs sm:text-sm font-body leading-relaxed mt-2" style={{ color: tokens.textSecondary }}>
                          {subject.description}
                        </p>
                      </div>
                    </div>

                    {isLive ? (
                      <div className="mt-6 space-y-3">
                        {/* Subtle Overall Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                            <span>
                              {overallMathsSummary.attemptedTests}/{overallMathsSummary.totalTests} tests completed
                            </span>
                            {overallMathsSummary.attemptedTests > 0 && (
                              <span style={{ color: tokens.accentPrimary }}>
                                Avg best: {overallMathsSummary.avgBestScore}%
                              </span>
                            )}
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: tokens.canvas }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.round(
                                  (overallMathsSummary.attemptedTests /
                                    Math.max(1, overallMathsSummary.totalTests)) *
                                    100
                                )}%`,
                                backgroundColor: tokens.accentPrimary,
                              }}
                            />
                          </div>
                        </div>

                        <div
                          className="pt-3 border-t flex items-center justify-between text-xs font-semibold"
                          style={{ borderColor: tokens.borderSubtle, color: tokens.accentPrimary }}
                        >
                          <span>Explore chapters</span>
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    ) : (
                      <div
                        className="mt-6 pt-3 border-t text-xs font-mono"
                        style={{ borderColor: tokens.borderSubtle, color: tokens.textMuted }}
                      >
                        In preparation · Launching soon
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* STEP 2: CHOOSE CHAPTER */}
        {step === 'chapters' && selectedSubject && (
          <motion.div
            key="view-chapters"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <header className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest" style={{ color: tokens.accentPrimary }}>
                <Layers className="w-3.5 h-3.5" />
                <span>Class {selectedClass}th · {selectedSubject.name} · {selectedSubject.bookLabel}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                Choose a Chapter
              </h1>
              <p className="text-sm sm:text-base font-body max-w-2xl" style={{ color: tokens.textSecondary }}>
                Every chapter includes 6 curated sets: 2 Easy, 2 Moderate, and 2 Hard — each timed at 1 hour with 20 verified MCQs.
              </p>
            </header>

            {/* Quick Overall Strip */}
            <div
              className="rounded-2xl border px-5 py-4 grid grid-cols-3 gap-4 text-center sm:text-left"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
            >
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: tokens.textMuted }}>
                  Completed
                </div>
                <div className="text-2xl font-serif font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
                  {overallMathsSummary.attemptedTests}
                  <span className="text-sm font-normal" style={{ color: tokens.textMuted }}>
                    /{overallMathsSummary.totalTests}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: tokens.textMuted }}>
                  Avg Best Score
                </div>
                <div className="text-2xl font-serif font-bold tabular-nums" style={{ color: tokens.accentPrimary }}>
                  {overallMathsSummary.attemptedTests > 0 ? `${overallMathsSummary.avgBestScore}%` : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: tokens.textMuted }}>
                  Mastered (85%+)
                </div>
                <div className="text-2xl font-serif font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {overallMathsSummary.masteredTests}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CLASS9_MATHS_CHAPTERS.map((chapter) => {
                const summary = computeChapterTestSummary(
                  chapter.tests.map((t) => t.id),
                  progressMap
                );
                const pct = Math.round((summary.attemptedTests / Math.max(1, summary.totalTests)) * 100);
                return (
                  <motion.button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleOpenChapter(chapter)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    className="text-left rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition-shadow hover:shadow-md cursor-pointer"
                    style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border"
                          style={{
                            backgroundColor: tokens.accentSoftBg,
                            borderColor: tokens.borderSubtle,
                            color: tokens.accentPrimary,
                          }}
                        >
                          Chapter {chapter.number}
                        </span>
                        <span className="text-xs font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                          {summary.attemptedTests}/{summary.totalTests} done
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg sm:text-xl font-serif font-bold leading-snug" style={{ color: tokens.textPrimary }}>
                          {chapter.title}
                        </h2>
                        <p className="text-xs font-body leading-relaxed mt-1.5" style={{ color: tokens.textSecondary }}>
                          {chapter.focusAreas}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: tokens.canvas }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: tokens.accentPrimary }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                          {summary.attemptedTests > 0
                            ? `Best avg: ${summary.avgBestScore}%`
                            : '2 Easy · 2 Moderate · 2 Hard'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold" style={{ color: tokens.accentPrimary }}>
                          Open tests
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* STEP 3: CHOOSE TEST SET (Grouped Easy / Moderate / Hard) */}
        {step === 'tests' && selectedChapter && (
          <motion.div
            key="view-tests"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <header className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-widest" style={{ color: tokens.accentPrimary }}>
                Chapter {selectedChapter.number} · {selectedChapter.bookTag}
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                {selectedChapter.title}
              </h1>
              <p className="text-sm font-body max-w-2xl" style={{ color: tokens.textSecondary }}>
                {selectedChapter.focusAreas}
              </p>
            </header>

            {(['easy', 'moderate', 'hard'] as TestDifficulty[]).map((tier) => {
              const tierTests = selectedChapter.tests.filter((t) => t.difficulty === tier);
              const meta = DIFFICULTY_META[tier];
              return (
                <section key={tier} className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border"
                        style={{ backgroundColor: meta.bg, borderColor: meta.border, color: meta.color }}
                      >
                        {meta.label} Tier
                      </span>
                      <span className="text-xs font-body" style={{ color: tokens.textMuted }}>
                        {meta.tagline}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tierTests.map((testMeta) => {
                      const entry = progressMap[testMeta.id];
                      const draftExists = hasSavedDraft(testMeta.id);

                      return (
                        <div
                          key={testMeta.id}
                          className="rounded-2xl border p-5 flex flex-col justify-between gap-4 shadow-xs"
                          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-mono font-bold" style={{ color: tokens.accentPrimary }}>
                                {testMeta.setLabel}
                              </span>
                              <div className="flex items-center gap-1.5 text-[11px] font-mono" style={{ color: tokens.textMuted }}>
                                <Clock className="w-3.5 h-3.5" />
                                <span>60 min · {testMeta.questionCount} MCQs</span>
                              </div>
                            </div>

                            <div>
                              <h3 className="text-lg font-serif font-bold leading-snug" style={{ color: tokens.textPrimary }}>
                                {testMeta.title}
                              </h3>
                              <p className="text-xs font-body mt-1 leading-relaxed" style={{ color: tokens.textSecondary }}>
                                {testMeta.subtitle}
                              </p>
                            </div>

                            {entry ? (
                              <div
                                className="rounded-xl border px-3 py-2 flex items-center justify-between text-xs font-mono tabular-nums"
                                style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}
                              >
                                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Best: {entry.bestScore}%
                                </span>
                                <span style={{ color: tokens.textMuted }}>
                                  {formatShortDuration(entry.bestTimeSec)} · {entry.attemptsCount}{' '}
                                  {entry.attemptsCount === 1 ? 'attempt' : 'attempts'}
                                </span>
                              </div>
                            ) : draftExists ? (
                              <div
                                className="rounded-xl border px-3 py-2 text-xs font-mono"
                                style={{
                                  backgroundColor: 'rgba(217, 119, 6, 0.09)',
                                  borderColor: 'rgba(217, 119, 6, 0.35)',
                                  color: '#b45309',
                                }}
                              >
                                Unfinished draft saved on this device
                              </div>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: tokens.borderSubtle }}>
                            <button
                              type="button"
                              onClick={() => handleOpenBriefing(testMeta)}
                              disabled={loadingTest}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
                              style={{ backgroundColor: tokens.accentPrimary }}
                            >
                              {entry ? (
                                <>
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>{draftExists ? 'Resume' : 'Retake Test'}</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>{draftExists ? 'Resume Draft' : 'Start Test'}</span>
                                </>
                              )}
                            </button>

                            {entry && (
                              <button
                                type="button"
                                onClick={() => void handleViewLatestAnalysis(testMeta)}
                                disabled={loadingTest}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors hover:brightness-95"
                                style={{
                                  backgroundColor: tokens.canvas,
                                  borderColor: tokens.borderStrong,
                                  color: tokens.textPrimary,
                                }}
                              >
                                <BarChart3 className="w-3.5 h-3.5" />
                                <span>Analysis</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </motion.div>
        )}

        {/* STEP 4: BRIEFING & START */}
        {step === 'briefing' && selectedChapter && selectedTestMeta && (
          <motion.div
            key="view-briefing"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <div
              className="rounded-3xl border p-6 sm:p-9 shadow-xs space-y-6"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border"
                    style={{
                      backgroundColor: DIFFICULTY_META[selectedTestMeta.difficulty].bg,
                      borderColor: DIFFICULTY_META[selectedTestMeta.difficulty].border,
                      color: DIFFICULTY_META[selectedTestMeta.difficulty].color,
                    }}
                  >
                    {DIFFICULTY_META[selectedTestMeta.difficulty].label}
                  </span>
                  <span className="text-xs font-mono" style={{ color: tokens.textMuted }}>
                    Chapter {selectedChapter.number} · {selectedTestMeta.setLabel}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                  {selectedTestMeta.title}
                </h1>
                <p className="text-sm font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
                  {selectedTestMeta.subtitle}
                </p>
              </div>

              {/* Key specs */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Duration', value: '60 Min' },
                  { label: 'Questions', value: `${selectedTestMeta.questionCount} MCQs` },
                  { label: 'Negative Mark', value: 'None' },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border p-3.5 text-center"
                    style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}
                  >
                    <div className="text-lg font-serif font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
                      {spec.value}
                    </div>
                    <div className="text-[11px] font-mono mt-0.5" style={{ color: tokens.textMuted }}>
                      {spec.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Calm Guidelines */}
              <div className="space-y-2.5 text-sm font-body" style={{ color: tokens.textSecondary }}>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: tokens.accentPrimary }} />
                  <span>
                    A calm 1-hour countdown begins immediately and auto-submits when time runs out. Your in-progress draft is safely backed up on this device.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: tokens.accentPrimary }} />
                  <span>
                    After submission, view your complete score, accuracy, per-question timing charts, and step-by-step verified explanations.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Keyboard className="w-4 h-4 shrink-0 mt-0.5" style={{ color: tokens.accentPrimary }} />
                  <span>
                    On desktop, press <strong className="font-mono">A–D</strong> to answer, <strong className="font-mono">← / →</strong> to move, and <strong className="font-mono">M</strong> to mark for review.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Flame className="w-4 h-4 shrink-0 mt-0.5" style={{ color: tokens.accentPrimary }} />
                  <span>
                    Take a slow breath before starting — accuracy grows from calm focus.
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleStartTest(selectedTestMeta)}
                  disabled={loadingTest}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.99] disabled:opacity-65"
                  style={{ backgroundColor: tokens.accentPrimary }}
                >
                  {loadingTest ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Preparing test...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{hasSavedDraft(selectedTestMeta.id) ? 'Resume Saved Test' : 'Begin 1-Hour Test'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
