import { SyllabusChapter, SyllabusSubject } from './class9Syllabus';

type StageTemplate = readonly [suffix: string, name: string];

const STAGES_STANDARD: readonly StageTemplate[] = [
  ['theory', 'Theory'],
  ['exercise', 'Exercise'],
];

const STAGES_ACCOUNTANCY: readonly StageTemplate[] = [
  ['theory', 'Theory'],
  ['examples', 'NCERT Examples'],
  ['exercise', 'NCERT Exercise'],
];

const STAGES_APPLIED_MATHS: readonly StageTemplate[] = [
  ['theory', 'Theory'],
  ['examples', 'Examples'],
  ['exercise', 'Exercise'],
];

interface BookSectionSpec {
  idPrefix: string;
  bookId: string;
  bookName: string;
  titlePrefix?: string;
  startNumber?: number;
  titles: readonly string[];
  stages?: readonly StageTemplate[];
}

function buildBookChapters(sections: readonly BookSectionSpec[]): SyllabusChapter[] {
  const chapters: SyllabusChapter[] = [];
  for (const section of sections) {
    const start = section.startNumber ?? 1;
    const stageDefs = section.stages ?? STAGES_STANDARD;
    section.titles.forEach((rawTitle, idx) => {
      const chNum = start + idx;
      const chapterId = `${section.idPrefix}-${chNum}`;
      chapters.push({
        id: chapterId,
        number: chNum,
        bookId: section.bookId,
        bookName: section.bookName,
        title: section.titlePrefix ? `${section.titlePrefix}: ${rawTitle}` : rawTitle,
        stages: stageDefs.map(([suffix, name]) => ({
          id: `${chapterId}-${suffix}`,
          name,
          completed: false,
        })),
      });
    });
  }
  return chapters;
}

/**
 * Class 11 CBSE Commerce (2026-27) subjects not already defined in Science syllabus.
 * Shared subjects — English Core (301), Mathematics (041), Computer Science (083),
 * and Hindi Core (302) — are reused directly from CLASS_11_SCIENCE_SYLLABUS to avoid
 * duplication and preserve completion records seamlessly across streams.
 */
