import React, { useState, useEffect, useRef } from 'react';
import { ColorTokens, AcademicClass, Class11Stream } from '../types/theme';
import { useBackStep } from '../contexts/BackNavigationContext';
import {
  CLASS_11_HINDI_BOOKS,
  DEFAULT_CLASS_11_HINDI_BOOKS,
  Class11HindiBooksMap,
  Class11HindiCourseId,
  isClass11HindiCourseId,
  sanitizeClass11HindiBooks,
  sanitizeSelectedClass11Subjects,
  toggleSubjectSelection,
  toggleHindiBookSelection,
  getSelectedHindiChapterCount,
  getClass11SubjectIdsForStream,
  getClass11SubjectOptionsForStream,
  getClass11PresetsForStream,
  getDefaultClass11SubjectsForStream,
} from '../utils/class11Subjects';
import {
  BookOpen,
  Atom,
  Sparkles,
  ChevronRight,
  GraduationCap,
  User,
  ArrowLeft,
  Check,
  FlaskConical,
  Calculator,
  Dna,
  Feather,
  Monitor,
  Briefcase,
  Landmark,
  Clock,
  X,
  Receipt,
  TrendingUp,
  Database,
  Dumbbell,
  Rocket,
  Brain,
  Scale,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface Class11OnboardingSelection {
  stream: Class11Stream;
  subjects: string[];
  hindiBooks: Class11HindiBooksMap;
}

interface ClassSelectionModalProps {
  tokens: ColorTokens;
  initialName?: string;
  initialStep?: 'class' | 'stream' | 'subjects';
  initialStream?: Class11Stream;
  initialSubjects?: string[] | null;
  initialHindiBooks?: Class11HindiBooksMap;
  onCancel?: () => void;
  onSelectClass: (
    cls: AcademicClass,
    name: string,
    class11Selection?: Class11OnboardingSelection
  ) => void;
}

type ModalStep = 'class' | 'stream' | 'coming-soon' | 'subjects';

function getSubjectIcon(id: string) {
  switch (id) {
    case 'physics':
      return <Atom className="w-5 h-5" />;
    case 'chemistry':
      return <FlaskConical className="w-5 h-5" />;
    case 'maths':
    case 'applied-maths':
      return <Calculator className="w-5 h-5" />;
    case 'biology':
      return <Dna className="w-5 h-5" />;
    case 'english':
      return <BookOpen className="w-5 h-5" />;
    case 'hindi':
    case 'hindi-core':
    case 'hindi-elective':
      return <Feather className="w-5 h-5" />;
    case 'computer':
    case 'cs':
      return <Monitor className="w-5 h-5" />;
    case 'accountancy':
      return <Receipt className="w-5 h-5" />;
    case 'business-studies':
      return <Briefcase className="w-5 h-5" />;
    case 'economics':
      return <TrendingUp className="w-5 h-5" />;
    case 'ip':
      return <Database className="w-5 h-5" />;
    case 'physical-education':
      return <Dumbbell className="w-5 h-5" />;
    case 'entrepreneurship':
      return <Rocket className="w-5 h-5" />;
    case 'psychology':
      return <Brain className="w-5 h-5" />;
    case 'legal-studies':
      return <Scale className="w-5 h-5" />;
    default:
      return <BookOpen className="w-5 h-5" />;
  }
}

export const ClassSelectionModal: React.FC<ClassSelectionModalProps> = ({
  tokens,
  initialName = '',
  initialStep = 'class',
  initialStream = 'science',
  initialSubjects = null,
  initialHindiBooks = DEFAULT_CLASS_11_HINDI_BOOKS,
  onCancel,
  onSelectClass,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [bookNotice, setBookNotice] = useState<Record<string, string | null>>({});
  const [step, setStep] = useState<ModalStep>(initialStep);
  const [selectedStream, setSelectedStream] = useState<Class11Stream>(
    initialStream === 'commerce' ? 'commerce' : 'science'
  );
  const [comingSoonStream, setComingSoonStream] = useState<'commerce' | 'humanities'>('humanities');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() => {
    const startStream: Class11Stream = initialStream === 'commerce' ? 'commerce' : 'science';
    const sanitized = sanitizeSelectedClass11Subjects(initialSubjects, startStream);
    return sanitized && sanitized.length > 0
      ? sanitized
      : getDefaultClass11SubjectsForStream(startStream);
  });
  const [selectedHindiBooks, setSelectedHindiBooks] = useState<Class11HindiBooksMap>(() =>
    sanitizeClass11HindiBooks(initialHindiBooks)
  );
  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    modalScrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  // Register 1-step phone Back button support across onboarding steps
  useBackStep(
    step === 'stream' && initialStep === 'class' ? 'onboarding-stream' : null,
    () => setStep('class'),
    'stream'
  );

  useBackStep(
    step === 'coming-soon' ? `onboarding-coming-soon:${comingSoonStream}` : null,
    () => setStep('stream'),
    'coming-soon'
  );

  useBackStep(
    step === 'subjects' && initialStep !== 'subjects' ? 'onboarding-subjects' : null,
    () => setStep('stream'),
    'subjects'
  );

  const handleChooseClass = (cls: AcademicClass) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name so we can personalize your sanctuary.');
      return;
    }
    setError(null);
    if (cls === '9') {
      onSelectClass('9', trimmed);
      return;
    }
    setStep('stream');
  };

  const handleChooseStream = (stream: Class11Stream) => {
    if (stream === 'science' || stream === 'commerce') {
      setSelectedStream(stream);
      const preserved =
        stream === initialStream
          ? sanitizeSelectedClass11Subjects(initialSubjects, stream)
          : null;
      setSelectedSubjects(
        preserved && preserved.length > 0
          ? preserved
          : getDefaultClass11SubjectsForStream(stream)
      );
      setSubjectError(null);
      setStep('subjects');
      return;
    }
    setComingSoonStream(stream);
    setStep('coming-soon');
  };

  const handleToggleSubject = (subjectId: string) => {
    setSelectedSubjects((prev) => toggleSubjectSelection(prev, subjectId, selectedStream));
    if (subjectError) setSubjectError(null);
    if (bookNotice[subjectId]) {
      setBookNotice((prev) => ({ ...prev, [subjectId]: null }));
    }
  };

  const handleToggleHindiBook = (courseId: Class11HindiCourseId, bookId: string) => {
    const next = toggleHindiBookSelection(selectedHindiBooks, courseId, bookId);
    if (!next) {
      setBookNotice((prev) => ({
        ...prev,
        [courseId]: 'Keep at least 1 book selected, or uncheck this course above.',
      }));
      return;
    }
    setSelectedHindiBooks(next);
    if (bookNotice[courseId]) {
      setBookNotice((prev) => ({ ...prev, [courseId]: null }));
    }
  };

  const handleConfirmSubjects = () => {
    if (selectedSubjects.length === 0) {
      setSubjectError('Please select at least 1 subject to track in your Progress Tracker.');
      return;
    }
    setSubjectError(null);
    const trimmed = name.trim() || 'Scholar';
    onSelectClass('11', trimmed, {
      stream: selectedStream,
      subjects: selectedSubjects,
      hindiBooks: selectedHindiBooks,
    });
  };

  const activeStreamSubjectIds = getClass11SubjectIdsForStream(selectedStream);
  const activeStreamSubjectOptions = getClass11SubjectOptionsForStream(selectedStream);
  const activeStreamPresets = getClass11PresetsForStream(selectedStream);
  const activeStreamLabel = selectedStream === 'commerce' ? 'Commerce' : 'Science';

  const stepLabel =
    step === 'class'
      ? 'Welcome to Athenaeum'
      : step === 'stream'
      ? 'Class 11th · Step 1 of 2'
      : step === 'coming-soon'
      ? 'Class 11th · Stream Status'
      : `Class 11th ${activeStreamLabel} · Step 2 of 2`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        ref={modalScrollRef}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border shadow-2xl p-5 sm:p-8 relative"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.borderStrong,
        }}
      >
        {/* Subtle decorative glow */}
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: tokens.accentPrimary }}
        />

        {/* Optional close button when opened from Settings */}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-4 right-4 z-10 p-2 rounded-xl border transition-opacity hover:opacity-75"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary,
            }}
            aria-label="Close setup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1: NAME & CLASS SELECTION */}
          {step === 'class' && (
            <motion.div
              key="step-class"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.18 }}
            >
              {/* Header */}
              <div className="text-center space-y-2.5 mb-6">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium border"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.accentPrimary,
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{stepLabel}</span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight"
                  style={{ color: tokens.textPrimary }}
                >
                  Begin Your Academic Journey
                </h2>

                <p
                  className="text-xs sm:text-sm font-body max-w-lg mx-auto leading-relaxed"
                  style={{ color: tokens.textSecondary }}
                >
                  Enter your name and choose your academic standard. You can update both anytime in Settings.
                </p>
              </div>

              {/* Name Input Field */}
              <div className="mb-6 space-y-2 max-w-md mx-auto">
                <label className="text-xs font-mono font-semibold block text-left" style={{ color: tokens.textPrimary }}>
                  What should we call you?
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" style={{ color: tokens.textMuted }} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter your name (e.g. Aryan, Ananya, Rahul...)"
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border text-sm outline-none transition-colors shadow-inner"
                    style={{
                      backgroundColor: tokens.canvas,
                      borderColor: error ? '#EF4444' : tokens.borderStrong,
                      color: tokens.textPrimary,
                    }}
                  />
                </div>
                {error && (
                  <p className="text-xs text-red-500 font-medium text-left">{error}</p>
                )}
              </div>

              {/* 2 Options Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-6">
                {/* Option 1: Class 9th */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseClass('9')}
                  className="group cursor-pointer rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between select-none shadow-xs hover:shadow-lg relative overflow-hidden text-left"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderStrong,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-200 group-hover:scale-105"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        <BookOpen className="w-6 h-6" />
                      </div>

                      <span
                        className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderSubtle,
                          color: tokens.accentPrimary,
                        }}
                      >
                        Secondary Standard
                      </span>
                    </div>

                    <div>
                      <h3
                        className="text-xl font-serif font-bold tracking-tight mb-1 group-hover:opacity-90"
                        style={{ color: tokens.textPrimary }}
                      >
                        Class 9th (CBSE)
                      </h3>
                      <p
                        className="text-xs font-body leading-relaxed"
                        style={{ color: tokens.textSecondary }}
                      >
                        Complete CBSE curriculum: Mathematics, Science, Social Science, Hindi, English & Computer with precision revision decks.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-6 pt-3 border-t flex items-center justify-between text-xs font-semibold w-full"
                    style={{
                      borderColor: tokens.borderSubtle,
                      color: tokens.accentPrimary,
                    }}
                  >
                    <span>Select Class 9th</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.button>

                {/* Option 2: Class 11th */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseClass('11')}
                  className="group cursor-pointer rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between select-none shadow-xs hover:shadow-lg relative overflow-hidden text-left"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderStrong,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-200 group-hover:scale-105"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        <Atom className="w-6 h-6" />
                      </div>

                      <span
                        className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderSubtle,
                          color: tokens.accentPrimary,
                        }}
                      >
                        Choose Stream &amp; Subjects
                      </span>
                    </div>

                    <div>
                      <h3
                        className="text-xl font-serif font-bold tracking-tight mb-1 group-hover:opacity-90"
                        style={{ color: tokens.textPrimary }}
                      >
                        Class 11th (CBSE)
                      </h3>
                      <p
                        className="text-xs font-body leading-relaxed"
                        style={{ color: tokens.textSecondary }}
                      >
                        Pick your stream (Science, Commerce, or Humanities) and choose the exact subjects you want to track.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-6 pt-3 border-t flex items-center justify-between text-xs font-semibold w-full"
                    style={{
                      borderColor: tokens.borderSubtle,
                      color: tokens.accentPrimary,
                    }}
                  >
                    <span>Select Class 11th</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.button>
              </div>

              {/* Footer Note */}
              <div
                className="pt-4 border-t text-center flex items-center justify-center gap-2 text-xs"
                style={{
                  borderColor: tokens.borderSubtle,
                  color: tokens.textMuted,
                }}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>You can switch your class, subjects, and name anytime from Settings.</span>
              </div>
            </motion.div>
          )}

          {/* STEP 2: CLASS 11 STREAM SELECTION */}
          {step === 'stream' && (
            <motion.div
              key="step-stream"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {initialStep === 'class' && (
                <button
                  type="button"
                  onClick={() => setStep('class')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.textSecondary,
                  }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Class Selection</span>
                </button>
              )}

              <div className="text-center space-y-2">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium border"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.accentPrimary,
                  }}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{stepLabel}</span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
                  style={{ color: tokens.textPrimary }}
                >
                  Choose Your Class 11th Stream
                </h2>

                <p
                  className="text-xs sm:text-sm font-body max-w-lg mx-auto leading-relaxed"
                  style={{ color: tokens.textSecondary }}
                >
                  Select your academic stream to customize your Athenaeum syllabus tracker and study workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Stream 1: Science */}
                <motion.button
                  type="button"
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseStream('science')}
                  className="group cursor-pointer rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between text-left shadow-xs hover:shadow-md"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.accentPrimary,
                    boxShadow: `0 0 0 1px ${tokens.ringColor}`,
                  }}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        <Atom className="w-5 h-5" />
                      </div>
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        Available
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-serif font-bold" style={{ color: tokens.textPrimary }}>
                        Science
                      </h3>
                      <p className="text-xs leading-relaxed mt-1" style={{ color: tokens.textSecondary }}>
                        Physics, Chemistry, Maths, Biology, English, Hindi Core / Elective &amp; Computer Science.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 pt-3 border-t flex items-center justify-between text-xs font-semibold w-full"
                    style={{
                      borderColor: tokens.borderSubtle,
                      color: tokens.accentPrimary,
                    }}
                  >
                    <span>Pick Subjects</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.button>

                {/* Stream 2: Commerce */}
                <motion.button
                  type="button"
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseStream('commerce')}
                  className="group cursor-pointer rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between text-left shadow-xs hover:shadow-md"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.accentPrimary,
                    boxShadow: `0 0 0 1px ${tokens.ringColor}`,
                  }}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <span
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: tokens.accentSoftBg,
                          borderColor: tokens.borderStrong,
                          color: tokens.accentPrimary,
                        }}
                      >
                        Available
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-serif font-bold" style={{ color: tokens.textPrimary }}>
                        Commerce
                      </h3>
                      <p className="text-xs leading-relaxed mt-1" style={{ color: tokens.textSecondary }}>
                        Accountancy, Business Studies, Economics, English &amp; 9 academic electives.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 pt-3 border-t flex items-center justify-between text-xs font-semibold w-full"
                    style={{
                      borderColor: tokens.borderSubtle,
                      color: tokens.accentPrimary,
                    }}
                  >
                    <span>Pick Subjects</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.button>

                {/* Stream 3: Humanities */}
                <motion.button
                  type="button"
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseStream('humanities')}
                  className="group cursor-pointer rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between text-left shadow-xs hover:shadow-md"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                  }}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.borderSubtle,
                          color: tokens.textSecondary,
                        }}
                      >
                        <Landmark className="w-5 h-5" />
                      </div>
                      <span
                        className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: tokens.surface,
                          borderColor: tokens.borderSubtle,
                          color: tokens.textMuted,
                        }}
                      >
                        Coming Soon
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-serif font-bold" style={{ color: tokens.textPrimary }}>
                        Humanities
                      </h3>
                      <p className="text-xs leading-relaxed mt-1" style={{ color: tokens.textSecondary }}>
                        History, Political Science, Geography, Sociology &amp; Psychology.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 pt-3 border-t flex items-center justify-between text-xs font-semibold w-full"
                    style={{
                      borderColor: tokens.borderSubtle,
                      color: tokens.textMuted,
                    }}
                  >
                    <span>View Status</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 2B: COMING SOON VIEW FOR COMMERCE & HUMANITIES */}
          {step === 'coming-soon' && (
            <motion.div
              key="step-coming-soon"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="py-4 text-center space-y-6"
            >
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={() => setStep('stream')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.textSecondary,
                  }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Streams</span>
                </button>
              </div>

              <div
                className="w-16 h-16 rounded-2xl border mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: tokens.accentSoftBg,
                  borderColor: tokens.borderStrong,
                  color: tokens.accentPrimary,
                }}
              >
                <Clock className="w-8 h-8" />
              </div>

              <div className="space-y-2.5 max-w-md mx-auto">
                <span
                  className="inline-block text-[11px] font-mono uppercase tracking-wider font-bold px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.accentPrimary,
                  }}
                >
                  Class 11th · {comingSoonStream === 'commerce' ? 'Commerce' : 'Humanities'} Stream
                </span>

                <h2
                  className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
                  style={{ color: tokens.textPrimary }}
                >
                  Coming Soon...
                </h2>

                <p className="text-xs sm:text-sm font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
                  We are carefully crafting the complete NCERT syllabus tracker, revision vault, and mistake book for Class 11th{' '}
                  <strong>{comingSoonStream === 'commerce' ? 'Commerce' : 'Humanities'}</strong>. Stay tuned — it will be available soon!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('stream')}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all hover:brightness-95 active:scale-95"
                  style={{
                    backgroundColor: tokens.accentPrimary,
                    color: tokens.accentText,
                  }}
                >
                  Choose Another Stream
                </button>

                {initialStep === 'class' && (
                  <button
                    type="button"
                    onClick={() => setStep('class')}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all hover:brightness-95 active:scale-95"
                    style={{
                      backgroundColor: tokens.canvas,
                      borderColor: tokens.borderStrong,
                      color: tokens.textPrimary,
                    }}
                  >
                    Switch Class
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 3: CLASS 11 SCIENCE SUBJECT MULTI-SELECT */}
          {step === 'subjects' && (
            <motion.div
              key="step-subjects"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                {initialStep !== 'subjects' ? (
                  <button
                    type="button"
                    onClick={() => setStep('stream')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-opacity hover:opacity-80"
                    style={{
                      backgroundColor: tokens.canvas,
                      borderColor: tokens.borderSubtle,
                      color: tokens.textSecondary,
                    }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change Stream</span>
                  </button>
                ) : (
                  <div />
                )}

                <span
                  className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg border"
                  style={{
                    backgroundColor: tokens.accentSoftBg,
                    borderColor: tokens.borderStrong,
                    color: tokens.accentPrimary,
                  }}
                >
                  {selectedSubjects.length} of {activeStreamSubjectIds.length} Selected
                </span>
              </div>

              <div className="text-center space-y-1.5">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium border"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.accentPrimary,
                  }}
                >
                  {selectedStream === 'commerce' ? (
                    <Briefcase className="w-3.5 h-3.5" />
                  ) : (
                    <Atom className="w-3.5 h-3.5" />
                  )}
                  <span>{stepLabel}</span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
                  style={{ color: tokens.textPrimary }}
                >
                  Select Your {activeStreamLabel} Subjects
                </h2>

                <p
                  className="text-xs sm:text-sm font-body max-w-lg mx-auto leading-relaxed"
                  style={{ color: tokens.textSecondary }}
                >
                  Choose one or as many subjects as you study. Only your selected subjects will appear in your Progress Tracker.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeStreamPresets.map((preset) => {
                  const isExactMatch =
                    preset.subjectIds.length === selectedSubjects.length &&
                    preset.subjectIds.every((id) => selectedSubjects.includes(id));
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubjects(preset.subjectIds);
                        setSubjectError(null);
                      }}
                      className="text-[11px] font-mono font-semibold px-3 py-1.5 rounded-lg border transition-all active:scale-95"
                      style={{
                        backgroundColor: isExactMatch ? tokens.accentPrimary : tokens.canvas,
                        borderColor: isExactMatch ? tokens.accentPrimary : tokens.borderSubtle,
                        color: isExactMatch ? tokens.accentText : tokens.textSecondary,
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                {selectedSubjects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSubjects([])}
                    className="text-[11px] font-mono font-medium px-2.5 py-1.5 rounded-lg border transition-opacity hover:opacity-80"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: tokens.borderSubtle,
                      color: tokens.textMuted,
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Subject Toggle Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeStreamSubjectOptions.map((subject) => {
                  const isSelected = selectedSubjects.includes(subject.id);
                  const isHindiCourse = isClass11HindiCourseId(subject.id);
                  const hindiCourseId = isHindiCourse ? (subject.id as Class11HindiCourseId) : null;
                  const courseBooks = hindiCourseId ? CLASS_11_HINDI_BOOKS[hindiCourseId] : [];
                  const activeBookIds = hindiCourseId ? selectedHindiBooks[hindiCourseId] : [];
                  const displayChapterCount = hindiCourseId
                    ? getSelectedHindiChapterCount(hindiCourseId, isSelected ? activeBookIds : undefined)
                    : subject.chapterCount;

                  return (
                    <div
                      key={subject.id}
                      className={`rounded-xl border transition-all duration-150 ${
                        isHindiCourse && isSelected ? 'sm:col-span-2' : ''
                      }`}
                      style={{
                        backgroundColor: isSelected ? tokens.accentSoftBg : tokens.canvas,
                        borderColor: isSelected ? tokens.accentPrimary : tokens.borderSubtle,
                        boxShadow: isSelected ? `0 0 0 1.5px ${tokens.ringColor}` : 'none',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleSubject(subject.id)}
                        aria-pressed={isSelected}
                        className="w-full p-3.5 rounded-xl text-left flex items-center justify-between gap-3 active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors"
                            style={{
                              backgroundColor: isSelected ? tokens.accentPrimary : tokens.surface,
                              borderColor: isSelected ? tokens.accentPrimary : tokens.borderSubtle,
                              color: isSelected ? tokens.accentText : tokens.accentPrimary,
                            }}
                          >
                            {getSubjectIcon(subject.id)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className="text-sm font-serif font-bold truncate"
                                style={{ color: tokens.textPrimary }}
                              >
                                {subject.name}
                              </span>
                              {subject.codeBadge && (
                                <span
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0"
                                  style={{
                                    backgroundColor: tokens.surface,
                                    borderColor: tokens.borderSubtle,
                                    color: tokens.accentPrimary,
                                  }}
                                >
                                  {subject.codeBadge}
                                </span>
                              )}
                              <span
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0"
                                style={{
                                  backgroundColor: tokens.surface,
                                  borderColor: tokens.borderSubtle,
                                  color: tokens.textMuted,
                                }}
                              >
                                {displayChapterCount} Ch
                              </span>
                            </div>
                            <span
                              className="text-[11px] font-body block truncate mt-0.5"
                              style={{ color: tokens.textSecondary }}
                            >
                              {subject.tagline}
                            </span>
                          </div>
                        </div>

                        <div
                          className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            backgroundColor: isSelected ? tokens.accentPrimary : tokens.surface,
                            borderColor: isSelected ? tokens.accentPrimary : tokens.borderStrong,
                          }}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </div>
                      </button>

                      {/* Per-Book Selector for Hindi Core / Hindi Elective */}
                      {hindiCourseId && isSelected && (
                        <div
                          className="px-3.5 pb-3.5 pt-2.5 border-t space-y-2.5"
                          style={{ borderColor: tokens.borderSubtle }}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span
                              className="text-[11px] font-mono font-semibold"
                              style={{ color: tokens.accentPrimary }}
                            >
                              Choose {subject.name} Books (1, 2, or all 3)
                            </span>
                            <span className="text-[10px] font-mono" style={{ color: tokens.textMuted }}>
                              {activeBookIds.length} of {courseBooks.length} Books Selected
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {courseBooks.map((book) => {
                              const isBookSelected = activeBookIds.includes(book.id);
                              return (
                                <button
                                  key={book.id}
                                  type="button"
                                  onClick={() => handleToggleHindiBook(hindiCourseId, book.id)}
                                  aria-pressed={isBookSelected}
                                  aria-label={`${subject.name}: ${book.hindiTitle} (${book.englishTitle})`}
                                  className="p-2.5 rounded-lg border text-left flex items-start justify-between gap-2 transition-all active:scale-[0.98]"
                                  style={{
                                    backgroundColor: isBookSelected ? tokens.surface : 'transparent',
                                    borderColor: isBookSelected ? tokens.accentPrimary : tokens.borderSubtle,
                                    opacity: isBookSelected ? 1 : 0.72,
                                  }}
                                >
                                  <div className="min-w-0">
                                    <span
                                      className="text-xs font-serif font-bold block leading-snug"
                                      style={{ color: tokens.textPrimary }}
                                    >
                                      {book.hindiTitle}
                                    </span>
                                    <span
                                      className="text-[10px] font-mono block mt-0.5"
                                      style={{ color: tokens.textSecondary }}
                                    >
                                      {book.chapterCount} Ch · {book.subtitle}
                                    </span>
                                  </div>
                                  <span
                                    className="w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0"
                                    style={{
                                      backgroundColor: isBookSelected ? tokens.accentPrimary : tokens.surface,
                                      borderColor: isBookSelected ? tokens.accentPrimary : tokens.borderStrong,
                                    }}
                                  >
                                    {isBookSelected && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {bookNotice[hindiCourseId] && (
                            <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                              {bookNotice[hindiCourseId]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {subjectError && (
                <p className="text-xs text-red-500 font-medium text-center">{subjectError}</p>
              )}

              {/* Confirm CTA */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleConfirmSubjects}
                  disabled={selectedSubjects.length === 0}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all hover:brightness-95 active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: tokens.accentPrimary,
                    color: tokens.accentText,
                  }}
                >
                  <span>
                    {selectedSubjects.length === 0
                      ? 'Select at least 1 Subject'
                      : `Start Tracking (${selectedSubjects.length} ${selectedSubjects.length === 1 ? 'Subject' : 'Subjects'})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-center" style={{ color: tokens.textMuted }}>
                  You can add or remove tracked subjects anytime from Settings.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
