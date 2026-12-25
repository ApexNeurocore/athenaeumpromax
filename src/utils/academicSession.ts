export interface AcademicSessionSnapshot {
  /** True from 1 Feb 00:00:00.000 through 31 Mar 23:59:59.999 local time. */
  isEnded: boolean;
  /** Remaining ms until 1 Feb 00:00:00 of endYear (0 while paused/ended). */
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  monthsApprox: number;
  daysRemainder: number;
  percentElapsed: number;
  percentRemaining: number;
  /** Session start year (April 1). */
  startYear: number;
  /** Session end year (February 1). */
  endYear: number;
  /** Total calendar days in the active session (1 Apr -> 1 Feb). */
  sessionTotalDays: number;
  /** True if the session's endYear is a leap year. */
  isEndYearLeap: boolean;
  /** Remaining ms until the automatic restart on 1 Apr 00:00:00 of endYear (0 while active). */
  restartTotalMs: number;
  restartDays: number;
  restartHours: number;
  restartMinutes: number;
  restartSeconds: number;
  /** Current day number within the 1 Feb -> 31 Mar pause window (1-based; 0 while active). */
  pauseDayNumber: number;
  /** Total days in the 1 Feb -> 31 Mar pause window (59 normally, 60 in leap years). */
  pauseTotalDays: number;
  /** Next academic session start/end years after the current cycle restarts. */
  nextStartYear: number;
  nextEndYear: number;
  /** Local timestamp (ms) of the next phase flip (1 Feb 00:00:00 or 1 Apr 00:00:00). */
  nextTransitionAtMs: number;
}

