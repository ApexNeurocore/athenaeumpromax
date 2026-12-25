import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { ColorTokens } from '../../types/theme';
import type { DetailedTestAnalysis } from '../../types/testSeries';
import { formatShortDuration } from '../../utils/testSeriesLogic';

interface TestAnalyticsChartsProps {
  analysis: DetailedTestAnalysis;
  tokens: ColorTokens;
  onJumpToQuestion?: (qIndex: number) => void;
}

const STATUS_COLORS = {
  correct: '#10b981', // calm emerald
  wrong: '#e06c75', // soft coral rose
  skipped: '#94a3b8', // gentle slate
};

const PACE_COLORS = {
  fast: '#10b981',
  steady: '#3b82f6',
  deep: '#d97706',
  extended: '#e06c75',
};

export const TestAnalyticsCharts: React.FC<TestAnalyticsChartsProps> = ({
  analysis,
  tokens,
  onJumpToQuestion,
}) => {
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(() => {
    if (analysis.slowestQuestion) return analysis.slowestQuestion.index;
    return analysis.perQuestion.length > 0 ? 0 : null;
  });

  // Donut Ring math
  const donutMetrics = useMemo(() => {
    const total = Math.max(1, analysis.totalQuestions);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const correctLen = (analysis.correctCount / total) * circumference;
    const wrongLen = (analysis.wrongCount / total) * circumference;
    const skippedLen = (analysis.skippedCount / total) * circumference;
    return { radius, circumference, correctLen, wrongLen, skippedLen };
  }, [analysis.correctCount, analysis.wrongCount, analysis.skippedCount, analysis.totalQuestions]);

  // Per-question bar chart geometry
  const timeChart = useMemo(() => {
    const maxRaw = Math.max(
      30,
      analysis.avgTimePerQuestionSec * 1.25,
      ...analysis.perQuestion.map((q) => q.timeSec)
    );
    const maxTime = Math.ceil(maxRaw / 10) * 10;
    const svgW = 640;
    const svgH = 200;
    const padL = 40;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const count = Math.max(1, analysis.perQuestion.length);
    const slotW = plotW / count;
    const barW = Math.min(20, Math.max(8, slotW * 0.62));
    const avgY = padT + plotH - Math.min(1, analysis.avgTimePerQuestionSec / maxTime) * plotH;

    return { maxTime, svgW, svgH, padL, padR, padT, padB, plotW, plotH, slotW, barW, avgY };
  }, [analysis.perQuestion, analysis.avgTimePerQuestionSec]);

  const activePoint =
    activeBarIndex !== null ? analysis.perQuestion[activeBarIndex] ?? null : null;

  // Outcome timing comparison bars
  const maxOutcomeAvg = Math.max(
    1,
    analysis.avgTimeCorrectSec,
    analysis.avgTimeWrongSec,
    analysis.avgTimeSkippedSec,
    analysis.avgTimePerQuestionSec
  );

  const outcomeRows = [
    {
      label: 'Correct answers',
      count: analysis.correctCount,
      avgSec: analysis.avgTimeCorrectSec,
      color: STATUS_COLORS.correct,
    },
    {
      label: 'Wrong answers',
      count: analysis.wrongCount,
      avgSec: analysis.avgTimeWrongSec,
      color: STATUS_COLORS.wrong,
    },
    {
      label: 'Skipped questions',
      count: analysis.skippedCount,
      avgSec: analysis.avgTimeSkippedSec,
      color: STATUS_COLORS.skipped,
    },
  ];

  const pacingTotal = Math.max(1, analysis.totalQuestions);
  const pacingRows = [
    {
      key: 'fast',
      label: 'Fast',
      range: '≤ 30s',
      count: analysis.pacingBuckets.fast,
      color: PACE_COLORS.fast,
    },
    {
      key: 'steady',
      label: 'Steady',
      range: '31s – 90s',
      count: analysis.pacingBuckets.steady,
      color: PACE_COLORS.steady,
    },
    {
      key: 'deep',
      label: 'Slow',
      range: '91s – 3m',
      count: analysis.pacingBuckets.deep,
      color: PACE_COLORS.deep,
    },
    {
      key: 'extended',
      label: 'Extended',
      range: '> 3m',
      count: analysis.pacingBuckets.extended,
      color: PACE_COLORS.extended,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Row 1: Outcome Donut + Time-by-Outcome & Pacing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-5 rounded-2xl border p-5 sm:p-6 flex flex-col"
          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
        >
          <div className="mb-4">
            <h3 className="text-base font-serif font-bold" style={{ color: tokens.textPrimary }}>
              Response Breakdown
            </h3>
            <p className="text-xs font-body mt-0.5" style={{ color: tokens.textMuted }}>
              Distribution of all {analysis.totalQuestions} questions
            </p>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-6 py-2">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90" role="img" aria-label="Score breakdown chart">
                {/* Base track */}
                <circle
                  cx="72"
                  cy="72"
                  r={donutMetrics.radius}
                  fill="none"
                  stroke={tokens.borderSubtle}
                  strokeWidth="15"
                />
                {/* Correct arc */}
                {analysis.correctCount > 0 && (
                  <motion.circle
                    cx="72"
                    cy="72"
                    r={donutMetrics.radius}
                    fill="none"
                    stroke={STATUS_COLORS.correct}
                    strokeWidth="15"
                    strokeLinecap="butt"
                    strokeDasharray={`${donutMetrics.correctLen} ${donutMetrics.circumference}`}
                    initial={{ strokeDashoffset: donutMetrics.correctLen }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                )}
                {/* Wrong arc */}
                {analysis.wrongCount > 0 && (
                  <motion.circle
                    cx="72"
                    cy="72"
                    r={donutMetrics.radius}
                    fill="none"
                    stroke={STATUS_COLORS.wrong}
                    strokeWidth="15"
                    strokeLinecap="butt"
                    strokeDasharray={`${donutMetrics.wrongLen} ${donutMetrics.circumference}`}
                    strokeDashoffset={-donutMetrics.correctLen}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.25 }}
                  />
                )}
                {/* Skipped arc */}
                {analysis.skippedCount > 0 && (
                  <motion.circle
                    cx="72"
                    cy="72"
                    r={donutMetrics.radius}
                    fill="none"
                    stroke={STATUS_COLORS.skipped}
                    strokeWidth="15"
                    strokeLinecap="butt"
                    strokeDasharray={`${donutMetrics.skippedLen} ${donutMetrics.circumference}`}
                    strokeDashoffset={-(donutMetrics.correctLen + donutMetrics.wrongLen)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.35 }}
                  />
                )}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className="text-2xl font-serif font-bold tabular-nums leading-none"
                  style={{ color: tokens.textPrimary }}
                >
                  {analysis.scorePercentage}%
                </span>
                <span className="text-[11px] font-mono mt-1" style={{ color: tokens.textMuted }}>
                  Score
                </span>
              </div>
            </div>

            <div className="w-full space-y-2.5 text-sm">
              {[
                { label: 'Correct', value: analysis.correctCount, color: STATUS_COLORS.correct },
                { label: 'Wrong', value: analysis.wrongCount, color: STATUS_COLORS.wrong },
                { label: 'Skipped', value: analysis.skippedCount, color: STATUS_COLORS.skipped },
              ].map((item) => {
                const pct = Math.round((item.value / Math.max(1, analysis.totalQuestions)) * 100);
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-1.5 px-3 rounded-xl border"
                    style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-body text-xs font-medium" style={{ color: tokens.textSecondary }}>
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                      <span className="text-sm font-bold" style={{ color: tokens.textPrimary }}>
                        {item.value}
                      </span>
                      <span className="text-[11px]" style={{ color: tokens.textMuted }}>
                        ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Outcome Timing + Pacing Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="lg:col-span-7 rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-6"
          style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
        >
          {/* Average Time by Outcome */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-3.5">
              <div>
                <h3 className="text-base font-serif font-bold" style={{ color: tokens.textPrimary }}>
                  Average Time by Outcome
                </h3>
                <p className="text-xs font-body mt-0.5" style={{ color: tokens.textMuted }}>
                  See whether rushing or overthinking affected your accuracy
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums shrink-0" style={{ color: tokens.accentPrimary }}>
                Avg {formatShortDuration(analysis.avgTimePerQuestionSec)}/Q
              </span>
            </div>

            <div className="space-y-3">
              {outcomeRows.map((row) => {
                const widthPct = row.count > 0 ? Math.max(4, (row.avgSec / maxOutcomeAvg) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-body font-medium" style={{ color: tokens.textSecondary }}>
                        {row.label} <span style={{ color: tokens.textMuted }}>({row.count})</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold" style={{ color: tokens.textPrimary }}>
                        {row.count > 0 ? formatShortDuration(row.avgSec) : '—'}
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: tokens.canvas }}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: row.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pacing Buckets */}
          <div className="pt-4 border-t" style={{ borderColor: tokens.borderSubtle }}>
            <div className="flex items-baseline justify-between mb-2.5">
              <h4 className="text-xs font-mono uppercase tracking-wider font-semibold" style={{ color: tokens.textSecondary }}>
                Pacing Distribution
              </h4>
              <span className="text-[11px] font-mono tabular-nums" style={{ color: tokens.textMuted }}>
                {analysis.timeUtilizationPct}% of 60m limit used
              </span>
            </div>

            {/* Combined segmented bar */}
            <div
              className="h-3.5 w-full rounded-full overflow-hidden flex gap-0.5 mb-3"
              style={{ backgroundColor: tokens.canvas }}
            >
              {pacingRows.map((bucket) => {
                if (bucket.count === 0) return null;
                const pct = (bucket.count / pacingTotal) * 100;
                return (
                  <motion.div
                    key={bucket.key}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{ backgroundColor: bucket.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    title={`${bucket.label} (${bucket.range}): ${bucket.count} questions`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {pacingRows.map((bucket) => (
                <div
                  key={bucket.key}
                  className="rounded-xl border px-2.5 py-2 flex items-center justify-between"
                  style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: bucket.color }}
                      />
                      <span className="text-[11px] font-medium" style={{ color: tokens.textPrimary }}>
                        {bucket.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono block mt-0.5" style={{ color: tokens.textMuted }}>
                      {bucket.range}
                    </span>
                  </div>
                  <span className="text-sm font-mono font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
                    {bucket.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Row 2: Per-Question Time Analysis Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.14 }}
        className="rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: tokens.surface, borderColor: tokens.borderSubtle }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-serif font-bold" style={{ color: tokens.textPrimary }}>
              Time Spent per Question
            </h3>
            <p className="text-xs font-body mt-0.5" style={{ color: tokens.textMuted }}>
              Tap or hover any bar to inspect pacing, then jump straight to its solution
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono" style={{ color: tokens.textSecondary }}>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: STATUS_COLORS.correct }} />
              Correct
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: STATUS_COLORS.wrong }} />
              Wrong
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: STATUS_COLORS.skipped }} />
              Skipped
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-4 h-0 border-t-2 border-dashed"
                style={{ borderColor: tokens.accentPrimary }}
              />
              Avg ({formatShortDuration(analysis.avgTimePerQuestionSec)})
            </span>
          </div>
        </div>

        {/* Selected Bar Readout */}
        {activePoint && (
          <div
            className="mb-4 rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ backgroundColor: tokens.canvas, borderColor: tokens.borderSubtle }}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono font-bold tabular-nums" style={{ color: tokens.textPrimary }}>
                Q{activePoint.index + 1}
              </span>
              <span
                className="font-mono font-semibold uppercase text-[10px] px-2 py-0.5 rounded-md"
                style={{
                  backgroundColor: `${STATUS_COLORS[activePoint.status]}1f`,
                  color: STATUS_COLORS[activePoint.status],
                }}
              >
                {activePoint.status}
              </span>
              <span className="font-mono tabular-nums" style={{ color: tokens.textSecondary }}>
                Time: <strong style={{ color: tokens.textPrimary }}>{formatShortDuration(activePoint.timeSec)}</strong>
              </span>
              <span className="font-mono" style={{ color: tokens.textMuted }}>
                Pace: {activePoint.paceLabel}
              </span>
              {activePoint.marked && (
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  Marked
                </span>
              )}
            </div>
            {onJumpToQuestion && (
              <button
                type="button"
                onClick={() => onJumpToQuestion(activePoint.index)}
                className="font-mono font-semibold underline underline-offset-2 transition-opacity hover:opacity-80"
                style={{ color: tokens.accentPrimary }}
              >
                View solution →
              </button>
            )}
          </div>
        )}

        {/* Responsive inline SVG bar chart */}
        <div className="w-full overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${timeChart.svgW} ${timeChart.svgH}`}
            className="w-full min-w-[440px] h-auto block"
            role="img"
            aria-label="Bar chart showing seconds spent on each question"
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = timeChart.padT + timeChart.plotH * (1 - frac);
              const val = Math.round(timeChart.maxTime * frac);
              return (
                <g key={frac}>
                  <line
                    x1={timeChart.padL}
                    x2={timeChart.svgW - timeChart.padR}
                    y1={y}
                    y2={y}
                    stroke={tokens.borderSubtle}
                    strokeWidth="1"
                  />
                  <text
                    x={timeChart.padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill={tokens.textMuted}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {val}s
                  </text>
                </g>
              );
            })}

            {/* Average dashed reference line */}
            {analysis.avgTimePerQuestionSec > 0 && (
              <line
                x1={timeChart.padL}
                x2={timeChart.svgW - timeChart.padR}
                y1={timeChart.avgY}
                y2={timeChart.avgY}
                stroke={tokens.accentPrimary}
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
            )}

            {/* Question bars */}
            {analysis.perQuestion.map((pt, idx) => {
              const hRatio = Math.min(1, pt.timeSec / timeChart.maxTime);
              const barH = pt.timeSec > 0 ? Math.max(4, hRatio * timeChart.plotH) : 2;
              const x = timeChart.padL + idx * timeChart.slotW + (timeChart.slotW - timeChart.barW) / 2;
              const y = timeChart.padT + timeChart.plotH - barH;
              const isSelected = activeBarIndex === idx;
              return (
                <g
                  key={pt.questionId}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveBarIndex(idx)}
                  onClick={() => setActiveBarIndex(idx)}
                  onDoubleClick={() => onJumpToQuestion?.(idx)}
                >
                  {/* Invisible wider tap target */}
                  <rect
                    x={timeChart.padL + idx * timeChart.slotW}
                    y={timeChart.padT}
                    width={timeChart.slotW}
                    height={timeChart.plotH + 22}
                    fill="transparent"
                  />
                  {isSelected && (
                    <rect
                      x={x - 3}
                      y={timeChart.padT}
                      width={timeChart.barW + 6}
                      height={timeChart.plotH}
                      rx="4"
                      fill={tokens.accentSoftBg}
                    />
                  )}
                  <motion.rect
                    x={x}
                    width={timeChart.barW}
                    rx="4"
                    fill={STATUS_COLORS[pt.status]}
                    opacity={isSelected ? 1 : 0.82}
                    initial={{ y: timeChart.padT + timeChart.plotH, height: 0 }}
                    animate={{ y, height: barH }}
                    transition={{ duration: 0.45, delay: idx * 0.015, ease: 'easeOut' }}
                  />
                  <text
                    x={x + timeChart.barW / 2}
                    y={timeChart.svgH - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isSelected ? tokens.accentPrimary : tokens.textMuted}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </motion.div>
    </div>
  );
};
