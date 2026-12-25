import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASS_9_SYLLABUS, calculateSyllabusStats, SyllabusSubject } from '../data/class9Syllabus';
import { CLASS_11_SYLLABUS } from '../data/class11Syllabus';
import {
  ALL_CLASS_11_SUBJECT_IDS,
  CLASS_11_HINDI_BOOKS,
  DEFAULT_CLASS_11_HINDI_BOOKS,
  sanitizeSelectedClass11Subjects,
  sanitizeClass11HindiBooks,
  toggleSubjectSelection,
  toggleHindiBookSelection,
  filterClass11Syllabus,
  formatSelectedSubjectsSummary,
} from './class11Subjects';

function cloneSyllabus(syllabus: SyllabusSubject[]): SyllabusSubject[] {
  return syllabus.map((sub) => ({
    ...sub,
    chapters: sub.chapters.map((ch) => ({
      ...ch,
      stages: ch.stages.map((st) => ({ ...st })),
    })),
  }));
}

test('Class 11 Hindi Core and Hindi Elective match PDF books, chapter counts, and Read Chapter + Exercise stages', () => {
  const core = CLASS_11_SYLLABUS.find((s) => s.id === 'hindi-core');
  const elective = CLASS_11_SYLLABUS.find((s) => s.id === 'hindi-elective');

  assert.ok(core, 'hindi-core subject must exist');
  assert.ok(elective, 'hindi-elective subject must exist');

  // Verify Hindi Core book counts: Aroh (20) + Vitan (4) + Abhivyakti aur Madhyam (16) = 40
  assert.equal(core.chapters.length, 40);
  assert.equal(core.chapters.filter((c) => c.bookId === 'aroh-1').length, 20);
  assert.equal(core.chapters.filter((c) => c.bookId === 'vitan-1').length, 4);
  assert.equal(core.chapters.filter((c) => c.bookId === 'abhivyakti-core').length, 16);

  // Verify Hindi Elective book counts: Antra (16) + Antral (2) + Abhivyakti aur Madhyam (7) = 25
  assert.equal(elective.chapters.length, 25);
  assert.equal(elective.chapters.filter((c) => c.bookId === 'antra-1').length, 16);
  assert.equal(elective.chapters.filter((c) => c.bookId === 'antral-1').length, 2);
  assert.equal(elective.chapters.filter((c) => c.bookId === 'abhivyakti-elective').length, 7);

  // Every chapter across both Hindi courses must have exactly ['Read Chapter', 'Exercise']
  for (const ch of [...core.chapters, ...elective.chapters]) {
    assert.deepEqual(
      ch.stages.map((st) => st.name),
      ['Read Chapter', 'Exercise'],
      `Chapter ${ch.id} must have Read Chapter and Exercise stages`
    );
  }
});

test('sanitizeSelectedClass11Subjects validates, deduplicates, migrates legacy IDs, and orders canonically', () => {
  assert.equal(sanitizeSelectedClass11Subjects(null), null);
  assert.equal(sanitizeSelectedClass11Subjects(undefined), null);
  assert.equal(sanitizeSelectedClass11Subjects([]), null);
  assert.equal(sanitizeSelectedClass11Subjects(['invalid-subject']), null);

  assert.deepEqual(
    sanitizeSelectedClass11Subjects(['english', 'physics', 'english', 'bogus', 'maths']),
    ['physics', 'maths', 'english']
  );

  // Legacy 'hindi' maps to 'hindi-core' and legacy 'computer' maps to 'cs'
  assert.deepEqual(
    sanitizeSelectedClass11Subjects(['computer', 'hindi', 'hindi-elective']),
    ['hindi-core', 'hindi-elective', 'cs']
  );
});

