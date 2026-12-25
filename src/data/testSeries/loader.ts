import type { TestSet } from '../../types/testSeries';

const chapterCache = new Map<string, TestSet[]>();

/**
 * Lazy-load a single chapter's test sets on demand so opening the home page
 * or Test Series hub loads 0 KB of question data.
 * Results are memoized in memory for instant back/forward navigation.
 */
export async function loadChapterTests(chapterId: string): Promise<TestSet[]> {
  const cached = chapterCache.get(chapterId);
  if (cached) return cached;

  let sets: TestSet[];
  switch (chapterId) {
    case 'ch1':
      sets = (await import('./ch1')).CH1_TESTS;
      break;
    case 'ch2':
      sets = (await import('./ch2')).CH2_TESTS;
      break;
    case 'ch3':
      sets = (await import('./ch3')).CH3_TESTS;
      break;
    case 'ch4':
      sets = (await import('./ch4')).CH4_TESTS;
      break;
    case 'ch5':
      sets = (await import('./ch5')).CH5_TESTS;
      break;
    case 'ch6':
      sets = (await import('./ch6')).CH6_TESTS;
      break;
    case 'ch7':
      sets = (await import('./ch7')).CH7_TESTS;
      break;
    case 'ch8':
      sets = (await import('./ch8')).CH8_TESTS;
      break;
    default:
      throw new Error(`Unknown test series chapter: ${chapterId}`);
  }

  chapterCache.set(chapterId, sets);
  return sets;
}

export async function loadSingleTest(chapterId: string, testId: string): Promise<TestSet | null> {
  const sets = await loadChapterTests(chapterId);
  return sets.find((s) => s.id === testId) ?? null;
}