export interface YearTriviaFact {
  id: string;
  label: string;
  message: string;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function splitDuration(ms: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const safeMs = Math.max(0, ms);
  const days = Math.floor(safeMs / MS_PER_DAY);
  const hours = Math.floor((safeMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((safeMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((safeMs % MS_PER_MINUTE) / MS_PER_SECOND);
  return { days, hours, minutes, seconds };
}

function utcDaysBetween(
  y1: number,
  m1: number,
  d1: number,
  y2: number,
  m2: number,
  d2: number
): number {
  const start = Date.UTC(y1, m1, d1);
  const end = Date.UTC(y2, m2, d2);
  return Math.round((end - start) / MS_PER_DAY);
}

/**
 * Pure calculator for the perpetual Indian academic session cycle:
 * - Active countdown: 1 April 00:00:00 (startYear) -> 1 February 00:00:00 (endYear)
 * - Ended / paused intermission: 1 February 00:00:00 (endYear) -> 31 March 23:59:59.999 (endYear)
 * - Automatic restart: 1 April 00:00:00 (endYear) begins session (endYear -> endYear + 1)
 *
 * Works indefinitely for any year without manual intervention or hardcoded dates.
 */
export function calculateAcademicSession(now: Date = new Date()): AcademicSessionSnapshot {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0=Jan, 1=Feb, 2=Mar, 3=Apr, ...
  const nowMs = now.getTime();

  const isEnded = currentMonth === 1 || currentMonth === 2;
  const startYear = currentMonth < 3 ? currentYear - 1 : currentYear;
  const endYear = startYear + 1;

  const startDate = new Date(startYear, 3, 1, 0, 0, 0, 0); // 1 April 00:00:00.000
  const endDate = new Date(endYear, 1, 1, 0, 0, 0, 0); // 1 February 00:00:00.000
  const restartDate = new Date(endYear, 3, 1, 0, 0, 0, 0); // 1 April 00:00:00.000

  const sessionTotalDays = utcDaysBetween(startYear, 3, 1, endYear, 1, 1); // Always 306 days
  const pauseTotalDays = utcDaysBetween(endYear, 1, 1, endYear, 3, 1); // 59 or 60 (leap year)
  const isEndYearLeap = isLeapYear(endYear);

  if (isEnded) {
    const restartTotalMs = Math.max(0, restartDate.getTime() - nowMs);
    const restart = splitDuration(restartTotalMs);
    const elapsedPauseDays = utcDaysBetween(
      endYear,
      1,
      1,
      currentYear,
      currentMonth,
      now.getDate()
    );
    const pauseDayNumber = Math.min(pauseTotalDays, Math.max(1, elapsedPauseDays + 1));

    return {
      isEnded: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      monthsApprox: 0,
      daysRemainder: 0,
      percentElapsed: 100,
      percentRemaining: 0,
      startYear,
      endYear,
      sessionTotalDays,
      isEndYearLeap,
      restartTotalMs,
      restartDays: restart.days,
      restartHours: restart.hours,
      restartMinutes: restart.minutes,
      restartSeconds: restart.seconds,
      pauseDayNumber,
      pauseTotalDays,
      nextStartYear: endYear,
      nextEndYear: endYear + 1,
      nextTransitionAtMs: restartDate.getTime(),
    };
  }

  const totalDurationMs = endDate.getTime() - startDate.getTime();
  const elapsedMs = Math.max(0, nowMs - startDate.getTime());
  const remainingMs = Math.max(0, endDate.getTime() - nowMs);
  const remaining = splitDuration(remainingMs);

  const percentElapsed =
    totalDurationMs > 0
      ? Math.min(100, Math.max(0, (elapsedMs / totalDurationMs) * 100))
      : 0;
  const percentRemaining = Math.max(0, 100 - percentElapsed);

  return {
    isEnded: false,
    totalMs: remainingMs,
    days: remaining.days,
    hours: remaining.hours,
    minutes: remaining.minutes,
    seconds: remaining.seconds,
    monthsApprox: Math.floor(remaining.days / 30),
    daysRemainder: remaining.days % 30,
    percentElapsed,
    percentRemaining,
    startYear,
    endYear,
    sessionTotalDays,
    isEndYearLeap,
    restartTotalMs: 0,
    restartDays: 0,
    restartHours: 0,
    restartMinutes: 0,
    restartSeconds: 0,
    pauseDayNumber: 0,
    pauseTotalDays,
    nextStartYear: endYear,
    nextEndYear: endYear + 1,
    nextTransitionAtMs: endDate.getTime(),
  };
}

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
}

function primeFactorization(n: number): number[] {
  const factors: number[] = [];
  let rem = Math.abs(Math.trunc(n));
  let d = 2;
  while (d * d <= rem) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
    d += d === 2 ? 1 : 2;
  }
  if (rem > 1) factors.push(rem);
  return factors;
}

/**
 * Generates curated, year-aware easter-egg notes for the ended intermission window.
 * Automatically updates numbers and trivia for every future academic year.
 */
export function buildYearEndNotes(snapshot: AcademicSessionSnapshot): YearTriviaFact[] {
  const { startYear, endYear, sessionTotalDays, pauseTotalDays, isEndYearLeap } = snapshot;
  const digitSum = sumDigits(endYear);
  const factors = primeFactorization(endYear);
  const factorMessage =
    factors.length === 1
      ? `${endYear} is a prime number`
      : `${endYear} = ${factors.join(' × ')}`;
  const sessionHours = (sessionTotalDays * 24).toLocaleString('en-US');

  return [
    {
      id: 'session-hours',
      label: 'Time Well Spent',
      message: `You just crossed ${sessionTotalDays} days (${sessionHours} hours) since 1 April ${startYear}. Take a real breath — you earned this pause.`,
    },
    {
      id: 'leap-pause',
      label: isEndYearLeap ? 'Bonus Leap Day' : 'Intermission Math',
      message: isEndYearLeap
        ? `${endYear} is a leap year! That gives your rest window an extra day — ${pauseTotalDays} paused days before 1 April ${endYear}.`
        : `${endYear} is a classic ${pauseTotalDays}-day intermission from 1 February to 31 March. On 1 April at midnight, the clock resets itself.`,
    },
    {
      id: 'year-math',
      label: 'Number Curio',
      message: `Mathematician’s note: ${factorMessage}, and its digits add up to ${digitSum}.`,
    },
    {
      id: 'scholar-fortune',
      label: 'Year-End Fortune',
      message: `Closed notebooks still remember what you taught them. Every tough chapter from ${startYear}–${endYear} is now part of your toolkit.`,
    },
    {
      id: 'next-chapter',
      label: 'Zero Maintenance',
      message: `No buttons to press on 1 April ${endYear}: at 12:00 AM midnight, ${endYear}–${endYear + 1} begins ticking automatically.`,
    },
    {
      id: 'rest-wisdom',
      label: 'Quiet Reminder',
      message: `Rest is not stepping off the path — it is how your mind organizes everything you studied between April and January.`,
    },
  ];
}