test('toggleSubjectSelection adds and removes subjects while keeping canonical order', () => {
  let picked: string[] = [];
  picked = toggleSubjectSelection(picked, 'hindi-elective');
  assert.deepEqual(picked, ['hindi-elective']);

  picked = toggleSubjectSelection(picked, 'hindi-core');
  assert.deepEqual(picked, ['hindi-core', 'hindi-elective']);

  picked = toggleSubjectSelection(picked, 'physics');
  assert.deepEqual(picked, ['physics', 'hindi-core', 'hindi-elective']);

  picked = toggleSubjectSelection(picked, 'hindi-core');
  assert.deepEqual(picked, ['physics', 'hindi-elective']);

  // Unknown IDs are ignored safely
  assert.deepEqual(toggleSubjectSelection(picked, 'astrology'), ['physics', 'hindi-elective']);
});

test('sanitizeClass11HindiBooks and toggleHindiBookSelection support 1, 2, or all 3 books safely', () => {
  // Missing / malformed input falls back to all 3 books per course
  assert.deepEqual(sanitizeClass11HindiBooks(null), DEFAULT_CLASS_11_HINDI_BOOKS);
  assert.deepEqual(sanitizeClass11HindiBooks({ 'hindi-core': [], 'hindi-elective': ['bogus'] }), DEFAULT_CLASS_11_HINDI_BOOKS);

  // Partial selection preserved in canonical book order
  const custom = sanitizeClass11HindiBooks({
    'hindi-core': ['abhivyakti-core', 'aroh-1'],
    'hindi-elective': ['antral-1'],
  });
  assert.deepEqual(custom, {
    'hindi-core': ['aroh-1', 'abhivyakti-core'],
    'hindi-elective': ['antral-1'],
  });

  // Trying to uncheck the only remaining book returns null (prevents 0-book state)
  assert.equal(toggleHindiBookSelection(custom, 'hindi-elective', 'antral-1'), null);

  // Adding a second book to Hindi Elective preserves canonical order
  const added = toggleHindiBookSelection(custom, 'hindi-elective', 'antra-1');
  assert.deepEqual(added?.['hindi-elective'], ['antra-1', 'antral-1']);

  // Removing a book when 2 are active leaves 1 book
  const removed = toggleHindiBookSelection(custom, 'hindi-core', 'aroh-1');
  assert.deepEqual(removed?.['hindi-core'], ['abhivyakti-core']);
  assert.equal(CLASS_11_HINDI_BOOKS['hindi-core'].length, 3);
  assert.equal(CLASS_11_HINDI_BOOKS['hindi-elective'].length, 3);
});

test('filterClass11Syllabus filters both subjects and selected Hindi books accurately', () => {
  // Legacy user with null preference gets all subjects
  const legacyResult = filterClass11Syllabus(CLASS_11_SYLLABUS, null);
  assert.equal(legacyResult.length, ALL_CLASS_11_SUBJECT_IDS.length);

  // Hindi Core with 1 book (Vitan only -> 4 chapters) + Hindi Elective with 2 books (Antra + Antral -> 18 chapters)
  const filtered = filterClass11Syllabus(
    CLASS_11_SYLLABUS,
    ['hindi-core', 'hindi-elective'],
    {
      'hindi-core': ['vitan-1'],
      'hindi-elective': ['antra-1', 'antral-1'],
    }
  );

  assert.deepEqual(
    filtered.map((s) => s.id),
    ['hindi-core', 'hindi-elective']
  );
  assert.equal(filtered[0].chapters.length, 4);
  assert.ok(filtered[0].chapters.every((ch) => ch.bookId === 'vitan-1'));
  assert.equal(filtered[1].chapters.length, 18);
  assert.ok(filtered[1].chapters.every((ch) => ch.bookId === 'antra-1' || ch.bookId === 'antral-1'));
});

test('formatSelectedSubjectsSummary produces readable lists for 1, 2, and many subjects', () => {
  assert.equal(formatSelectedSubjectsSummary(['hindi-core']), 'Hindi Core');
  assert.equal(formatSelectedSubjectsSummary(['hindi-elective', 'physics']), 'Physics & Hindi Elective');
  assert.equal(
    formatSelectedSubjectsSummary(['physics', 'chemistry', 'maths', 'hindi-core']),
    'Physics, Chemistry, Mathematics & Hindi Core'
  );
});

