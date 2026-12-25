import type { AcademicClass } from '../../types/theme';
import type { TestChapterMeta } from '../../types/testSeries';

export interface TestSeriesSubjectMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  available: boolean;
  bookLabel?: string;
  accentHint?: string;
  chapterCount?: number;
  testCount?: number;
}

export const TEST_SERIES_DURATION_SECONDS = 3600;

export const CLASS9_MATHS_CHAPTERS: TestChapterMeta[] = [
  {
    id: 'ch1',
    number: 1,
    title: 'Orienting Yourself: The Use of Coordinates',
    shortTitle: 'Coordinates',
    focusAreas: 'Cartesian plane, quadrants, distance formula, midpoint, collinearity & reflections',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch1-s1', chapterId: 'ch1', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Cartesian Plane Fundamentals', subtitle: 'Axes, origin, quadrants, signs & axis distances', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch1-s4', chapterId: 'ch1', setLabel: 'Set 4', sourceSetNumber: 4, title: 'Coordinates & Plane Fluency', subtitle: 'Abscissa, ordinate, locus on axes & Descartes', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch1-s5', chapterId: 'ch1', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Distance & Midpoint Practice', subtitle: 'Horizontal, vertical & diagonal segment lengths', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch1-s8', chapterId: 'ch1', setLabel: 'Set 8', sourceSetNumber: 8, title: 'Applied Distance & Reflections', subtitle: 'Midpoint equations, right triangles & axis symmetry', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch1-s9', chapterId: 'ch1', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Collinearity & Loci Challenge', subtitle: 'Triangle inequality tests, vectors & reflections in y = x', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch1-s10', chapterId: 'ch1', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Multi-Step Coordinate Mastery', subtitle: 'Centroids, right-angle verification & perpendicular bisectors', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch2',
    number: 2,
    title: 'Introduction to Linear Polynomials',
    shortTitle: 'Linear Polynomials',
    focusAreas: 'Degree, coefficients, linear growth & decay, slope-intercept & line equations',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch2-s1', chapterId: 'ch2', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Polynomials, Degree & Terms', subtitle: 'Core definitions, evaluation & identifying linear forms', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch2-s4', chapterId: 'ch2', setLabel: 'Set 4', sourceSetNumber: 4, title: 'Evaluation & Linear Growth', subtitle: 'Constant polynomials, coefficients & classifying types', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch2-s5', chapterId: 'ch2', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Slope, Intercept & Word Models', subtitle: 'Linear patterns, perimeters, balance decay & rising lines', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch2-s7', chapterId: 'ch2', setLabel: 'Set 7', sourceSetNumber: 7, title: 'Zeros, Graphs & Parallel Lines', subtitle: 'Roots of linear polynomials, temperature & line shifts', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch2-s9', chapterId: 'ch2', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Systems & Geometric Lines', subtitle: 'Fitting lines from two points, perpendicularity & matches', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch2-s10', chapterId: 'ch2', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Multi-Condition Linear Mastery', subtitle: 'Intercept forms, Kelvin conversions & linear families', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch3',
    number: 3,
    title: 'The World of Numbers',
    shortTitle: 'World of Numbers',
    focusAreas: 'History (Brahmagupta), N → Z → Q, rational density, absolute value & irrationality',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch3-s1', chapterId: 'ch3', setLabel: 'Set 1', sourceSetNumber: 1, title: 'History, Integers & Rationals', subtitle: 'Lebombo & Ishango bones, Brahmagupta’s rules & signs', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch3-s4', chapterId: 'ch3', setLabel: 'Set 4', sourceSetNumber: 4, title: 'Closure, Zero & Absolute Value', subtitle: 'Shunya, lowest terms, π approximations & subsets', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch3-s5', chapterId: 'ch3', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Rational Arithmetic & Density', subtitle: 'Signed operations, fraction sums, inverses & proofs', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch3-s8', chapterId: 'ch3', setLabel: 'Set 8', sourceSetNumber: 8, title: 'Repeating Decimals & Structure', subtitle: 'Rational vs irrational arithmetic, density & closures', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch3-s9', chapterId: 'ch3', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Irrationality Proofs & Intervals', subtitle: 'Contradiction arguments for √2 & √3, triangle inequality', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch3-s10', chapterId: 'ch3', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Fields, Gaps & Deep Properties', subtitle: 'Adapting proofs for √5, completeness & algebraic structure', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch4',
    number: 4,
    title: 'Exploring Algebraic Identities',
    shortTitle: 'Algebraic Identities',
    focusAreas: 'Square, trinomial & cube identities, difference of squares & factorisation',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch4-s1', chapterId: 'ch4', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Evaluating (a + b)²', subtitle: 'Mental math squaring using the square-of-a-sum identity', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch4-s3', chapterId: 'ch4', setLabel: 'Set 3', sourceSetNumber: 3, title: '(a − b)² & Difference of Squares', subtitle: 'Subtract-to-square and symmetric product shortcuts', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch4-s6', chapterId: 'ch4', setLabel: 'Set 6', sourceSetNumber: 6, title: 'Binomial & Trinomial Expansions', subtitle: 'Multi-variable (a + b)² and full (a + b + c)² expansions', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch4-s8', chapterId: 'ch4', setLabel: 'Set 8', sourceSetNumber: 8, title: 'Factoring & Linear Products', subtitle: 'Splitting the middle term & expanding (ax + b)(cx + d)', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch4-s9', chapterId: 'ch4', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Binomial Cube Expansions', subtitle: 'Complete expansion mastery for (ax + b)³ identities', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch4-s10', chapterId: 'ch4', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Difference of Cubes & Synthesis', subtitle: 'Factoring A³ − B³, reciprocal identities & applications', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch5',
    number: 5,
    title: 'I’m Up and Down, and Round and Round',
    shortTitle: 'Circles',
    focusAreas: 'Symmetry, circumcircles, chord Pythagoras, arc angles & cyclic quadrilaterals',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch5-s1', chapterId: 'ch5', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Circle Basics, Symmetry & Circumcircles', subtitle: 'Definitions, perpendicular bisectors & concyclic points', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch5-s2', chapterId: 'ch5', setLabel: 'Set 2', sourceSetNumber: 2, title: 'Core Chord, Arc & Cyclic Theorems', subtitle: 'Equal chords, central vs inscribed angles & semicircles', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch5-s5', chapterId: 'ch5', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Chord Lengths via Pythagoras', subtitle: 'Finding full chord lengths using classic triples', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch5-s7', chapterId: 'ch5', setLabel: 'Set 7', sourceSetNumber: 7, title: 'Circumcentres, Distance & Reasoning', subtitle: 'Acute, obtuse & right triangle circumcentres & chords', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch5-s9', chapterId: 'ch5', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Cyclic Quadrilaterals & Angles', subtitle: 'Algebraic opposite-angle equations & semicircle proofs', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch5-s10', chapterId: 'ch5', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Radius Solving & Concyclicity Mastery', subtitle: 'Exact radical radii, concyclicity checks & synthesis', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch6',
    number: 6,
    title: 'Measuring Space: Perimeter and Area',
    shortTitle: 'Perimeter & Area',
    focusAreas: 'Polygons, circles, sectors, Heron’s formula, Brahmagupta’s formula & scaling',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch6-s1', chapterId: 'ch6', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Foundations of Perimeter & Area', subtitle: 'Core formulas for polygons, circles, sectors & scaling', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch6-s4', chapterId: 'ch6', setLabel: 'Set 4', sourceSetNumber: 4, title: 'Areas of Rectangles & Triangles', subtitle: 'Fast fluency with rectangles, parallelograms & triangles', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch6-s6', chapterId: 'ch6', setLabel: 'Set 6', sourceSetNumber: 6, title: 'Heron’s Formula Mastery', subtitle: 'Semi-perimeter and exact triangle area calculations', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch6-s7', chapterId: 'ch6', setLabel: 'Set 7', sourceSetNumber: 7, title: 'Trapeziums, Kites, Medians & Scaling', subtitle: 'Rhombus diagonals, equal-area medians & scale factors', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch6-s9', chapterId: 'ch6', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Brahmagupta’s Formula & Sectors', subtitle: 'Cyclic rectangles, cyclic kites & π = 22/7 sectors', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch6-s10', chapterId: 'ch6', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Applied Mensuration Challenge', subtitle: 'Rolling wheels, reverse area problems & regular polygons', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch7',
    number: 7,
    title: 'The Mathematics of Maybe: Probability',
    shortTitle: 'Probability',
    focusAreas: 'Probability scale, sample spaces, counting, compound events & gambler’s fallacy',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch7-s1', chapterId: 'ch7', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Probability Scale, Coins & Dice', subtitle: 'Certainty, impossibility, even chance & single trials', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch7-s4', chapterId: 'ch7', setLabel: 'Set 4', sourceSetNumber: 4, title: 'Sample Spaces, Sampling & Fallacies', subtitle: 'Subsets, law of large numbers, bias & gambler’s fallacy', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch7-s5', chapterId: 'ch7', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Counting Ordered Outcomes', subtitle: 'Multiplication principle with & without replacement', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch7-s6', chapterId: 'ch7', setLabel: 'Set 6', sourceSetNumber: 6, title: 'Compound Events: Coins, Dice & Cards', subtitle: 'Multi-coin tosses, two-dice sums & paired draws', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch7-s9', chapterId: 'ch7', setLabel: 'Set 9', sourceSetNumber: 9, title: 'Multi-Step & Conditional Probability', subtitle: 'Unordered draws, digit permutations & MCQ guessing', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch7-s10', chapterId: 'ch7', setLabel: 'Set 10', sourceSetNumber: 10, title: 'Mastery: Complements & Trees', subtitle: 'Sampling estimates, tree paths & independence checks', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
  {
    id: 'ch8',
    number: 8,
    title: 'Predicting What Comes Next: Sequences',
    shortTitle: 'Sequences & Progressions',
    focusAreas: 'Explicit/recursive rules, Virahāṅka, AP sums, GP terms, bounce models & fractals',
    bookTag: 'Ganita Manjari · Part 1',
    tests: [
      { id: 'ch8-s1', chapterId: 'ch8', setLabel: 'Set 1', sourceSetNumber: 1, title: 'Foundations of Sequences', subtitle: 'Definitions, notation, explicit vs recursive & AP/GP formulas', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch8-s4', chapterId: 'ch8', setLabel: 'Set 4', sourceSetNumber: 4, title: 'AP, GP & Virahāṅka Rules', subtitle: 'Common differences, ratios, triangular & square patterns', difficulty: 'easy', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch8-s5', chapterId: 'ch8', setLabel: 'Set 5', sourceSetNumber: 5, title: 'Recursive Sequences & Virahāṅka', subtitle: 'Generating linear, nonlinear & 3-term recursive lists', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch8-s8', chapterId: 'ch8', setLabel: 'Set 8', sourceSetNumber: 8, title: 'Geometric Progressions in Action', subtitle: 'Integer, fractional & alternating negative ratio terms', difficulty: 'moderate', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch8-s9', chapterId: 'ch8', setLabel: 'Set 9', sourceSetNumber: 9, title: 'AP Problem Solving & Summation', subtitle: 'Two-condition systems, counting multiples & word models', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
      { id: 'ch8-s10', chapterId: 'ch8', setLabel: 'Set 10', sourceSetNumber: 10, title: 'GP Mastery, Bounces & Fractals', subtitle: 'Bouncing balls, Sierpiński triangles & carpets', difficulty: 'hard', durationSeconds: 3600, questionCount: 20 },
    ],
  },
];

export const CLASS9_TEST_SUBJECTS: TestSeriesSubjectMeta[] = [
  {
    id: 'maths',
    name: 'Mathematics',
    shortName: 'Maths',
    description: 'NCERT Ganita Manjari Part 1 — 8 chapters, 48 curated timed mock tests across Easy, Moderate & Hard tiers.',
    available: true,
    bookLabel: 'Ganita Manjari · Part 1',
    chapterCount: CLASS9_MATHS_CHAPTERS.length,
    testCount: CLASS9_MATHS_CHAPTERS.reduce((sum, ch) => sum + ch.tests.length, 0),
  },
  {
    id: 'science',
    name: 'Science',
    shortName: 'Science',
    description: 'Physics, Chemistry & Biology chapter-wise timed mock papers with step-by-step explanations.',
    available: false,
  },
  {
    id: 'sst',
    name: 'Social Science',
    shortName: 'SST',
    description: 'History, Geography, Civics & Economics curated practice sets and analytical solutions.',
    available: false,
  },
  {
    id: 'english',
    name: 'English',
    shortName: 'English',
    description: 'Reading comprehension, grammar precision & literature mock assessments.',
    available: false,
  },
  {
    id: 'hindi',
    name: 'Hindi',
    shortName: 'Hindi',
    description: 'Kshitij, Kritika & Vyakaran practice series with lucid model answers.',
    available: false,
  },
  {
    id: 'computer',
    name: 'Computer Applications',
    shortName: 'Computer',
    description: 'Foundational computing, logic & spreadsheet objective test series.',
    available: false,
  },
];

export const CLASS11_TEST_SUBJECTS: TestSeriesSubjectMeta[] = [
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    description: 'Conceptual & numerical timed sets covering mechanics, waves & thermodynamics.',
    available: false,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    description: 'Physical, Organic & Inorganic NCERT objective practice series.',
    available: false,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    description: 'Algebra, Calculus, Coordinate Geometry & Probability mock assessments.',
    available: false,
  },
  {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    description: 'Line-by-line NCERT Zoology & Botany diagnostic tests.',
    available: false,
  },
  {
    id: 'accountancy',
    name: 'Accountancy',
    shortName: 'Accounts',
    description: 'Journal entries, ledgers & financial statement objective tests.',
    available: false,
  },
  {
    id: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    description: 'Microeconomics & Statistics conceptual test sets.',
    available: false,
  },
  {
    id: 'business-studies',
    name: 'Business Studies',
    shortName: 'Business',
    description: 'Case-based & principle-based objective test series.',
    available: false,
  },
  {
    id: 'english',
    name: 'English Core',
    shortName: 'English',
    description: 'Hornbill, Snapshots & grammar mastery sets.',
    available: false,
  },
];

export function getSubjectsForClass(selectedClass: AcademicClass): TestSeriesSubjectMeta[] {
  return selectedClass === '9' ? CLASS9_TEST_SUBJECTS : CLASS11_TEST_SUBJECTS;
}

export function getAllTestMetaForClass9Maths(): Array<{
  chapter: TestChapterMeta;
  test: TestChapterMeta['tests'][number];
}> {
  const result: Array<{ chapter: TestChapterMeta; test: TestChapterMeta['tests'][number] }> = [];
  for (const chapter of CLASS9_MATHS_CHAPTERS) {
    for (const test of chapter.tests) {
      result.push({ chapter, test });
    }
  }
  return result;
}