export const CLASS_11_COMMERCE_EXTRA_SYLLABUS: SyllabusSubject[] = [
  {
    id: 'accountancy',
    name: 'Accountancy',
    shortCode: 'ACC',
    chapters: buildBookChapters([
      {
        idPrefix: 'acc-ch',
        bookId: 'acc-part-1',
        bookName: 'Accountancy — Financial Accounting Part I (NCERT)',
        titlePrefix: 'Financial Accounting I',
        startNumber: 1,
        stages: STAGES_ACCOUNTANCY,
        titles: [
          'Introduction to Accounting',
          'Theory Base of Accounting',
          'Recording of Transactions – I',
          'Recording of Transactions – II',
          'Bank Reconciliation Statement',
          'Trial Balance and Rectification of Errors',
          'Depreciation, Provisions and Reserves',
        ],
      },
      {
        idPrefix: 'acc-ch',
        bookId: 'acc-part-2',
        bookName: 'Accountancy — Financial Accounting Part II (NCERT)',
        titlePrefix: 'Financial Accounting II',
        startNumber: 8,
        stages: STAGES_ACCOUNTANCY,
        titles: [
          'Financial Statements – I',
          'Financial Statements – II',
        ],
      },
    ]),
  },
  {
    id: 'business-studies',
    name: 'Business Studies',
    shortCode: 'BST',
    chapters: buildBookChapters([
      {
        idPrefix: 'bst-ch',
        bookId: 'bst-part-1',
        bookName: 'Business Studies — Part I: Foundations of Business (NCERT)',
        titlePrefix: 'Part I',
        startNumber: 1,
        titles: [
          'Business, Trade and Commerce',
          'Forms of Business Organisation',
          'Private, Public and Global Enterprises',
          'Business Services',
          'Emerging Modes of Business',
          'Social Responsibilities of Business and Business Ethics',
        ],
      },
      {
        idPrefix: 'bst-ch',
        bookId: 'bst-part-2',
        bookName: 'Business Studies — Part II: Corporate Organisation, Finance and Trade (NCERT)',
        titlePrefix: 'Part II',
        startNumber: 7,
        titles: [
          'Formation of a Company',
          'Sources of Business Finance',
          'MSME and Business Entrepreneurship',
          'Internal Trade',
          'International Business',
        ],
      },
    ]),
  },
  {
    id: 'economics',
    name: 'Economics',
    shortCode: 'ECO',
    chapters: buildBookChapters([
      {
        idPrefix: 'eco-stat',
        bookId: 'eco-stats',
        bookName: 'Statistics for Economics (NCERT)',
        titlePrefix: 'Statistics for Economics',
        startNumber: 1,
        titles: [
          'Introduction',
          'Collection of Data',
          'Organisation of Data',
          'Presentation of Data',
          'Measures of Central Tendency',
          'Correlation',
          'Index Numbers',
          'Use of Statistical Tools',
        ],
      },
      {
        idPrefix: 'eco-micro',
        bookId: 'eco-micro',
        bookName: 'Introductory Microeconomics (NCERT)',
        titlePrefix: 'Introductory Microeconomics',
        startNumber: 1,
        titles: [
          'Introduction',
          'Theory of Consumer Behaviour',
          'Production and Costs',
          'The Theory of the Firm under Perfect Competition',
          'Market Equilibrium',
        ],
      },
    ]),
  },
  {
    id: 'applied-maths',
    name: 'Applied Mathematics',
    shortCode: 'AP-MATH',
    chapters: buildBookChapters([
      {
        idPrefix: 'am11-u',
        bookId: 'app-math-cbse',
        bookName: 'CBSE Applied Mathematics Class XI (Support Material · 2026–27 Units)',
        startNumber: 1,
        stages: STAGES_APPLIED_MATHS,
        titles: [
          'Numbers, Quantification and Numerical Applications',
          'Algebra',
          'Calculus',
          'Combinatorics and Probability',
          'Descriptive Statistics',
          'Basics of Financial Mathematics',
          'Coordinate Geometry',
        ],
      },
    ]),
  },
  {
    id: 'ip',
    name: 'Informatics Practices',
    shortCode: 'IP',
    chapters: buildBookChapters([
      {
        idPrefix: 'ip-ch',
        bookId: 'ip-ncert',
        bookName: 'Informatics Practices — Textbook for Class XI (NCERT)',
        startNumber: 1,
        titles: [
          'Computer System',
          'Emerging Trends',
          'Brief Overview of Python',
          'Working with Lists and Dictionaries',
          'Understanding Data',
          'Introduction to NumPy',
          'Database Concepts',
          'Introduction to Structured Query Language (SQL)',
        ],
      },
    ]),
  },
  {
    id: 'physical-education',
    name: 'Physical Education',
    shortCode: 'PE',
    chapters: buildBookChapters([
      {
        idPrefix: 'pe-ch',
        bookId: 'pe-cbse',
        bookName: 'Class XI Physical Education (CBSE Syllabus / School-Selected Text)',
        startNumber: 1,
        titles: [
          'Changing Trends and Careers in Physical Education',
          'Olympic Value Education',
          'Yoga',
          'Physical Education and Sports for CWSN',
          'Physical Fitness, Wellness and Lifestyle',
          'Test, Measurement and Evaluation',
          'Fundamentals of Anatomy and Physiology in Sports',
          'Fundamentals of Kinesiology and Biomechanics in Sports',
          'Psychology and Sports',
          'Training and Doping in Sports',
        ],
      },
    ]),
  },
  {
    id: 'entrepreneurship',
    name: 'Entrepreneurship',
    shortCode: 'ENT',
    chapters: buildBookChapters([
      {
        idPrefix: 'ent-ch',
        bookId: 'ent-cbse',
        bookName: 'Entrepreneurship — Class XI (CBSE)',
        startNumber: 1,
        titles: [
          'Entrepreneurship: Concept and Functions',
          'An Entrepreneur',
          'Entrepreneurial Journey',
          'Entrepreneurship as Innovation and Problem Solving',
          'Understanding the Market',
          'Business Finance and Arithmetic',
          'Resource Mobilization',
        ],
      },
    ]),
  },
  {
    id: 'psychology',
    name: 'Psychology',
    shortCode: 'PSY',
    chapters: buildBookChapters([
      {
        idPrefix: 'psy-ch',
        bookId: 'psy-ncert',
        bookName: 'Psychology — Textbook for Class XI (NCERT)',
        startNumber: 1,
        titles: [
          'What is Psychology?',
          'Methods of Enquiry in Psychology',
          'Human Development',
          'Sensory, Attentional and Perceptual Processes',
          'Learning',
          'Human Memory',
          'Thinking',
          'Motivation and Emotion',
        ],
      },
    ]),
  },
  {
    id: 'legal-studies',
    name: 'Legal Studies',
    shortCode: 'LEGAL',
    chapters: buildBookChapters([
      {
        idPrefix: 'ls-u1',
        bookId: 'ls-u1',
        bookName: 'Legal Studies (CBSE, 3rd Ed. 2026) — Unit 1: Introduction to Political Institutions',
        titlePrefix: 'Unit 1',
        startNumber: 1,
        titles: [
          'Concept of State',
          'Forms and Organs of Government',
          'Separation of Powers',
        ],
      },
      {
        idPrefix: 'ls-u2',
        bookId: 'ls-u2',
        bookName: 'Legal Studies (CBSE, 3rd Ed. 2026) — Unit 2: Basic Features of the Constitution of India',
        titlePrefix: 'Unit 2',
        startNumber: 1,
        titles: [
          'Salient Features of the Constitution of India',
          'Administrative Law',
        ],
      },
      {
        idPrefix: 'ls-u3',
        bookId: 'ls-u3',
        bookName: 'Legal Studies (CBSE, 3rd Ed. 2026) — Unit 3: Jurisprudence, Nature and Sources of Law',
        titlePrefix: 'Unit 3',
        startNumber: 1,
        titles: [
          'Jurisprudence, Nature and Meaning of Law',
          'Classification of Laws',
          'Sources of Laws',
          'Law Reforms',
          'Cyber Laws, Safety and Security in India',
        ],
      },
      {
        idPrefix: 'ls-u4',
        bookId: 'ls-u4',
        bookName: 'Legal Studies (CBSE, 3rd Ed. 2026) — Unit 4: Judiciary — Structure and Processes',
        titlePrefix: 'Unit 4',
        startNumber: 1,
        titles: [
          'Introduction to Judiciary',
          'Civil Courts and Civil Justice System',
          'Criminal Courts and Criminal Justice System',
          'Special Courts, Tribunals, Lok Adalats and Access to Justice',
        ],
      },
      {
        idPrefix: 'ls-u5',
        bookId: 'ls-u5',
        bookName: 'Legal Studies (CBSE, 3rd Ed. 2026) — Unit 5: Family Justice System',
        titlePrefix: 'Unit 5',
        startNumber: 1,
        titles: [
          'Institutional Framework—Marriage and Divorce',
          'Child Rights',
          'Adoption',
          'Property, Succession and Inheritance',
          'Prevention of Violence against Women',
        ],
      },
    ]),
  },
];