test('calculateSyllabusStats scales per-stage percentage equally and symmetrically for every subject & book selection', () => {
  // Case 1: Hindi Elective (Antral only = 2 chapters = 4 stages -> exact 25.00% per stage)
  const antralOnly = filterClass11Syllabus(cloneSyllabus(CLASS_11_SYLLABUS), ['hindi-elective'], {
    'hindi-core': ['aroh-1'],
    'hindi-elective': ['antral-1'],
  });
  const antralStages = antralOnly.flatMap((s) => s.chapters.flatMap((c) => c.stages));
  assert.equal(antralStages.length, 4);

  const ascending: number[] = [calculateSyllabusStats(antralOnly).overallPercentage];
  for (const st of antralStages) {
    st.completed = true;
    ascending.push(calculateSyllabusStats(antralOnly).overallPercentage);
  }
  assert.deepEqual(ascending, [0, 25, 50, 75, 100]);

  // Reopening reverses symmetrically back to 0%
  const descending: number[] = [];
  for (let i = antralStages.length - 1; i >= 0; i--) {
    antralStages[i].completed = false;
    descending.push(calculateSyllabusStats(antralOnly).overallPercentage);
  }
  assert.deepEqual(descending, [75, 50, 25, 0]);

  // Case 2: PCM + English (56 + 36 + 56 + 44 = 192 stages -> each stage = 100/192 = 0.520833...%)
  const pcmEng = filterClass11Syllabus(cloneSyllabus(CLASS_11_SYLLABUS), ['physics', 'chemistry', 'maths', 'english']);
  const pcmStages = pcmEng.flatMap((s) => s.chapters.flatMap((c) => c.stages));
  assert.equal(pcmStages.length, 192);
  let prevPct = 0;
  for (let i = 0; i < pcmStages.length; i++) {
    pcmStages[i].completed = true;
    const stats = calculateSyllabusStats(pcmEng);
    const expected = Number((((i + 1) / 192) * 100).toFixed(2));
    assert.equal(stats.overallPercentage, expected);
    assert.ok(stats.overallPercentage > prevPct, 'Every completed stage must strictly increase percentage');
    prevPct = stats.overallPercentage;
  }
  assert.equal(prevPct, 100);

  // Case 3: Dynamic filtering preserves hidden progress and never leaks hidden stages into percentage
  const full11 = cloneSyllabus(CLASS_11_SYLLABUS);
  // Complete 1 Biology stage + 2 Hindi Core (Vitan) stages
  full11.find((s) => s.id === 'biology')!.chapters[0].stages[0].completed = true;
  const vitanChapters = full11.find((s) => s.id === 'hindi-core')!.chapters.filter((c) => c.bookId === 'vitan-1');
  vitanChapters[0].stages[0].completed = true;
  vitanChapters[0].stages[1].completed = true;

  const withBioAndVitan = filterClass11Syllabus(full11, ['biology', 'hindi-core'], {
    'hindi-core': ['vitan-1'],
    'hindi-elective': ['antral-1'],
  });
  const statsBoth = calculateSyllabusStats(withBioAndVitan);
  assert.equal(statsBoth.totalStages, 38 + 8); // 46 stages
  assert.equal(statsBoth.completedStages, 3);
  assert.equal(statsBoth.overallPercentage, Number(((3 / 46) * 100).toFixed(2))); // 6.52%
  assert.equal(statsBoth.subjectStats.find((s) => s.id === 'hindi-core')?.percentage, 25); // 2/8 = 25.00%

  // Uncheck Biology -> overall recalculates cleanly on Vitan only (2/8 = 25.00%)
  const vitanOnly = filterClass11Syllabus(full11, ['hindi-core'], {
    'hindi-core': ['vitan-1'],
    'hindi-elective': ['antral-1'],
  });
  const statsVitanOnly = calculateSyllabusStats(vitanOnly);
  assert.equal(statsVitanOnly.totalStages, 8);
  assert.equal(statsVitanOnly.completedStages, 2);
  assert.equal(statsVitanOnly.overallPercentage, 25);

  // Case 4: Class 9 syllabus also scales cleanly from 0% to 100%
  const class9 = cloneSyllabus(CLASS_9_SYLLABUS);
  const c9Stages = class9.flatMap((s) => s.chapters.flatMap((c) => c.stages));
  assert.equal(calculateSyllabusStats(class9).overallPercentage, 0);
  c9Stages[0].completed = true;
  assert.equal(
    calculateSyllabusStats(class9).overallPercentage,
    Number(((1 / c9Stages.length) * 100).toFixed(2))
  );
  c9Stages.forEach((st) => {
    st.completed = true;
  });
  assert.equal(calculateSyllabusStats(class9).overallPercentage, 100);
});

