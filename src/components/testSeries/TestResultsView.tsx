import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  MinusCircle,
  RotateCcw,
  Target,
  XCircle,
  Zap,
  ChevronRight,
  Hourglass,
} from 'lucide-react';
import type { ColorTokens } from '../../types/theme';
import type { TestAttemptRecord, TestSet } from '../../types/testSeries';
import { analyzeAttempt, formatShortDuration } from '../../utils/testSeriesLogic';
import { MathText } from './MathText';
import { TestAnalyticsCharts } from './TestAnalyticsCharts';

interface TestResultsViewProps {
  test: TestSet;
  attempt: TestAttemptRecord;
  chapterTitle: string;
  tokens: ColorTokens;
  hasNextTest: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  syncError?: string | null;
  onRetrySync?: () => void;
  onRetake: () => void;
  onNextTest?: () => void;
  onBackToChapter: () => void;
}

type SolutionFilter = 'all' | 'wrong' | 'correct' | 'skipped' | 'marked';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const TestResultsView: React.FC<TestResultsViewProps> = ({
  test,
  attempt,
  chapterTitle,
  tokens,
  hasNextTest,
  syncStatus,
  syncError,
  onRetrySync,
  onRetake,
  onNextTest,
  onBackToChapter,
}) => {
  const [filter, setFilter] = useState<SolutionFilter>('all');
  const solutionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const analysis = useMemo(() => analyzeAttempt(test, attempt), [test, attempt]);

  const markedCount = useMemo(
    () => analysis.perQuestion.filter((q) => q.marked).length,
    [analysis.perQuestion]
  );

  const filteredQuestions = useMemo(() => {
    return analysis.perQuestion.filter((pq) => {
      if (filter === 'all') return true;
      if (filter === 'marked') return pq.marked;
      return pq.status === filter;
    });
  }, [analysis.perQuestion, filter]);

  const handleJumpToQuestion = (qIndex: number) => {
    if (filter !== 'all') setFilter('all');
    window.setTimeout(() => {
      const el = solutionRefs.current[qIndex];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const difficultyLabel =
    test.difficulty === 'easy' ? 'Easy' : test.difficulty === 'moderate' ? 'Moderate' : 'Hard';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-14">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToChapter}
          className="inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-xl border transition-colors hover:brightness-95"
          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle, color: tokens.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {chapterTitle}</span>
        </button>

        <span className="text-xs font-mono inline-flex items-center gap-1.5" style={{ color: tokens.textMuted }}>
          <span>{test.setLabel} · {difficultyLabel}</span>
          {syncStatus === 'synced' && <span>· Saved to cloud</span>}
          {syncStatus === 'syncing' && <span>· Syncing to cloud…</span>}
          {syncStatus === 'local' && <span>· Saved on this device</span>}
          {syncStatus === 'error' && (
            onRetrySync ? (
              <button
                type="button"
                onClick={onRetrySync}
                title={syncError ?? 'Retry saving to cloud'}
                className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                · Saved locally · Retry sync
              </button>
            ) : (
              <span title={syncError ?? undefined} className="text-amber-600 dark:text-amber-400">
                · Saved locally
              </span>
            )
          )}
        </span>
      </div>

      {/* Verdict Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-3xl border p-6 sm:p-8 shadow-xs"
        style={{ backgroundColor: tokens.surface, borderColor: tokens.borderStrong }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest" style={{ color: tokens.accentPrimary }}>
              <Award className="w-4 h-4" />
              <span>{attempt.autoSubmitted ? 'Time Completed · Auto-Submitted' : 'Detailed Performance Report'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
              {analysis.verdictTitle}
            </h1>
            <p className="text-sm sm:text-base font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
              {analysis.verdictMessage}
            </p>
          </div>

          {/* Score Callout */}
          <div
            className="rounded-2xl border px-6 py-5 text-center shrink-0 min-w-[168px]"
            style={{ backgroundColor: tokens.accentSoftBg, borderColor: tokens.borderStrong }}
          >
            <div className="text-xs font-mono uppercase tracking-wider mb-1" style={{ color: tokens.accentPrimary }}>
              Final Score
            </div>
            <div className="text-4xl font-serif font-bold tabular-nums leading-none" style={{ color: tokens.textPrimary }}>
              {analysis.correctCount}
              <span className="text-xl font-normal" style={{ color: tokens.textMuted }}>
                /{analysis.totalQuestions}
              </span>
            </div>
            <div className="text-xs font-mono tabular-nums mt-1.5" style={{ color: tokens.textSecondary }}>
              {analysis.scorePercentage}% overall
            </div>
          </div>
        </div>

        {/* Action Strip */}
        <div
          className="mt-6 pt-5 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ borderColor: tokens.borderSubtle }}
        >
          <p className="text-xs font-body" style={{ color: tokens.textMuted }}>
            Explore your timing charts and step-by-step solutions below.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-colors hover:brightness-95"
              style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderStrong, color: tokens.textPrimary }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Test</span>
            </button>

            {hasNextTest && onNextTest ? (
              <button
                type="button"
                onClick={onNextTest}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-95"
                style={{ backgroundColor: tokens.accentPrimary }}
              >
                <span>Next Test Set</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToChapter}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-95"
                style={{ backgroundColor: tokens.accentPrimary }}
              >
                <span>All Chapter Sets</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {/* KPI Timing & Accuracy Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            icon: <Target className="w-4 h-4" />,
            label: 'Accuracy',
            value: `${analysis.accuracyPercentage}%`,
            sub: `${analysis.correctCount} of ${analysis.attemptedCount} attempted`,
          },
          {
            icon: <Clock className="w-4 h-4" />,
            label: 'Total Time',
            value: formatShortDuration(analysis.totalTimeSec),
            sub: `${formatShortDuration(analysis.timeRemainingSec)} left of 1h`,
          },
          {
            icon: <Hourglass className="w-4 h-4" />,
            label: 'Avg per Question',
            value: formatShortDuration(analysis.avgTimePerQuestionSec),
            sub: `Across ${analysis.totalQuestions} MCQs`,
          },
          {
            icon: <Zap className="w-4 h-4" />,
            label: 'Fastest / Slowest',
            value: analysis.fastestQuestion
              ? `${formatShortDuration(analysis.fastestQuestion.timeSec)} / ${formatShortDuration(analysis.slowestQuestion?.timeSec ?? 0)}`
              : '—',
            sub: analysis.fastestQuestion
              ? `Q${analysis.fastestQuestion.index + 1} fastest · Q${(analysis.slowestQuestion?.index ?? 0) + 1} slowest`
              : 'No timing recorded',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border p-4 space-y-1.5"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
          >
            <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: tokens.accentPrimary }}>
              {kpi.icon}
              <span>{kpi.label}</span>
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
              {kpi.value}
            </div>
            <div className="text-[11px] font-body" style={{ color: tokens.textMuted }}>
              {kpi.sub}
            </div>
          </div>
        ))}
      </section>

      {/* Interactive SVG Analytics Charts */}
      <TestAnalyticsCharts
        analysis={analysis}
        tokens={tokens}
        onJumpToQuestion={handleJumpToQuestion}
      />

      {/* Filterable Solutions & Explanations */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-serif font-bold" style={{ color: tokens.textPrimary }}>
              Answers &amp; Explanations
            </h2>
            <p className="text-xs sm:text-sm font-body mt-0.5" style={{ color: tokens.textMuted }}>
              Review each step carefully to turn every hesitation into mastery
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl border self-start"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
          >
            {(
              [
                { id: 'all', label: `All (${analysis.totalQuestions})` },
                { id: 'wrong', label: `Wrong (${analysis.wrongCount})` },
                { id: 'correct', label: `Correct (${analysis.correctCount})` },
                { id: 'skipped', label: `Skipped (${analysis.skippedCount})` },
                { id: 'marked', label: `Marked (${markedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors"
                  style={{
                    backgroundColor: active ? tokens.accentPrimary : 'transparent',
                    color: active ? '#ffffff' : tokens.textSecondary,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div
            className="rounded-2xl border p-8 text-center text-sm font-body"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle, color: tokens.textMuted }}
          >
            No questions match this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((pq) => {
              const q = test.questions[pq.index];
              const isCorrect = pq.status === 'correct';
              const isWrong = pq.status === 'wrong';

              const statusColor = isCorrect
                ? '#059669'
                : isWrong
                ? '#d14d58'
                : tokens.textMuted;
              const statusBg = isCorrect
                ? 'rgba(16, 185, 129, 0.12)'
                : isWrong
                ? 'rgba(224, 108, 117, 0.12)'
                : tokens.canvas;
              const statusLabel = isCorrect ? 'Correct' : isWrong ? 'Incorrect' : 'Skipped';

              return (
                <article
                  key={q.id}
                  ref={(el) => {
                    solutionRefs.current[pq.index] = el as HTMLDivElement | null;
                  }}
                  className="rounded-2xl border overflow-hidden"
                  style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
                >
                  {/* Header */}
                  <div
                    className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2"
                    style={{ borderColor: tokens.borderSubtle }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
                        Q{pq.index + 1}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: statusBg, color: statusColor }}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : isWrong ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <MinusCircle className="w-3 h-3" />
                        )}
                        {statusLabel}
                      </span>
                      {pq.marked && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          <Flag className="w-3 h-3 fill-current" />
                          Marked
                        </span>
                      )}
                      {q.topic && (
                        <span className="text-xs font-body hidden sm:inline" style={{ color: tokens.textMuted }}>
                          {q.topic}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatShortDuration(pq.timeSec)}</span>
                      <span>·</span>
                      <span>{pq.paceLabel}</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-4">
                    <p className="text-base sm:text-lg font-serif font-medium leading-relaxed lining-nums tabular-nums" style={{ color: tokens.textPrimary }}>
                      <MathText text={q.question} />
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const isAnswer = optIdx === q.correctIndex;
                        const isUserPick = optIdx === pq.selected;
                        const isWrongPick = isUserPick && !isAnswer;

                        let bg = tokens.canvas;
                        let border = tokens.borderSubtle;
                        let badgeBg = tokens.surface;
                        let badgeColor = tokens.textSecondary;

                        if (isAnswer) {
                          bg = 'rgba(16, 185, 129, 0.11)';
                          border = 'rgba(16, 185, 129, 0.55)';
                          badgeBg = '#10b981';
                          badgeColor = '#ffffff';
                        } else if (isWrongPick) {
                          bg = 'rgba(224, 108, 117, 0.11)';
                          border = 'rgba(224, 108, 117, 0.55)';
                          badgeBg = '#e06c75';
                          badgeColor = '#ffffff';
                        }

                        return (
                          <div
                            key={optIdx}
                            className="rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-sm"
                            style={{ backgroundColor: bg, borderColor: border }}
                          >
                            <span
                              className="w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-[11px] font-mono font-bold mt-0.5"
                              style={{ backgroundColor: badgeBg, color: badgeColor }}
                            >
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="font-body leading-snug" style={{ color: tokens.textPrimary }}>
                                <MathText text={opt} />
                              </div>
                              {(isAnswer || isWrongPick) && (
                                <span
                                  className="text-[10px] font-mono uppercase tracking-wider block mt-0.5 font-semibold"
                                  style={{ color: isAnswer ? '#059669' : '#d14d58' }}
                                >
                                  {isAnswer && isUserPick
                                    ? 'Your answer · Correct'
                                    : isAnswer
                                    ? 'Correct answer'
                                    : 'Your answer'}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation Block */}
                    <div
                      className="rounded-xl border px-4 py-3.5 text-sm leading-relaxed"
                      style={{
                        backgroundColor: tokens.accentSoftBg,
                        borderColor: tokens.borderSubtle,
                      }}
                    >
                      <span
                        className="text-[11px] font-mono uppercase tracking-wider font-bold block mb-1"
                        style={{ color: tokens.accentPrimary }}
                      >
                        Solution Explanation
                      </span>
                      <p className="font-body" style={{ color: tokens.textPrimary }}>
                        <MathText text={q.explanation} />
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
