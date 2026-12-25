import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAcademicSession,
  isLeapYear,
  buildYearEndNotes,
} from './academicSession';

test('isLeapYear handles common, leap, and century years accurately', () => {
  assert.equal(isLeapYear(2026), false);
  assert.equal(isLeapYear(2027), false);
  assert.equal(isLeapYear(2028), true);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(2100), false);
  assert.equal(isLeapYear(2400), true);
});

test('active session on 25 Dec 2026 counts down to 1 Feb 2027', () => {
  const s = calculateAcademicSession(new Date(2026, 11, 25, 12, 0, 0, 0));
  assert.equal(s.isEnded, false);
  assert.equal(s.startYear, 2026);
  assert.equal(s.endYear, 2027);
  assert.equal(s.days, 37);
  assert.equal(s.hours, 12);
  assert.equal(s.minutes, 0);
  assert.equal(s.seconds, 0);
  assert.equal(s.sessionTotalDays, 306);
  assert.equal(s.pauseTotalDays, 59);
  assert.equal(s.pauseDayNumber, 0);
  assert.ok(s.percentElapsed > 85 && s.percentElapsed < 90);
  assert.equal(Number((s.percentElapsed + s.percentRemaining).toFixed(6)), 100);
});

test('active session remains active one millisecond before 1 Feb 2027 midnight', () => {
  const s = calculateAcademicSession(new Date(2027, 0, 31, 23, 59, 59, 999));
  assert.equal(s.isEnded, false);
  assert.equal(s.startYear, 2026);
  assert.equal(s.endYear, 2027);
  assert.equal(s.totalMs, 1);
  assert.equal(s.days, 0);
  assert.equal(s.hours, 0);
  assert.equal(s.minutes, 0);
  assert.equal(s.seconds, 0);
});

test('exact midnight 1 Feb 2027 flips to ended & paused until 1 Apr 2027', () => {
  const s = calculateAcademicSession(new Date(2027, 1, 1, 0, 0, 0, 0));
  assert.equal(s.isEnded, true);
  assert.equal(s.startYear, 2026);
  assert.equal(s.endYear, 2027);
  assert.equal(s.nextStartYear, 2027);
  assert.equal(s.nextEndYear, 2028);
  assert.equal(s.totalMs, 0);
  assert.equal(s.days, 0);
  assert.equal(s.hours, 0);
  assert.equal(s.minutes, 0);
  assert.equal(s.seconds, 0);
  assert.equal(s.percentElapsed, 100);
  assert.equal(s.percentRemaining, 0);
  assert.equal(s.pauseDayNumber, 1);
  assert.equal(s.pauseTotalDays, 59);
  assert.equal(s.restartDays, 59);
  assert.equal(s.restartHours, 0);
  assert.equal(s.nextTransitionAtMs, new Date(2027, 3, 1, 0, 0, 0, 0).getTime());
});

test('last millisecond of pause (31 Mar 2027 23:59:59.999) stays ended/paused', () => {
  const s = calculateAcademicSession(new Date(2027, 2, 31, 23, 59, 59, 999));
  assert.equal(s.isEnded, true);
  assert.equal(s.startYear, 2026);
  assert.equal(s.endYear, 2027);
  assert.equal(s.pauseDayNumber, 59);
  assert.equal(s.restartDays, 0);
  assert.equal(s.restartHours, 0);
  assert.equal(s.restartMinutes, 0);
  assert.equal(s.restartSeconds, 0);
  assert.equal(s.restartTotalMs, 1);
});

test('exact midnight 1 Apr 2027 automatically restarts into 2027-2028 session', () => {
  const s = calculateAcademicSession(new Date(2027, 3, 1, 0, 0, 0, 0));
  assert.equal(s.isEnded, false);
  assert.equal(s.startYear, 2027);
  assert.equal(s.endYear, 2028);
  assert.equal(s.percentElapsed, 0);
  assert.equal(s.percentRemaining, 100);
  assert.equal(s.days, 306);
  assert.equal(s.nextTransitionAtMs, new Date(2028, 1, 1, 0, 0, 0, 0).getTime());
});

