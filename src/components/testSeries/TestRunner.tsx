import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid2x2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  X,
  Send,
} from 'lucide-react';
import type { ColorTokens } from '../../types/theme';
import type { ActiveTestDraft, TestAttemptRecord, TestSet } from '../../types/testSeries';
import {
  buildAttemptRecord,
  createInitialDraft,
  formatTimerClock,
  isDraftValidForTest,
} from '../../utils/testSeriesLogic';
import { MathText } from './MathText';
import { useBackStep } from '../../contexts/BackNavigationContext';

interface TestRunnerProps {
  test: TestSet;
  chapterTitle: string;
  tokens: ColorTokens;
  onComplete: (attempt: TestAttemptRecord) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const TestRunner: React.FC<TestRunnerProps> = ({
  test,
  chapterTitle,
  tokens,
  onComplete,
  onExit,
}) => {
  const draftKey = `athenaeum_test_draft_${test.id}`;
  const totalQuestions = test.questions.length;

  // Load any valid in-progress draft once on mount
  const initialSavedDraft = useMemo<ActiveTestDraft | null>(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (isDraftValidForTest(parsed, test) && parsed.elapsedSec < test.durationSeconds) {
        return parsed;
      }
    } catch {
      // ignore corrupted draft
    }
    return null;
  }, [draftKey, test]);

  const [showResumeBanner, setShowResumeBanner] = useState<boolean>(
    () => Boolean(initialSavedDraft && initialSavedDraft.elapsedSec > 5)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(
    () => Math.min(totalQuestions - 1, Math.max(0, initialSavedDraft?.currentIndex ?? 0))
  );
  const [answers, setAnswers] = useState<Array<number | null>>(
    () => initialSavedDraft?.answers ?? Array<number | null>(totalQuestions).fill(null)
  );
  const [marked, setMarked] = useState<boolean[]>(
    () => initialSavedDraft?.marked ?? Array<boolean>(totalQuestions).fill(false)
  );
  const [elapsedSec, setElapsedSec] = useState<number>(() => initialSavedDraft?.elapsedSec ?? 0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [showPaletteDrawer, setShowPaletteDrawer] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Refs for zero-glitch timing (avoids re-rendering heavy lists or stale closures)
  const timeSpentRef = useRef<number[]>(
    initialSavedDraft?.timeSpentSec
      ? [...initialSavedDraft.timeSpentSec]
      : Array<number>(totalQuestions).fill(0)
  );
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const elapsedRef = useRef(elapsedSec);
  elapsedRef.current = elapsedSec;
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const markedRef = useRef(marked);
  markedRef.current = marked;
  const submittedRef = useRef(false);
  const startedAtMsRef = useRef(initialSavedDraft?.startedAtMs ?? Date.now());
  const draftSaveCounterRef = useRef(0);

  const persistDraft = useCallback(() => {
    if (submittedRef.current) return;
    try {
      const draft: ActiveTestDraft = {
        testId: test.id,
        startedAtMs: startedAtMsRef.current,
        elapsedSec: elapsedRef.current,
        currentIndex: currentIndexRef.current,
        answers: answersRef.current,
        marked: markedRef.current,
        timeSpentSec: timeSpentRef.current,
        updatedAtMs: Date.now(),
      };
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [draftKey, test.id]);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  }, [draftKey]);

  const finalizeSubmit = useCallback(
    (autoSubmitted: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      clearDraft();
      const record = buildAttemptRecord({
        test,
        answers: answersRef.current,
        marked: markedRef.current,
        timeSpentSec: timeSpentRef.current,
        totalTimeSec: elapsedRef.current,
        autoSubmitted,
      });
      onComplete(record);
    },
    [clearDraft, onComplete, test]
  );

  // One-second calm exam clock with auto-submit and periodic localStorage backup
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (submittedRef.current) return;
      const idx = currentIndexRef.current;
      timeSpentRef.current[idx] = (timeSpentRef.current[idx] ?? 0) + 1;
      const nextElapsed = elapsedRef.current + 1;
      elapsedRef.current = nextElapsed;
      setElapsedSec(nextElapsed);

      draftSaveCounterRef.current += 1;
      if (draftSaveCounterRef.current >= 5) {
        draftSaveCounterRef.current = 0;
        persistDraft();
      }

      if (nextElapsed >= test.durationSeconds) {
        window.clearInterval(interval);
        finalizeSubmit(true);
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      persistDraft();
    };
  }, [finalizeSubmit, persistDraft, test.durationSeconds]);

  // Back navigation hooks for modals/drawers and safe exit
  useBackStep(showPaletteDrawer ? 'test-palette' : null, () => setShowPaletteDrawer(false), 'palette');
  useBackStep(showSubmitModal ? 'test-submit' : null, () => setShowSubmitModal(false), 'submit');
  useBackStep(showExitModal ? 'test-exit' : null, () => setShowExitModal(false), 'exit');

  const navigateTo = useCallback(
    (targetIdx: number) => {
      const clamped = Math.min(totalQuestions - 1, Math.max(0, targetIdx));
      if (clamped === currentIndexRef.current) return;
      setSlideDir(clamped > currentIndexRef.current ? 1 : -1);
      setCurrentIndex(clamped);
      currentIndexRef.current = clamped;
      persistDraft();
      // Gently scroll question area back into view if user scrolled down on mobile
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [persistDraft, totalQuestions]
  );

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      setAnswers((prev) => {
        const next = [...prev];
        next[currentIndexRef.current] = optIndex;
        answersRef.current = next;
        return next;
      });
      setTimeout(persistDraft, 0);
    },
    [persistDraft]
  );

  const handleClearResponse = useCallback(() => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndexRef.current] = null;
      answersRef.current = next;
      return next;
    });
    setTimeout(persistDraft, 0);
  }, [persistDraft]);

  const handleToggleMark = useCallback(() => {
    setMarked((prev) => {
      const next = [...prev];
      next[currentIndexRef.current] = !next[currentIndexRef.current];
      markedRef.current = next;
      return next;
    });
    setTimeout(persistDraft, 0);
  }, [persistDraft]);

  const handleStartFresh = () => {
    const fresh = createInitialDraft(test);
    startedAtMsRef.current = fresh.startedAtMs;
    timeSpentRef.current = fresh.timeSpentSec;
    elapsedRef.current = 0;
    currentIndexRef.current = 0;
    answersRef.current = fresh.answers;
    markedRef.current = fresh.marked;
    setElapsedSec(0);
    setCurrentIndex(0);
    setAnswers(fresh.answers);
    setMarked(fresh.marked);
    setShowResumeBanner(false);
    clearDraft();
  };

  // Keyboard shortcuts (ignored when modals are open or input focused)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal || showExitModal) {
        if (e.key === 'Escape') {
          setShowSubmitModal(false);
          setShowExitModal(false);
        }
        return;
      }
      if (showPaletteDrawer && e.key === 'Escape') {
        setShowPaletteDrawer(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (key === 'arrowright') {
        e.preventDefault();
        navigateTo(currentIndexRef.current + 1);
      } else if (key === 'arrowleft') {
        e.preventDefault();
        navigateTo(currentIndexRef.current - 1);
      } else if (key === 'm') {
        e.preventDefault();
        handleToggleMark();
      } else if (key === 'a' || key === '1') {
        handleSelectOption(0);
      } else if (key === 'b' || key === '2') {
        handleSelectOption(1);
      } else if (key === 'c' || key === '3') {
        handleSelectOption(2);
      } else if (key === 'd' || key === '4') {
        handleSelectOption(3);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectOption, handleToggleMark, navigateTo, showExitModal, showPaletteDrawer, showSubmitModal]);

  const counts = useMemo(() => {
    let answeredCount = 0;
    let markedCount = 0;
    let answeredMarkedCount = 0;
    for (let i = 0; i < totalQuestions; i++) {
      const hasAns = answers[i] !== null;
      const isMk = marked[i];
      if (hasAns) answeredCount += 1;
      if (isMk) markedCount += 1;
      if (hasAns && isMk) answeredMarkedCount += 1;
    }
    return {
      answeredCount,
      markedCount,
      answeredMarkedCount,
      unansweredCount: totalQuestions - answeredCount,
    };
  }, [answers, marked, totalQuestions]);

  const remainingSec = Math.max(0, test.durationSeconds - elapsedSec);
  const progressPct = Math.round((counts.answeredCount / Math.max(1, totalQuestions)) * 100);
  const isCriticalTime = remainingSec < 120;
  const isWarningTime = remainingSec >= 120 && remainingSec < 600;
  const activeQuestion = test.questions[currentIndex];
  const selectedOpt = answers[currentIndex];
  const isMarked = marked[currentIndex];

  const timerTone = isCriticalTime
    ? { bg: 'rgba(224, 108, 117, 0.14)', border: 'rgba(224, 108, 117, 0.45)', text: '#d14d58' }
    : isWarningTime
    ? { bg: 'rgba(217, 119, 6, 0.12)', border: 'rgba(217, 119, 6, 0.4)', text: '#b45309' }
    : { bg: tokens.accentSoftBg, border: tokens.borderStrong, text: tokens.accentPrimary };

  const renderPaletteGrid = (closeOnPick = false) => (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {test.questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAns = answers[idx] !== null;
          const isMk = marked[idx];

          let bg = tokens.canvas;
          let border = tokens.borderSubtle;
          let color = tokens.textSecondary;

          if (isAns && isMk) {
            bg = 'rgba(139, 92, 246, 0.18)';
            border = 'rgba(139, 92, 246, 0.65)';
            color = '#7c3aed';
          } else if (isMk) {
            bg = 'rgba(217, 119, 6, 0.16)';
            border = 'rgba(217, 119, 6, 0.6)';
            color = '#b45309';
          } else if (isAns) {
            bg = 'rgba(16, 185, 129, 0.16)';
            border = 'rgba(16, 185, 129, 0.55)';
            color = '#059669';
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                navigateTo(idx);
                if (closeOnPick) setShowPaletteDrawer(false);
              }}
              aria-label={`Question ${idx + 1}${isAns ? ', answered' : ''}${isMk ? ', marked for review' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative h-10 rounded-xl border text-xs font-mono font-bold tabular-nums transition-transform active:scale-95 focus:outline-none"
              style={{
                backgroundColor: bg,
                borderColor: isCurrent ? tokens.accentPrimary : border,
                color,
                boxShadow: isCurrent ? `0 0 0 2px ${tokens.ringColor}` : 'none',
              }}
            >
              {idx + 1}
              {isMk && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white dark:border-zinc-900"
                  style={{ backgroundColor: isAns ? '#7c3aed' : '#d97706' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="pt-3 border-t grid grid-cols-2 gap-y-2 gap-x-3 text-[11px] font-body" style={{ borderColor: tokens.borderSubtle, color: tokens.textSecondary }}>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border" style={{ backgroundColor: 'rgba(16, 185, 129, 0.16)', borderColor: 'rgba(16, 185, 129, 0.55)' }} />
          <span>Answered ({counts.answeredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border" style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }} />
          <span>Unanswered ({counts.unansweredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border" style={{ backgroundColor: 'rgba(217, 119, 6, 0.16)', borderColor: 'rgba(217, 119, 6, 0.6)' }} />
          <span>Marked ({counts.markedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border" style={{ backgroundColor: 'rgba(139, 92, 246, 0.18)', borderColor: 'rgba(139, 92, 246, 0.65)' }} />
          <span>Saved + Marked ({counts.answeredMarkedCount})</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setShowPaletteDrawer(false);
          setShowSubmitModal(true);
        }}
        className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-95 active:scale-[0.99]"
        style={{ backgroundColor: tokens.accentPrimary }}
      >
        <Send className="w-4 h-4" />
        <span>Finish &amp; Submit</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-5">
      {/* Sticky Calm Exam Header */}
      <div
        className="sticky top-[68px] z-20 rounded-2xl border backdrop-blur-md shadow-xs overflow-hidden"
        style={{
          backgroundColor: `${tokens.surface}ee`,
          borderColor: tokens.borderStrong,
        }}
      >
        <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          {/* Left: Exit + Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="p-2 rounded-xl border transition-colors hover:brightness-95 shrink-0"
              style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle, color: tokens.textSecondary }}
              aria-label="Leave test"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wider truncate" style={{ color: tokens.textMuted }}>
                <span className="hidden sm:inline">{chapterTitle} · </span>
                {test.setLabel}
              </div>
              <div className="text-sm font-serif font-bold truncate" style={{ color: tokens.textPrimary }}>
                {test.title}
              </div>
            </div>
          </div>

          {/* Right: Timer + Palette toggle + Submit */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs sm:text-sm font-bold tabular-nums"
              style={{
                backgroundColor: timerTone.bg,
                borderColor: timerTone.border,
                color: timerTone.text,
              }}
              aria-live="off"
              aria-label={`Time remaining ${formatTimerClock(remainingSec)}`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{formatTimerClock(remainingSec)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowPaletteDrawer(true)}
              className="lg:hidden p-2 rounded-xl border transition-colors active:scale-95"
              style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle, color: tokens.textPrimary }}
              aria-label="Open question navigator"
            >
              <Grid2x2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.98]"
              style={{ backgroundColor: tokens.accentPrimary }}
            >
              <span>Submit</span>
            </button>
          </div>
        </div>

        {/* Thin quiet progress line */}
        <div className="h-1 w-full" style={{ backgroundColor: tokens.canvas }}>
          <motion.div
            className="h-full"
            style={{ backgroundColor: tokens.accentPrimary }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Optional Resume Draft Banner */}
      <AnimatePresence>
        {showResumeBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
            style={{ backgroundColor: tokens.accentSoftBg, borderColor: tokens.borderStrong }}
          >
            <span className="font-body" style={{ color: tokens.textPrimary }}>
              Resumed your saved draft from question {currentIndex + 1} with{' '}
              <strong className="font-mono tabular-nums">{formatTimerClock(remainingSec)}</strong> remaining.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartFresh}
                className="px-3 py-1 rounded-lg border font-medium transition-opacity hover:opacity-80"
                style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle, color: tokens.textSecondary }}
              >
                Start Fresh
              </button>
              <button
                type="button"
                onClick={() => setShowResumeBanner(false)}
                className="px-3 py-1 rounded-lg font-medium text-white"
                style={{ backgroundColor: tokens.accentPrimary }}
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 space-y-4">
          <div
            className="rounded-2xl border overflow-hidden shadow-xs"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
          >
            {/* Question meta header */}
            <div
              className="px-5 sm:px-7 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
              style={{ borderColor: tokens.borderSubtle }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="text-xs font-mono font-bold tabular-nums px-2.5 py-1 rounded-lg border"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderStrong,
                    color: tokens.textPrimary,
                  }}
                >
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                {activeQuestion.topic && (
                  <span className="text-xs font-body hidden sm:inline" style={{ color: tokens.textMuted }}>
                    {activeQuestion.topic}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleToggleMark}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-colors"
                style={{
                  backgroundColor: isMarked ? 'rgba(217, 119, 6, 0.14)' : tokens.canvas,
                  borderColor: isMarked ? 'rgba(217, 119, 6, 0.55)' : tokens.borderSubtle,
                  color: isMarked ? '#b45309' : tokens.textSecondary,
                }}
                aria-pressed={isMarked}
              >
                <Flag className={`w-3.5 h-3.5 ${isMarked ? 'fill-current' : ''}`} />
                <span>{isMarked ? 'Marked' : 'Mark for Review'}</span>
              </button>
            </div>

            {/* Animated Question Body */}
            <div className="p-5 sm:p-7 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeQuestion.id}
                  initial={{ opacity: 0, x: slideDir * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDir * -18 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="space-y-6"
                >
                  <p
                    className="text-lg sm:text-[21px] font-serif leading-relaxed font-medium lining-nums tabular-nums"
                    style={{ color: tokens.textPrimary }}
                  >
                    <MathText text={activeQuestion.question} />
                  </p>

                  {/* 4 MCQ Options */}
                  <div className="space-y-3" role="radiogroup" aria-label={`Options for question ${currentIndex + 1}`}>
                    {activeQuestion.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectOption(optIdx)}
                          className="w-full text-left rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3.5 transition-all duration-150 active:scale-[0.995] focus:outline-none"
                          style={{
                            backgroundColor: isSelected ? tokens.accentSoftBg : tokens.canvas,
                            borderColor: isSelected ? tokens.accentPrimary : tokens.borderSubtle,
                            boxShadow: isSelected ? `0 0 0 1px ${tokens.accentPrimary}` : 'none',
                          }}
                        >
                          <span
                            className="w-7 h-7 rounded-lg border shrink-0 flex items-center justify-center text-xs font-mono font-bold transition-colors mt-0.5"
                            style={{
                              backgroundColor: isSelected ? tokens.accentPrimary : tokens.surface,
                              borderColor: isSelected ? tokens.accentPrimary : tokens.borderStrong,
                              color: isSelected ? '#ffffff' : tokens.textSecondary,
                            }}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span
                            className="text-sm sm:text-base font-body leading-snug pt-0.5 flex-1"
                            style={{ color: tokens.textPrimary }}
                          >
                            <MathText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Controls */}
            <div
              className="px-5 sm:px-7 py-4 border-t flex flex-wrap items-center justify-between gap-3"
              style={{ backgroundColor: `${tokens.canvas}80`, borderColor: tokens.borderSubtle }}
            >
              <button
                type="button"
                onClick={handleClearResponse}
                disabled={selectedOpt === null}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-opacity disabled:opacity-40"
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.borderSubtle,
                  color: tokens.textSecondary,
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-opacity disabled:opacity-40"
                  style={{
                    backgroundColor: tokens.surface,
                    borderColor: tokens.borderStrong,
                    color: tokens.textPrimary,
                  }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() => navigateTo(currentIndex + 1)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.98]"
                    style={{ backgroundColor: tokens.accentPrimary }}
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.98]"
                    style={{ backgroundColor: tokens.accentPrimary }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Review &amp; Submit</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Subtle keyboard hint (desktop only) */}
          <p className="hidden lg:block text-center text-[11px] font-mono" style={{ color: tokens.textMuted }}>
            Keys: A–D select option · ← / → navigate · M mark for review
          </p>
        </div>

        {/* Sticky Desktop Question Navigator */}
        <aside
          className="hidden lg:block lg:col-span-4 sticky top-[148px] rounded-2xl border p-5 shadow-xs"
          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-serif font-bold" style={{ color: tokens.textPrimary }}>
              Question Navigator
            </h3>
            <span className="text-xs font-mono tabular-nums" style={{ color: tokens.textMuted }}>
              {counts.answeredCount}/{totalQuestions} done
            </span>
          </div>
          {renderPaletteGrid(false)}
        </aside>
      </div>

      {/* Mobile Palette Slide-Over Drawer */}
      <AnimatePresence>
        {showPaletteDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/45 backdrop-blur-[2px]"
            onClick={() => setShowPaletteDrawer(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[86%] max-w-xs h-full border-l p-5 overflow-y-auto shadow-xl flex flex-col justify-between"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
            >
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b" style={{ borderColor: tokens.borderSubtle }}>
                  <div>
                    <h3 className="text-base font-serif font-bold" style={{ color: tokens.textPrimary }}>
                      Question Navigator
                    </h3>
                    <span className="text-xs font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                      {counts.answeredCount}/{totalQuestions} answered
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPaletteDrawer(false)}
                    className="p-2 rounded-xl border"
                    style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle, color: tokens.textSecondary }}
                    aria-label="Close question navigator"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderPaletteGrid(true)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setShowSubmitModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border p-6 shadow-xl space-y-5"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="submit-test-title"
            >
              <div>
                <h3 id="submit-test-title" className="text-xl font-serif font-bold" style={{ color: tokens.textPrimary }}>
                  Submit {test.setLabel}?
                </h3>
                <p className="text-sm font-body mt-1" style={{ color: tokens.textSecondary }}>
                  You still have <strong className="font-mono tabular-nums">{formatTimerClock(remainingSec)}</strong> left on the clock.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border p-3" style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}>
                  <div className="text-xl font-serif font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {counts.answeredCount}
                  </div>
                  <div className="text-[11px] font-mono" style={{ color: tokens.textMuted }}>
                    Answered
                  </div>
                </div>
                <div className="rounded-xl border p-3" style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}>
                  <div className="text-xl font-serif font-bold tabular-nums text-amber-600 dark:text-amber-400">
                    {counts.markedCount}
                  </div>
                  <div className="text-[11px] font-mono" style={{ color: tokens.textMuted }}>
                    Marked
                  </div>
                </div>
                <div className="rounded-xl border p-3" style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}>
                  <div className="text-xl font-serif font-bold tabular-nums" style={{ color: tokens.textSecondary }}>
                    {counts.unansweredCount}
                  </div>
                  <div className="text-[11px] font-mono" style={{ color: tokens.textMuted }}>
                    Skipped
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl border text-sm font-medium"
                  style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle, color: tokens.textPrimary }}
                >
                  Keep Working
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSubmitModal(false);
                    finalizeSubmit(false);
                  }}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: tokens.accentPrimary }}
                >
                  Submit &amp; View Analysis
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safe Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setShowExitModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border p-6 shadow-xl space-y-4"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-test-title"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h3 id="exit-test-title" className="text-lg font-serif font-bold" style={{ color: tokens.textPrimary }}>
                    Pause &amp; exit this test?
                  </h3>
                  <p className="text-sm font-body mt-1" style={{ color: tokens.textSecondary }}>
                    Your progress is safely saved on this device, so you can resume right where you left off.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitModal(false)}
                  className="px-4 py-2 rounded-xl border text-sm font-medium"
                  style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle, color: tokens.textPrimary }}
                >
                  Resume Test
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistDraft();
                    setShowExitModal(false);
                    onExit();
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ backgroundColor: tokens.accentPrimary }}
                >
                  Save &amp; Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
