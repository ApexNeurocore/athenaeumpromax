import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ColorTokens } from '../types/theme';
import {
  Hourglass,
  Sparkles,
  Clock,
  Trophy,
  PartyPopper,
  BookOpen,
  Award,
  PauseCircle,
  Compass,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  calculateAcademicSession,
  buildYearEndNotes,
  AcademicSessionSnapshot,
} from '../utils/academicSession';
import {
  SessionEndCelebration,
  CelebrationVariant,
  playCelebrationChime,
} from './SessionEndCelebration';

interface AcademicSessionCountdownProps {
  tokens: ColorTokens;
}

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const AcademicSessionCountdown: React.FC<AcademicSessionCountdownProps> = ({ tokens }) => {
  const [showLiveSeconds, setShowLiveSeconds] = useState(false);
  const [session, setSession] = useState<AcademicSessionSnapshot>(() => calculateAcademicSession());

  // Easter egg state (purely lightweight client state — zero DB/storage spam)
  const [burstKey, setBurstKey] = useState(0);
  const [burstVariant, setBurstVariant] = useState<CelebrationVariant>('standard');
  const [celebrationCount, setCelebrationCount] = useState(0);
  const [encoreUnlocked, setEncoreUnlocked] = useState(false);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number | null>(null);
  const [sealClicks, setSealClicks] = useState(0);
  const [trophyClicks, setTrophyClicks] = useState(0);
  const [konamiUnlocked, setKonamiUnlocked] = useState(false);

  const hasAutoCelebratedRef = useRef(false);
  const konamiBufferRef = useRef<string[]>([]);

  const notes = useMemo(() => buildYearEndNotes(session), [session]);

  const launchCelebration = useCallback((variant: CelebrationVariant, withSound = true) => {
    setBurstVariant(variant);
    setBurstKey((k) => k + 1);
    if (withSound) playCelebrationChime(variant);
  }, []);

  // Perpetual time sync + exact boundary wake-up for 1 Feb & 1 Apr midnight transitions
  useEffect(() => {
    let boundaryTimer: number | undefined;

    const syncTime = () => {
      if (document.hidden) return;
      const next = calculateAcademicSession();
      setSession((prev) => {
        if (
          prev.isEnded === next.isEnded &&
          prev.startYear === next.startYear &&
          prev.endYear === next.endYear &&
          !showLiveSeconds &&
          prev.days === next.days &&
          prev.hours === next.hours &&
          prev.minutes === next.minutes &&
          prev.restartDays === next.restartDays &&
          prev.restartHours === next.restartHours &&
          prev.restartMinutes === next.restartMinutes &&
          prev.pauseDayNumber === next.pauseDayNumber &&
          prev.percentElapsed.toFixed(2) === next.percentElapsed.toFixed(2)
        ) {
          return prev;
        }
        return next;
      });
    };

    const scheduleBoundary = () => {
      if (boundaryTimer !== undefined) {
        window.clearTimeout(boundaryTimer);
        boundaryTimer = undefined;
      }
      const snapshot = calculateAcademicSession();
      const msUntilFlip = snapshot.nextTransitionAtMs - Date.now();
      // Only arm a precise timeout within 24 hours to avoid 32-bit setTimeout overflow
      if (msUntilFlip > 0 && msUntilFlip <= ONE_DAY_MS) {
        boundaryTimer = window.setTimeout(() => {
          syncTime();
          scheduleBoundary();
        }, msUntilFlip + 100);
      }
    };

    syncTime();
    scheduleBoundary();

    // Only tick every 1s when seconds are visible; in Calm Mode poll every 15s
    const intervalMs = showLiveSeconds ? 1000 : 15000;
    const interval = window.setInterval(() => {
      syncTime();
      scheduleBoundary();
    }, intervalMs);

    const onVisibility = () => {
      if (!document.hidden) {
        syncTime();
        scheduleBoundary();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(interval);
      if (boundaryTimer !== undefined) window.clearTimeout(boundaryTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [showLiveSeconds]);

  // Subtle one-time celebratory confetti when landing in the Academic Year Ended state
  useEffect(() => {
    if (session.isEnded && !hasAutoCelebratedRef.current) {
      hasAutoCelebratedRef.current = true;
      const t = window.setTimeout(() => {
        launchCelebration('standard', false);
      }, 260);
      return () => window.clearTimeout(t);
    }
    if (!session.isEnded) {
      // Reset so next year's 1 Feb triggers its welcome celebration automatically
      hasAutoCelebratedRef.current = false;
      setCelebrationCount(0);
      setEncoreUnlocked(false);
      setActiveNoteIndex(null);
      setSealClicks(0);
      setTrophyClicks(0);
      setKonamiUnlocked(false);
    }
  }, [session.isEnded, launchCelebration]);

  // Secret Konami Code easter egg active during the Academic Year Ended intermission
  useEffect(() => {
    if (!session.isEnded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const nextBuf = [...konamiBufferRef.current, key].slice(-KONAMI_SEQUENCE.length);
      konamiBufferRef.current = nextBuf;

      if (KONAMI_SEQUENCE.every((expected, idx) => nextBuf[idx] === expected)) {
        setKonamiUnlocked(true);
        launchCelebration('aurora', true);
        konamiBufferRef.current = [];
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session.isEnded, launchCelebration]);

  const handleCelebrateClick = () => {
    const nextCount = celebrationCount + 1;
    setCelebrationCount(nextCount);
    if (nextCount >= 5) {
      setEncoreUnlocked(true);
      launchCelebration('encore', true);
    } else {
      launchCelebration('standard', true);
    }
  };

  const handleOpenNote = () => {
    setActiveNoteIndex((prev) => (prev === null ? 0 : (prev + 1) % notes.length));
  };

  const handleBreakSeal = () => {
    const next = Math.min(3, sealClicks + 1);
    setSealClicks(next);
    if (next === 3) {
      launchCelebration('encore', true);
    }
  };

  const handleTrophyClick = () => {
    const next = trophyClicks + 1;
    setTrophyClicks(next);
    if (next === 7) {
      launchCelebration('aurora', true);
    }
  };

  const sealUnlocked = sealClicks >= 3;
  const timekeeperUnlocked = trophyClicks >= 7;
  const activeNote = activeNoteIndex !== null ? notes[activeNoteIndex] : null;

  return (
    <>
      <SessionEndCelebration
        burstKey={burstKey}
        variant={burstVariant}
        accentColor={tokens.accentPrimary}
      />

      <section
        data-testid="academic-session-countdown"
        data-session-state={session.isEnded ? 'ended' : 'active'}
        className="rounded-2xl p-6 sm:p-7 border relative shadow-xs transition-all duration-300 space-y-5 overflow-hidden"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.borderStrong,
        }}
      >
        {/* Top Banner & Context */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b"
          style={{ borderColor: tokens.borderSubtle }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {session.isEnded ? (
              <button
                type="button"
                onClick={handleTrophyClick}
                aria-label="Session complete trophy"
                title="Celebrate the finished academic year"
                className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: tokens.accentSoftBg,
                  borderColor: tokens.borderSubtle,
                  color: tokens.accentPrimary,
                  outlineColor: tokens.ringColor,
                }}
              >
                <motion.span
                  animate={timekeeperUnlocked ? { rotate: [0, 360] } : { rotate: 0 }}
                  transition={timekeeperUnlocked ? { duration: 1.1, ease: [0.16, 1, 0.3, 1] } : {}}
                  className="flex items-center justify-center"
                >
                  <Trophy className="w-5 h-5" />
                </motion.span>
              </button>
            ) : (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0"
                style={{
                  backgroundColor: tokens.canvas,
                  borderColor: tokens.borderSubtle,
                  color: tokens.accentPrimary,
                }}
              >
                <Hourglass className="w-4 h-4" />
              </div>
            )}

            <div className="min-w-0">
              <div
                className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tracking-wide"
                style={{ color: tokens.accentPrimary }}
              >
                <span className="font-semibold">
                  {session.isEnded
                    ? `Session ${session.startYear}–${session.endYear} Complete`
                    : `Academic Horizon ${session.startYear}–${session.endYear}`}
                </span>
                <span aria-hidden="true" className="opacity-50 hidden sm:inline">
                  ·
                </span>
                <span className="opacity-85 hidden sm:inline">
                  {session.isEnded ? 'Timer Paused' : '1 April → 1 February'}
                </span>
              </div>
              <h2
                className="text-lg sm:text-2xl font-serif font-bold tracking-tight leading-snug"
                style={{ color: tokens.textPrimary }}
              >
                {session.isEnded ? 'Academic Year Ended' : 'Session Finish Line Countdown'}
              </h2>
            </div>
          </div>

          {/* Live view mode toggle */}
          <button
            type="button"
            onClick={() => setShowLiveSeconds((prev) => !prev)}
            className="self-start sm:self-auto px-3 py-2 rounded-lg border text-xs font-mono transition-all hover:brightness-95 active:scale-95 flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary,
              outlineColor: tokens.ringColor,
            }}
            title={
              showLiveSeconds
                ? 'Switch to calm view (Days & Hours)'
                : 'View full live clock with seconds'
            }
          >
            <Clock className="w-3.5 h-3.5" style={{ color: tokens.accentPrimary }} />
            <span>{showLiveSeconds ? 'Calm Mode' : 'Live Clock'}</span>
          </button>
        </div>

        {/* Ended Celebration Message */}
        {session.isEnded && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm font-body" style={{ color: tokens.textSecondary }}>
            <p className="max-w-2xl leading-relaxed">
              Every chapter, revision sprint, and quiet late-night note from{' '}
              <strong style={{ color: tokens.textPrimary }}>
                {session.startYear}–{session.endYear}
              </strong>{' '}
              is in the books. The finish-line timer is paused until{' '}
              <strong style={{ color: tokens.textPrimary }}>1 April {session.endYear}</strong>, when{' '}
              {session.nextStartYear}–{session.nextEndYear} begins automatically at midnight.
            </p>
          </div>
        )}

        {/* Primary Countdown Units Grid (frozen at 0 while paused from 1 Feb -> 31 Mar) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {/* Unit 1: Months / Days Overview */}
          <div
            className="p-4 rounded-xl border flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
            }}
          >
            <div className="flex items-baseline gap-1">
              <span
                className="text-3xl sm:text-4xl font-serif font-bold tabular-nums"
                style={{ color: tokens.accentPrimary }}
              >
                {session.monthsApprox}
              </span>
              <span className="text-xs font-serif font-medium" style={{ color: tokens.textSecondary }}>
                m
              </span>
              <span
                className="text-2xl sm:text-3xl font-serif font-bold tabular-nums ml-1"
                style={{ color: tokens.textPrimary }}
              >
                {session.daysRemainder}
              </span>
              <span className="text-xs font-serif font-medium" style={{ color: tokens.textSecondary }}>
                d
              </span>
            </div>
            <span
              className="text-[11px] font-mono mt-1 opacity-75"
              style={{ color: tokens.textMuted }}
            >
              Approx Months &amp; Days
            </span>
          </div>

          {/* Unit 2: Exact Total Days */}
          <div
            className="p-4 rounded-xl border flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
            }}
          >
            <span
              className="text-3xl sm:text-4xl font-serif font-bold tabular-nums"
              style={{ color: tokens.textPrimary }}
            >
              {session.days}
            </span>
            <span
              className="text-[11px] font-mono mt-1 opacity-75"
              style={{ color: tokens.textMuted }}
            >
              Total Days Left
            </span>
          </div>

          {/* Unit 3: Hours Remaining */}
          <div
            className="p-4 rounded-xl border flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
            }}
          >
            <span
              className="text-3xl sm:text-4xl font-serif font-bold tabular-nums"
              style={{ color: tokens.textPrimary }}
            >
              {String(session.hours).padStart(2, '0')}
            </span>
            <span
              className="text-[11px] font-mono mt-1 opacity-75"
              style={{ color: tokens.textMuted }}
            >
              Hours Remaining
            </span>
          </div>

          {/* Unit 4: Minutes (and optional live seconds) */}
          <div
            className="p-4 rounded-xl border flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
            }}
          >
            <div className="flex items-baseline gap-1">
              <span
                className="text-3xl sm:text-4xl font-serif font-bold tabular-nums"
                style={{ color: tokens.textPrimary }}
              >
                {String(session.minutes).padStart(2, '0')}
              </span>
              {showLiveSeconds && (
                <>
                  <span className="text-lg opacity-40 font-mono">:</span>
                  <span
                    className="text-2xl font-serif font-bold tabular-nums"
                    style={{ color: tokens.accentPrimary }}
                  >
                    {String(session.seconds).padStart(2, '0')}
                  </span>
                </>
              )}
            </div>
            <span
              className="text-[11px] font-mono mt-1 opacity-75"
              style={{ color: tokens.textMuted }}
            >
              {showLiveSeconds ? 'Mins : Secs' : 'Minutes'}
            </span>
          </div>
        </div>

        {/* Academic Session Progress Bar with 2 Decimal Precision */}
        <div className="space-y-2 pt-1">
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono gap-1 tabular-nums"
            style={{ color: tokens.textSecondary }}
          >
            <div className="flex items-center gap-1.5">
              {session.isEnded ? (
                <PauseCircle className="w-3.5 h-3.5 shrink-0" style={{ color: tokens.accentPrimary }} />
              ) : null}
              <span>
                {session.isEnded ? (
                  <>
                    Academic Year Elapsed: <strong>100.00%</strong> · Intermission Day{' '}
                    <strong>{session.pauseDayNumber}</strong> of {session.pauseTotalDays}
                  </>
                ) : (
                  <>
                    Academic Year Elapsed: <strong>{session.percentElapsed.toFixed(2)}%</strong>
                  </>
                )}
              </span>
            </div>

            <span className="opacity-85">
              {session.isEnded ? (
                <>
                  Auto-restarts 1 Apr {session.endYear} · in {session.restartDays}d{' '}
                  {String(session.restartHours).padStart(2, '0')}h{' '}
                  {String(session.restartMinutes).padStart(2, '0')}m
                  {showLiveSeconds ? ` ${String(session.restartSeconds).padStart(2, '0')}s` : ''}
                </>
              ) : (
                `${session.percentRemaining.toFixed(2)}% of Year Ahead · Ends 1 Feb 12:00 AM`
              )}
            </span>
          </div>

          {/* Progress Bar Track */}
          <div
            className="w-full h-3 rounded-full overflow-hidden border shadow-inner"
            style={{
              backgroundColor: tokens.progressBarBg,
              borderColor: tokens.borderSubtle,
            }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: session.percentElapsed / 100 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full rounded-full relative overflow-hidden origin-left will-change-transform"
              style={{
                backgroundColor: tokens.accentPrimary,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            </motion.div>
          </div>
        </div>

        {/* Interactive Easter Eggs Panel (shown only when Academic Year Ended: 1 Feb -> 31 Mar) */}
        {session.isEnded && (
          <div
            className="pt-4 border-t space-y-3"
            style={{ borderColor: tokens.borderSubtle }}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCelebrateClick}
                className="px-4 py-2 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition-all hover:brightness-105 active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: tokens.accentPrimary,
                  color: tokens.accentText,
                  outlineColor: tokens.ringColor,
                }}
              >
                <PartyPopper className="w-3.5 h-3.5" />
                <span>
                  {celebrationCount === 0
                    ? 'Celebrate Again'
                    : encoreUnlocked
                      ? `Golden Encore ×${celebrationCount}`
                      : `Celebrate Again ×${celebrationCount}`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenNote}
                className="px-4 py-2 rounded-lg border text-xs font-mono font-medium flex items-center gap-1.5 transition-all hover:brightness-95 active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: tokens.canvas,
                  borderColor: tokens.borderStrong,
                  color: tokens.textPrimary,
                  outlineColor: tokens.ringColor,
                }}
              >
                <BookOpen className="w-3.5 h-3.5" style={{ color: tokens.accentPrimary }} />
                <span>
                  {activeNoteIndex === null
                    ? 'Open Year-End Note'
                    : `Next Note (${activeNoteIndex + 1}/${notes.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleBreakSeal}
                className="px-4 py-2 rounded-lg border text-xs font-mono font-medium flex items-center gap-1.5 transition-all hover:brightness-95 active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: sealUnlocked ? tokens.accentSoftBg : tokens.canvas,
                  borderColor: sealUnlocked ? tokens.accentPrimary : tokens.borderSubtle,
                  color: sealUnlocked ? tokens.accentPrimary : tokens.textSecondary,
                  outlineColor: tokens.ringColor,
                }}
              >
                <Award className="w-3.5 h-3.5" style={{ color: tokens.accentPrimary }} />
                <span>
                  {sealClicks === 0
                    ? 'Break the Seal'
                    : sealClicks < 3
                      ? `Tap Seal (${sealClicks}/3)`
                      : 'Seal Unlocked'}
                </span>
              </button>
            </div>

            {/* Revealed Easter Egg Notes */}
            <AnimatePresence mode="wait">
              {activeNote && (
                <motion.div
                  key={activeNote.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="px-4 py-3 rounded-xl text-sm font-body leading-relaxed"
                  style={{
                    backgroundColor: tokens.canvas,
                    color: tokens.textSecondary,
                  }}
                >
                  <span
                    className="font-mono text-xs font-semibold mr-2"
                    style={{ color: tokens.accentPrimary }}
                  >
                    {activeNote.label}:
                  </span>
                  <span style={{ color: tokens.textPrimary }}>{activeNote.message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Secret Achievements Unlocked by Curious Explorers */}
            <AnimatePresence>
              {(sealUnlocked || encoreUnlocked || timekeeperUnlocked || konamiUnlocked) && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-1.5 pt-1 text-xs font-body"
                  style={{ color: tokens.textSecondary }}
                >
                  {sealUnlocked && (
                    <div className="flex items-start gap-2">
                      <Award className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: tokens.accentPrimary }} />
                      <span>
                        <strong style={{ color: tokens.textPrimary }}>
                          Honorary Graduate of {session.startYear}–{session.endYear}:
                        </strong>{' '}
                        You broke the wax seal. Carry your curiosity gently into {session.nextStartYear}–{session.nextEndYear}.
                      </span>
                    </div>
                  )}
                  {encoreUnlocked && (
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: tokens.accentPrimary }} />
                      <span>
                        <strong style={{ color: tokens.textPrimary }}>Grand Scholar Encore:</strong>{' '}
                        Five bursts of applause unlocked — clearly you refused to stop at just one victory lap.
                      </span>
                    </div>
                  )}
                  {timekeeperUnlocked && (
                    <div className="flex items-start gap-2">
                      <Compass className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: tokens.accentPrimary }} />
                      <span>
                        <strong style={{ color: tokens.textPrimary }}>Keeper of Midnight:</strong>{' '}
                        You tapped the trophy 7 times and found the hidden compass note. Respect for the curiosity!
                      </span>
                    </div>
                  )}
                  {konamiUnlocked && (
                    <div className="flex items-start gap-2">
                      <PartyPopper className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: tokens.accentPrimary }} />
                      <span>
                        <strong style={{ color: tokens.textPrimary }}>Aurora Cheat Code Unlocked:</strong>{' '}
                        ↑ ↑ ↓ ↓ ← → ← → B A — extra rest day officially granted by Athenaeum.
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Footnote */}
        <div
          className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-body"
          style={{ color: tokens.textMuted }}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              {session.isEnded
                ? 'Paused through March · Next session begins automatically on 1 April at midnight.'
                : 'Every steady hour of study brings you closer to your goals.'}
            </span>
          </span>

          <span
            className="font-mono text-[11px] font-semibold whitespace-nowrap shrink-0"
            style={{ color: tokens.accentPrimary }}
          >
            {session.isEnded
              ? `Next Restart: 1 Apr ${session.endYear} 12:00 AM`
              : 'Target: 1 Feb 12:00 AM'}
          </span>
        </div>
      </section>
    </>
  );
};