test('Class 11 Commerce curriculum includes all 13 PDF subjects, exact books & chapter counts, and globally unique IDs', async () => {
  const {
    CLASS_11_COMMERCE_SUBJECT_IDS,
    CLASS_11_COMMERCE_SUBJECT_OPTIONS,
    getClass11SubjectIdsForStream,
    getClass11PresetsForStream,
    getDefaultClass11SubjectsForStream,
  } = await import('./class11Subjects');

  // Exact 13 Commerce subjects in PDF Section 2 directory order
  assert.deepEqual(CLASS_11_COMMERCE_SUBJECT_IDS, [
    'english',
    'accountancy',
    'business-studies',
    'economics',
    'maths',
    'applied-maths',
    'ip',
    'cs',
    'physical-education',
    'entrepreneurship',
    'psychology',
    'legal-studies',
    'hindi-core',
  ]);
  assert.equal(CLASS_11_COMMERCE_SUBJECT_OPTIONS.length, 13);
  assert.deepEqual(getClass11SubjectIdsForStream('commerce'), CLASS_11_COMMERCE_SUBJECT_IDS);
  assert.deepEqual(getDefaultClass11SubjectsForStream('commerce'), [
    'english',
    'accountancy',
    'business-studies',
    'economics',
  ]);
  assert.ok(getClass11PresetsForStream('commerce').length >= 4);

  const byId = new Map(CLASS_11_SYLLABUS.map((s) => [s.id, s]));

  // Verify exact chapter counts & book divisions per PDF
  const acc = byId.get('accountancy')!;
  assert.equal(acc.chapters.length, 9);
  assert.equal(acc.chapters.filter((c) => c.bookId === 'acc-part-1').length, 7);
  assert.equal(acc.chapters.filter((c) => c.bookId === 'acc-part-2').length, 2);

  const bst = byId.get('business-studies')!;
  assert.equal(bst.chapters.length, 11);
  assert.equal(bst.chapters.filter((c) => c.bookId === 'bst-part-1').length, 6);
  assert.equal(bst.chapters.filter((c) => c.bookId === 'bst-part-2').length, 5);

  const eco = byId.get('economics')!;
  assert.equal(eco.chapters.length, 13);
  assert.equal(eco.chapters.filter((c) => c.bookId === 'eco-stats').length, 8);
  assert.equal(eco.chapters.filter((c) => c.bookId === 'eco-micro').length, 5);

  assert.equal(byId.get('maths')!.chapters.length, 14);
  assert.equal(byId.get('applied-maths')!.chapters.length, 7);
  assert.equal(byId.get('ip')!.chapters.length, 8);
  assert.equal(byId.get('cs')!.chapters.length, 11);
  assert.equal(byId.get('physical-education')!.chapters.length, 10);
  assert.equal(byId.get('entrepreneurship')!.chapters.length, 7);
  assert.equal(byId.get('psychology')!.chapters.length, 8);

  const ls = byId.get('legal-studies')!;
  assert.equal(ls.chapters.length, 19);
  assert.equal(ls.chapters.filter((c) => c.bookId === 'ls-u1').length, 3);
  assert.equal(ls.chapters.filter((c) => c.bookId === 'ls-u2').length, 2);
  assert.equal(ls.chapters.filter((c) => c.bookId === 'ls-u3').length, 5);
  assert.equal(ls.chapters.filter((c) => c.bookId === 'ls-u4').length, 4);
  assert.equal(ls.chapters.filter((c) => c.bookId === 'ls-u5').length, 5);

  // Globally unique subject IDs, chapter IDs, and stage IDs across all 17 Class 11 subjects
  const subjectIds = new Set<string>();
  const chapterIds = new Set<string>();
  const stageIds = new Set<string>();
  for (const sub of CLASS_11_SYLLABUS) {
    assert.ok(!subjectIds.has(sub.id), `Duplicate subject ID: ${sub.id}`);
    subjectIds.add(sub.id);
    for (const ch of sub.chapters) {
      assert.ok(!chapterIds.has(ch.id), `Duplicate chapter ID: ${ch.id}`);
      chapterIds.add(ch.id);
      assert.ok(ch.stages.length > 0, `Chapter ${ch.id} must have stages`);
      for (const st of ch.stages) {
        const key = `${sub.id}:${ch.id}:${st.id}`;
        assert.ok(!stageIds.has(key), `Duplicate stage key: ${key}`);
        stageIds.add(key);
      }
    }
  }
  assert.equal(subjectIds.size, 17);
});