test('leap year 2028 pause has 60 days including 29 Feb', () => {
  const feb1 = calculateAcademicSession(new Date(2028, 1, 1, 0, 0, 0, 0));
  assert.equal(feb1.isEnded, true);
  assert.equal(feb1.isEndYearLeap, true);
  assert.equal(feb1.pauseTotalDays, 60);
  assert.equal(feb1.restartDays, 60);
  assert.equal(feb1.pauseDayNumber, 1);

  const feb29 = calculateAcademicSession(new Date(2028, 1, 29, 12, 0, 0, 0));
  assert.equal(feb29.isEnded, true);
  assert.equal(feb29.pauseDayNumber, 29);
  assert.equal(feb29.pauseTotalDays, 60);
  assert.equal(feb29.restartDays, 31);
  assert.equal(feb29.restartHours, 12);

  const mar31 = calculateAcademicSession(new Date(2028, 2, 31, 23, 59, 0, 0));
  assert.equal(mar31.isEnded, true);
  assert.equal(mar31.pauseDayNumber, 60);
});

test('cycle repeats perpetually across 15+ years including century year 2100', () => {
  for (let year = 2026; year <= 2040; year++) {
    const active = calculateAcademicSession(new Date(year, 6, 15, 9, 30, 0, 0));
    assert.equal(active.isEnded, false, `July ${year} should be active`);
    assert.equal(active.startYear, year);
    assert.equal(active.endYear, year + 1);

    const jan = calculateAcademicSession(new Date(year + 1, 0, 10, 8, 0, 0, 0));
    assert.equal(jan.isEnded, false, `Jan ${year + 1} should be active`);
    assert.equal(jan.startYear, year);
    assert.equal(jan.endYear, year + 1);

    const feb = calculateAcademicSession(new Date(year + 1, 1, 1, 0, 0, 0, 0));
    assert.equal(feb.isEnded, true, `Feb 1 ${year + 1} should be ended`);
    assert.equal(feb.startYear, year);
    assert.equal(feb.endYear, year + 1);
    assert.equal(feb.pauseTotalDays, isLeapYear(year + 1) ? 60 : 59);

    const apr = calculateAcademicSession(new Date(year + 1, 3, 1, 0, 0, 0, 0));
    assert.equal(apr.isEnded, false, `Apr 1 ${year + 1} should restart`);
    assert.equal(apr.startYear, year + 1);
    assert.equal(apr.endYear, year + 2);
  }

  // Century non-leap year check
  const feb2100 = calculateAcademicSession(new Date(2100, 1, 1, 0, 0, 0, 0));
  assert.equal(feb2100.isEnded, true);
  assert.equal(feb2100.isEndYearLeap, false);
  assert.equal(feb2100.pauseTotalDays, 59);
  assert.equal(feb2100.restartDays, 59);
});

test('buildYearEndNotes dynamically incorporates session years and prime factors', () => {
  const s2027 = calculateAcademicSession(new Date(2027, 1, 1, 0, 0, 0, 0));
  const notes2027 = buildYearEndNotes(s2027);
  assert.ok(notes2027.length >= 5);
  assert.ok(notes2027.some((n) => n.message.includes('2026') && n.message.includes('2027')));
  // 2027 is prime
  const math2027 = notes2027.find((n) => n.id === 'year-math');
  assert.equal(
    math2027?.message,
    'Mathematician’s note: 2027 is a prime number, and its digits add up to 11.'
  );

  const s2028 = calculateAcademicSession(new Date(2028, 1, 1, 0, 0, 0, 0));
  const notes2028 = buildYearEndNotes(s2028);
  assert.ok(notes2028.some((n) => n.message.includes('leap year') && n.message.includes('60')));
  assert.ok(notes2028.some((n) => n.message.includes('2 × 2 × 3 × 13 × 13')));
});