test('Science and Commerce streams stay strictly isolated and progress stats scale accurately for Commerce', () => {
  // Science fallback never leaks Commerce-only subjects
  const scienceDefault = filterClass11Syllabus(CLASS_11_SYLLABUS, null, undefined, 'science');
  assert.equal(scienceDefault.length, 8);
  assert.ok(!scienceDefault.some((s) => s.id === 'accountancy' || s.id === 'legal-studies'));

  // Commerce fallback returns all 13 Commerce subjects in PDF order and never leaks Physics/Chemistry/Biology
  const commerceAll = filterClass11Syllabus(CLASS_11_SYLLABUS, null, undefined, 'commerce');
  assert.equal(commerceAll.length, 13);
  assert.ok(!commerceAll.some((s) => s.id === 'physics' || s.id === 'chemistry' || s.id === 'biology'));

  // Sanitization & toggling respect Commerce stream canonical order
  const sanitized = sanitizeSelectedClass11Subjects(
    ['economics', 'accountancy', 'physics', 'english', 'applied-maths'],
    'commerce'
  );
  assert.deepEqual(sanitized, ['english', 'accountancy', 'economics', 'applied-maths']);

  const toggled = toggleSubjectSelection(sanitized!, 'business-studies', 'commerce');
  assert.deepEqual(toggled, [
    'english',
    'accountancy',
    'business-studies',
    'economics',
    'applied-maths',
  ]);

  assert.equal(
    formatSelectedSubjectsSummary(['accountancy', 'business-studies', 'economics', 'english'], 'commerce'),
    'English, Accountancy, Business Studies & Economics'
  );

  // Commerce + Hindi Core book filtering + stats scaling
  const commClone = cloneSyllabus(CLASS_11_SYLLABUS);
  const filteredComm = filterClass11Syllabus(
    commClone,
    ['accountancy', 'economics', 'hindi-core'],
    { 'hindi-core': ['vitan-1'], 'hindi-elective': ['antra-1'] },
    'commerce'
  );
  assert.deepEqual(
    filteredComm.map((s) => s.id),
    ['accountancy', 'economics', 'hindi-core']
  );
  // Accountancy: 9*3 = 27 stages, Economics: 13*2 = 26 stages, Hindi Core (Vitan): 4*2 = 8 stages => 61 total
  const stages = filteredComm.flatMap((s) => s.chapters.flatMap((c) => c.stages));
  assert.equal(stages.length, 61);
  assert.equal(calculateSyllabusStats(filteredComm).overallPercentage, 0);
  stages[0].completed = true;
  assert.equal(
    calculateSyllabusStats(filteredComm).overallPercentage,
    Number(((1 / 61) * 100).toFixed(2))
  );
  stages.forEach((st) => {
    st.completed = true;
  });
  assert.equal(calculateSyllabusStats(filteredComm).overallPercentage, 100);
});


