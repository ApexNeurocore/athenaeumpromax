import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { ThemeMode, ActiveSection, ProgressBarStyle, ThemePalette, AcademicClass, Class11Stream } from './types/theme';
import { getTokens } from './theme/themeConfig';
import { CLASS_9_SYLLABUS, SyllabusSubject, calculateSyllabusStats } from './data/class9Syllabus';
import { CLASS_11_SYLLABUS } from './data/class11Syllabus';
import {
  Class11HindiBooksMap,
  DEFAULT_CLASS_11_HINDI_BOOKS,
  sanitizeSelectedClass11Subjects,
  sanitizeClass11HindiBooks,
  filterClass11Syllabus,
  formatSelectedSubjectsSummary,
} from './utils/class11Subjects';
import type { Class11OnboardingSelection } from './components/ClassSelectionModal';
import { Navigation } from './components/Navigation';
import { SplashLoader } from './components/SplashLoader';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LandingPage } from './pages/LandingPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { BackNavigationProvider, useBackStep } from './contexts/BackNavigationContext';
import {
  fetchCloudSyllabusMap,
  saveCloudSyllabusMap,
  fetchCloudUserData,
  saveCloudUserData,
  subscribeToCloudSyllabus,
  subscribeToCloudUserData,
  SyllabusCompletionMap,
  CloudUserData
} from './services/cloudSync';
import { motion, AnimatePresence } from 'motion/react';

// Code-split secondary pages and modals so initial load stays fast and lean
const SyllabusHubPage = lazy(() => import('./pages/SyllabusHubPage').then((m) => ({ default: m.SyllabusHubPage })));
const FocusTimerPage = lazy(() => import('./pages/FocusTimerPage').then((m) => ({ default: m.FocusTimerPage })));
const DailyGoalsPage = lazy(() => import('./pages/DailyGoalsPage').then((m) => ({ default: m.DailyGoalsPage })));
const NotesVaultPage = lazy(() => import('./pages/NotesVaultPage').then((m) => ({ default: m.NotesVaultPage })));
const BreathingResetPage = lazy(() => import('./pages/BreathingResetPage').then((m) => ({ default: m.BreathingResetPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const ErrorBookPage = lazy(() => import('./pages/ErrorBookPage').then((m) => ({ default: m.ErrorBookPage })));
const TestSeriesPage = lazy(() => import('./pages/TestSeriesPage').then((m) => ({ default: m.TestSeriesPage })));
const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const ClassSelectionModal = lazy(() =>
  import('./components/ClassSelectionModal').then((m) => ({ default: m.ClassSelectionModal }))
);

function updateStageCompletion(
  syllabus: SyllabusSubject[],
  subjectId: string,
  chapterId: string,
  stageId: string,
  completed: boolean,
  completedAt?: string
): SyllabusSubject[] {
  return syllabus.map((sub) => {
    if (sub.id !== subjectId) return sub;
    return {
      ...sub,
      chapters: sub.chapters.map((ch) => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          stages: ch.stages.map((st) => {
            if (st.id !== stageId) return st;
            return {
              ...st,
              completed,
              completedAt: completed ? completedAt : undefined,
            };
          }),
        };
      }),
    };
  });
}

function extractCompletionMap(syllabus: SyllabusSubject[]): SyllabusCompletionMap {
  const map: SyllabusCompletionMap = {};
  syllabus.forEach((sub) => {
    sub.chapters.forEach((ch) => {
      ch.stages.forEach((st) => {
        if (st.completed) {
          map[`${sub.id}:${ch.id}:${st.id}`] = {
            completed: true,
            completedAt: st.completedAt,
          };
        }
      });
    });
  });
  return map;
}

function applyCompletionMap(
  syllabus: SyllabusSubject[],
  map: SyllabusCompletionMap
): SyllabusSubject[] {
  return syllabus.map((sub) => ({
    ...sub,
    chapters: sub.chapters.map((ch) => ({
      ...ch,
      stages: ch.stages.map((st) => {
        const key = `${sub.id}:${ch.id}:${st.id}`;
        const legacyKey = `${sub.id}_${ch.id}_${st.id}`;
        const legacyHindiKey = sub.id === 'hindi-core' ? `hindi:${ch.id}:${st.id}` : undefined;
        const legacyHindiUnderscoreKey = sub.id === 'hindi-core' ? `hindi_${ch.id}_${st.id}` : undefined;
        const record =
          map[key] ||
          map[legacyKey] ||
          (legacyHindiKey ? map[legacyHindiKey] : undefined) ||
          (legacyHindiUnderscoreKey ? map[legacyHindiUnderscoreKey] : undefined);
        if (record && record.completed) {
          return {
            ...st,
            completed: true,
            completedAt: record.completedAt || st.completedAt || new Date().toISOString(),
          };
        }
        return {
          ...st,
          completed: false,
          completedAt: undefined,
        };
      }),
    })),
  }));
}

function AppWorkspace() {
  const { currentUser, updateUserProfileName } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // 2-second opening relaxing loading animation
  const [showSplash, setShowSplash] = useState(true);

  // User's Selected Avatar (persisted & synced to cloud)
  const [userAvatarId, setUserAvatarId] = useState<string>(() => {
    return localStorage.getItem('athenaeum_user_avatar') || 'iron-man';
  });

  // First-time cloud login prompt modal (shown only once right after splash ends)
  const [showFirstTimeAuthModal, setShowFirstTimeAuthModal] = useState<boolean>(() => {
    const dismissed = localStorage.getItem('athenaeum_auth_prompt_dismissed') === 'true';
    return !dismissed;
  });

  // User's Name (persisted - personalized across the workspace)
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('athenaeum_user_name') || '';
  });

  // Selected Class (9 or 11)
  const [selectedClass, setSelectedClass] = useState<AcademicClass>(() => {
    const saved = localStorage.getItem('athenaeum_selected_class');
    if (saved === '9' || saved === '11') return saved;
    return '9';
  });

  // Class 11 Stream ('science' & 'commerce' active; 'humanities' Coming Soon)
  const [class11Stream, setClass11Stream] = useState<Class11Stream>(() => {
    const saved = localStorage.getItem('athenaeum_class11_stream');
    if (saved === 'science' || saved === 'commerce' || saved === 'humanities') return saved;
    return 'science';
  });

  // Class 11 Tracked Subject IDs (null = legacy user -> show active stream subjects safely)
  const [class11Subjects, setClass11Subjects] = useState<string[] | null>(() => {
    try {
      const raw = localStorage.getItem('athenaeum_class11_subjects');
      if (!raw) return null;
      const savedStream = localStorage.getItem('athenaeum_class11_stream');
      const stream: Class11Stream =
        savedStream === 'commerce' ? 'commerce' : 'science';
      return sanitizeSelectedClass11Subjects(JSON.parse(raw), stream);
    } catch {
      return null;
    }
  });

  // Class 11 Selected Hindi Books per course (Core & Elective -> 1, 2, or all 3 books)
  const [class11HindiBooks, setClass11HindiBooks] = useState<Class11HindiBooksMap>(() => {
    try {
      const raw = localStorage.getItem('athenaeum_class11_hindi_books');
      if (!raw) return DEFAULT_CLASS_11_HINDI_BOOKS;
      return sanitizeClass11HindiBooks(JSON.parse(raw));
    } catch {
      return DEFAULT_CLASS_11_HINDI_BOOKS;
    }
  });

  // Modal for switching into / reconfiguring Class 11 stream & subjects from Settings
  const [showClass11SetupModal, setShowClass11SetupModal] = useState(false);

  // First-time onboarding class selection modal (shown if user has never chosen a class or entered their name)
  const [showClassModal, setShowClassModal] = useState<boolean>(() => {
    const savedClass = localStorage.getItem('athenaeum_selected_class');
    const savedName = localStorage.getItem('athenaeum_user_name');
    return !savedClass || !savedName;
  });

  // Theme mode (light / dark)
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('athenaeum_theme_mode');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  // Color Theme Palette (e.g. nordic-sage, sakura-pink, oxford-navy, etc.)
  const [themePalette, setThemePalette] = useState<ThemePalette>(() => {
    const saved = localStorage.getItem('athenaeum_theme_palette');
    if (
      saved === 'nordic-sage' ||
      saved === 'sakura-pink' ||
      saved === 'oxford-navy' ||
      saved === 'warm-terracotta' ||
      saved === 'lavender-wisteria' ||
      saved === 'slate-monochrome'
    ) {
      return saved;
    }
    return 'nordic-sage';
  });

  // Progress Bar Visual Style (persisted - defaults to Constellation Star Trail 'star')
  const [progressStyle, setProgressStyle] = useState<ProgressBarStyle>(() => {
    const saved = localStorage.getItem('athenaeum_progress_style');
    if (saved === 'straight' || saved === 'circular' || saved === 'pill' || saved === 'segmented' || saved === 'star') {
      return saved;
    }
    return 'star';
  });

  // Current active view: defaults to serene 'home' landing page
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');

  // Track scroll position on the home landing page so returning preserves exact scroll location
  const homeScrollPos = useRef<number>(0);

  // Set browser scroll restoration to manual
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  // Continuously record scroll position on the home landing page
  useEffect(() => {
    if (activeSection === 'home') {
      const handleScroll = () => {
        homeScrollPos.current = window.scrollY;
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [activeSection]);

  const handleSelectSection = useCallback((sec: ActiveSection) => {
    setActiveSection((prev) => {
      if (prev === 'home') {
        homeScrollPos.current = window.scrollY;
      }
      return sec;
    });
  }, []);

  const handleBackToHome = useCallback(() => {
    setActiveSection('home');
  }, []);

  // Register browser/phone Back steps for active section and Cloud Sync modal
  useBackStep(
    activeSection !== 'home' ? `section:${activeSection}` : null,
    handleBackToHome,
    activeSection
  );

  useBackStep(
    isAuthModalOpen ? 'modal:auth' : null,
    () => setIsAuthModalOpen(false),
    'auth'
  );

  useBackStep(
    showClass11SetupModal ? 'modal:class11-setup' : null,
    () => setShowClass11SetupModal(false),
    'class11-setup'
  );

  // Ensure new section opens from the starting/top (0), and returning to home restores exact scroll position
  useEffect(() => {
    if (activeSection === 'home') {
      const savedY = homeScrollPos.current;
      window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
      const rAF = requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
      });
      return () => cancelAnimationFrame(rAF);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      const rAF = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
      return () => cancelAnimationFrame(rAF);
    }
  }, [activeSection]);

  // Class 9 Syllabus state (persisted with smart auto-sync for Mathematics chapters 1 to 8)
  const [class9Syllabus, setClass9Syllabus] = useState<SyllabusSubject[]>(() => {
    const saved = localStorage.getItem('athenaeum_class9_syllabus');
    if (saved) {
      try {
        const parsed: SyllabusSubject[] = JSON.parse(saved);
        const mathSubject = parsed.find((s) => s.id === 'maths');
        const needsMathsUpdate =
          !mathSubject ||
          mathSubject.chapters.length !== 14 ||
          !mathSubject.chapters.some((c) => c.id === 'math-ch-2');

        if (needsMathsUpdate) {
          const completedMap = new Map<string, { completed: boolean; completedAt?: string }>();
          parsed.forEach((sub) => {
            sub.chapters.forEach((ch) => {
              ch.stages.forEach((st) => {
                if (st.completed) {
                  completedMap.set(`${sub.id}_${ch.id}_${st.id}`, {
                    completed: true,
                    completedAt: st.completedAt,
                  });
                }
              });
            });
          });

          return CLASS_9_SYLLABUS.map((sub) => ({
            ...sub,
            chapters: sub.chapters.map((ch) => ({
              ...ch,
              stages: ch.stages.map((st) => {
                const key = `${sub.id}_${ch.id}_${st.id}`;
                const savedState = completedMap.get(key);
                if (savedState) {
                  return {
                    ...st,
                    completed: savedState.completed,
                    completedAt: savedState.completedAt,
                  };
                }
                return st;
              }),
            })),
          }));
        }
        return parsed;
      } catch {
        return CLASS_9_SYLLABUS;
      }
    }
    return CLASS_9_SYLLABUS;
  });

  // Class 11 Syllabus state (persisted with auto-sync to ensure exact NCERT chapters & stages, preserving legacy Hindi Core checkmarks)
  const [class11Syllabus, setClass11Syllabus] = useState<SyllabusSubject[]>(() => {
    const saved = localStorage.getItem('athenaeum_class11_syllabus');
    if (saved) {
      try {
        const parsed: SyllabusSubject[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const completedMap = new Map<string, { completed: boolean; completedAt?: string }>();
          parsed.forEach((sub) => {
            const normalizedSubId = sub.id === 'hindi' ? 'hindi-core' : sub.id;
            sub.chapters.forEach((ch) => {
              ch.stages.forEach((st) => {
                if (st.completed) {
                  completedMap.set(`${normalizedSubId}_${ch.id}_${st.id}`, {
                    completed: true,
                    completedAt: st.completedAt,
                  });
                }
              });
            });
          });

          return CLASS_11_SYLLABUS.map((sub) => ({
            ...sub,
            chapters: sub.chapters.map((ch) => ({
              ...ch,
              stages: ch.stages.map((st) => {
                const key = `${sub.id}_${ch.id}_${st.id}`;
                const savedState = completedMap.get(key);
                if (savedState) {
                  return {
                    ...st,
                    completed: savedState.completed,
                    completedAt: savedState.completedAt,
                  };
                }
                return st;
              }),
            })),
          }));
        }
      } catch {
        return CLASS_11_SYLLABUS;
      }
    }
    return CLASS_11_SYLLABUS;
  });

  // Keep refs in sync for mount-skipped persistence and side-effect-free handlers
  const userNameRef = useRef(userName);
  userNameRef.current = userName;
  const userAvatarIdRef = useRef(userAvatarId);
  userAvatarIdRef.current = userAvatarId;
  const class9SyllabusRef = useRef(class9Syllabus);
  class9SyllabusRef.current = class9Syllabus;
  const class11StreamRef = useRef(class11Stream);
  class11StreamRef.current = class11Stream;
  const class11SyllabusRef = useRef(class11Syllabus);
  class11SyllabusRef.current = class11Syllabus;
  const syllabus9MountedRef = useRef(false);
  const syllabus11MountedRef = useRef(false);

  // Persist userName
  useEffect(() => {
    if (userName) {
      try {
        localStorage.setItem('athenaeum_user_name', userName);
      } catch {}
    }
  }, [userName]);

  // Save selectedClass
  useEffect(() => {
    try {
      localStorage.setItem('athenaeum_selected_class', selectedClass);
    } catch {}
  }, [selectedClass]);

  // Persist theme mode
  useEffect(() => {
    try {
      localStorage.setItem('athenaeum_theme_mode', themeMode);
    } catch {}
  }, [themeMode]);

  // Persist theme palette
  useEffect(() => {
    try {
      localStorage.setItem('athenaeum_theme_palette', themePalette);
    } catch {}
  }, [themePalette]);

  // Persist progress style
  useEffect(() => {
    try {
      localStorage.setItem('athenaeum_progress_style', progressStyle);
    } catch {}
  }, [progressStyle]);

  // Persist Class 9 syllabus (skip redundant serialization on initial mount)
  useEffect(() => {
    if (!syllabus9MountedRef.current) {
      syllabus9MountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem('athenaeum_class9_syllabus', JSON.stringify(class9Syllabus));
    } catch {}
  }, [class9Syllabus]);

  // Persist Class 11 syllabus (skip redundant serialization on initial mount)
  useEffect(() => {
    if (!syllabus11MountedRef.current) {
      syllabus11MountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem('athenaeum_class11_syllabus', JSON.stringify(class11Syllabus));
    } catch {}
  }, [class11Syllabus]);

  // Active syllabus determined by selectedClass (filtered by chosen Class 11 stream, subjects & Hindi books)
  const filteredClass11Syllabus = useMemo(
    () => filterClass11Syllabus(class11Syllabus, class11Subjects, class11HindiBooks, class11Stream),
    [class11Syllabus, class11Subjects, class11HindiBooks, class11Stream]
  );
  const activeSyllabus = selectedClass === '11' ? filteredClass11Syllabus : class9Syllabus;
  const trackedSubjectSummary = useMemo(
    () => (selectedClass === '11' ? formatSelectedSubjectsSummary(class11Subjects, class11Stream) : undefined),
    [selectedClass, class11Subjects, class11Stream]
  );

  // Dynamic tokens & stats memoized to avoid unnecessary recalculations across renders
  const tokens = useMemo(() => getTokens(themeMode, themePalette), [themeMode, themePalette]);
  const stats = useMemo(() => calculateSyllabusStats(activeSyllabus), [activeSyllabus]);

  // Keep mobile browser status bar / PWA title bar color synced with the active theme
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', tokens.canvas);
    }
  }, [tokens.canvas]);

  const currentUid = currentUser?.uid ?? null;
  const currentUserDisplayName = currentUser?.displayName ?? null;
  const isCloudSyncReady = useRef(false);
  const lastSyncedUidRef = useRef<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');
  const syncStatusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleSyncStatusReset = useCallback((delayMs = 2000) => {
    if (syncStatusTimerRef.current) {
      clearTimeout(syncStatusTimerRef.current);
    }
    syncStatusTimerRef.current = setTimeout(() => {
      setSyncStatus('idle');
      syncStatusTimerRef.current = null;
    }, delayMs);
  }, []);

  useEffect(() => {
    return () => {
      if (syncStatusTimerRef.current) {
        clearTimeout(syncStatusTimerRef.current);
      }
    };
  }, []);

  // Handle first-time class onboarding selection with name (and Class 11 stream/subjects when applicable)
  const handleSelectFirstTimeClass = useCallback(
    (cls: AcademicClass, name: string, class11Selection?: Class11OnboardingSelection) => {
      const trimmed = name.trim() || 'Scholar';
      setSelectedClass(cls);
      setUserName(trimmed);
      try {
        localStorage.setItem('athenaeum_selected_class', cls);
        localStorage.setItem('athenaeum_user_name', trimmed);
      } catch {}

      const cloudPatch: Partial<CloudUserData> = {
        userName: trimmed,
        displayName: trimmed,
        selectedClass: cls,
      };

      if (cls === '11' && class11Selection) {
        const sanitized = sanitizeSelectedClass11Subjects(
          class11Selection.subjects,
          class11Selection.stream
        );
        const sanitizedBooks = sanitizeClass11HindiBooks(class11Selection.hindiBooks);
        setClass11Stream(class11Selection.stream);
        setClass11Subjects(sanitized);
        setClass11HindiBooks(sanitizedBooks);
        try {
          localStorage.setItem('athenaeum_class11_stream', class11Selection.stream);
          if (sanitized) {
            localStorage.setItem('athenaeum_class11_subjects', JSON.stringify(sanitized));
          }
          localStorage.setItem('athenaeum_class11_hindi_books', JSON.stringify(sanitizedBooks));
        } catch {}
        cloudPatch.class11Stream = class11Selection.stream;
        if (sanitized) {
          cloudPatch.class11Subjects = sanitized;
        }
        cloudPatch.class11HindiBooks = sanitizedBooks;
      }

      setShowClassModal(false);
      setShowClass11SetupModal(false);
      if (currentUid) {
        updateUserProfileName(trimmed).catch(() => {});
        saveCloudUserData(currentUid, cloudPatch);
      }
    },
    [currentUid, updateUserProfileName]
  );

  // Update Class 11 tracked subjects from Settings
  const handleUpdateClass11Subjects = useCallback(
    (subjects: string[]) => {
      const sanitized = sanitizeSelectedClass11Subjects(subjects, class11Stream);
      if (!sanitized || sanitized.length === 0) return;
      setClass11Subjects(sanitized);
      try {
        localStorage.setItem('athenaeum_class11_subjects', JSON.stringify(sanitized));
      } catch {}
      if (currentUid) {
        setSyncStatus('syncing');
        saveCloudUserData(currentUid, { class11Stream, class11Subjects: sanitized })
          .then(() => {
            setSyncStatus('saved');
            scheduleSyncStatusReset(2000);
          })
          .catch(() => setSyncStatus('error'));
      }
    },
    [currentUid, class11Stream, scheduleSyncStatusReset]
  );

  // Update Class 11 selected Hindi books (Core & Elective) from Settings
  const handleUpdateClass11HindiBooks = useCallback(
    (booksMap: Class11HindiBooksMap) => {
      const sanitizedBooks = sanitizeClass11HindiBooks(booksMap);
      setClass11HindiBooks(sanitizedBooks);
      try {
        localStorage.setItem('athenaeum_class11_hindi_books', JSON.stringify(sanitizedBooks));
      } catch {}
      if (currentUid) {
        setSyncStatus('syncing');
        saveCloudUserData(currentUid, { class11HindiBooks: sanitizedBooks })
          .then(() => {
            setSyncStatus('saved');
            scheduleSyncStatusReset(2000);
          })
          .catch(() => setSyncStatus('error'));
      }
    },
    [currentUid, scheduleSyncStatusReset]
  );

  // Single unified username update handler - syncs locally, to Firebase Auth profile, and Cloud Firestore
  const handleUpdateUserName = useCallback(
    (newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      setUserName(trimmed);
      try {
        localStorage.setItem('athenaeum_user_name', trimmed);
      } catch {}
      if (currentUid) {
        setSyncStatus('syncing');
        updateUserProfileName(trimmed).catch((e) => console.warn('Could not update Auth displayName', e));
        saveCloudUserData(currentUid, { userName: trimmed, displayName: trimmed })
          .then(() => {
            setSyncStatus('saved');
            scheduleSyncStatusReset(2000);
          })
          .catch(() => setSyncStatus('error'));
      }
    },
    [currentUid, updateUserProfileName, scheduleSyncStatusReset]
  );

  // Called when user logs in or creates account via AuthModal (Google or Email)
  const handleNameLinked = useCallback(
    (linkedName: string) => {
      const trimmed = linkedName.trim();
      if (!trimmed) return;
      setUserName(trimmed);
      try {
        localStorage.setItem('athenaeum_user_name', trimmed);
      } catch {}
      if (currentUid) {
        updateUserProfileName(trimmed).catch(() => {});
        saveCloudUserData(currentUid, { userName: trimmed, displayName: trimmed });
      }
    },
    [currentUid, updateUserProfileName]
  );

  // Stable callback for splash loader finish (prevents restarts on re-render)
  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Cloud sync user profile (Avatar, Name, Class) & Syllabus on login (keyed strictly by UID)
  // Runs essential reads in parallel and defers Error Book / Daily Goals to their own on-demand subscriptions.
  useEffect(() => {
    if (!currentUid) {
      isCloudSyncReady.current = false;
      lastSyncedUidRef.current = null;
      return;
    }

    if (lastSyncedUidRef.current === currentUid) {
      return;
    }
    lastSyncedUidRef.current = currentUid;

    let cancelled = false;
    setShowFirstTimeAuthModal(false);
    try {
      localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
    } catch {}
    setSyncStatus('syncing');

    const syncUserData = async () => {
      try {
        // Fetch profile + both class syllabi in parallel (3 parallel reads instead of 7 sequential)
        const [cloudUser, cloudSyllabusMap9, cloudSyllabusMap11] = await Promise.all([
          fetchCloudUserData(currentUid),
          fetchCloudSyllabusMap(currentUid, '9'),
          fetchCloudSyllabusMap(currentUid, '11'),
        ]);

        if (cancelled) return;

        // Single unified identity resolution:
        // Cloud profile -> Firebase Auth -> Local name -> Default
        let unifiedName = '';
        if (cloudUser && cloudUser.userName && cloudUser.userName.trim()) {
          unifiedName = cloudUser.userName.trim();
        } else if (currentUserDisplayName && currentUserDisplayName.trim()) {
          unifiedName = currentUserDisplayName.trim();
        } else if (userNameRef.current && userNameRef.current.trim()) {
          unifiedName = userNameRef.current.trim();
        } else {
          unifiedName = 'Scholar';
        }

        setUserName(unifiedName);
        try {
          localStorage.setItem('athenaeum_user_name', unifiedName);
        } catch {}

        if (currentUserDisplayName !== unifiedName) {
          updateUserProfileName(unifiedName).catch(() => {});
        }

        // Batch any missing profile fields into a SINGLE Firestore write
        const profilePatch: CloudUserData = {};
        if (!cloudUser || cloudUser.userName !== unifiedName) {
          profilePatch.userName = unifiedName;
          profilePatch.displayName = unifiedName;
        }

        // Avatar sync
        if (cloudUser && cloudUser.userAvatarId) {
          setUserAvatarId(cloudUser.userAvatarId);
          try {
            localStorage.setItem('athenaeum_user_avatar', cloudUser.userAvatarId);
          } catch {}
        } else if (userAvatarIdRef.current) {
          profilePatch.userAvatarId = userAvatarIdRef.current;
        }

        // Selected Class, Stream & Class 11 Subjects sync
        if (cloudUser && cloudUser.selectedClass) {
          setSelectedClass(cloudUser.selectedClass);
          setShowClassModal(false);
          try {
            localStorage.setItem('athenaeum_selected_class', cloudUser.selectedClass);
          } catch {}
        }

        const syncedStream: Class11Stream =
          cloudUser?.class11Stream || class11StreamRef.current;

        if (cloudUser && cloudUser.class11Stream) {
          setClass11Stream(cloudUser.class11Stream);
          try {
            localStorage.setItem('athenaeum_class11_stream', cloudUser.class11Stream);
          } catch {}
        }

        if (cloudUser && Array.isArray(cloudUser.class11Subjects)) {
          const syncedSubjects = sanitizeSelectedClass11Subjects(
            cloudUser.class11Subjects,
            syncedStream
          );
          setClass11Subjects(syncedSubjects);
          try {
            if (syncedSubjects) {
              localStorage.setItem('athenaeum_class11_subjects', JSON.stringify(syncedSubjects));
            }
          } catch {}
        }

        if (cloudUser && cloudUser.class11HindiBooks) {
          const syncedBooks = sanitizeClass11HindiBooks(cloudUser.class11HindiBooks);
          setClass11HindiBooks(syncedBooks);
          try {
            localStorage.setItem('athenaeum_class11_hindi_books', JSON.stringify(syncedBooks));
          } catch {}
        }

        const pendingWrites: Promise<unknown>[] = [];
        if (Object.keys(profilePatch).length > 0) {
          pendingWrites.push(saveCloudUserData(currentUid, profilePatch));
        }

        // Class 9 Syllabus sync (Cloud is authoritative master; seed once for brand-new user)
        if (cloudSyllabusMap9 !== null) {
          const syncedSyllabus9 = applyCompletionMap(CLASS_9_SYLLABUS, cloudSyllabusMap9);
          setClass9Syllabus(syncedSyllabus9);
        } else {
          const localMap9 = extractCompletionMap(class9SyllabusRef.current);
          if (Object.keys(localMap9).length > 0) {
            pendingWrites.push(saveCloudSyllabusMap(currentUid, '9', localMap9));
          }
        }

        // Class 11 Syllabus sync
        if (cloudSyllabusMap11 !== null) {
          const syncedSyllabus11 = applyCompletionMap(CLASS_11_SYLLABUS, cloudSyllabusMap11);
          setClass11Syllabus(syncedSyllabus11);
        } else {
          const localMap11 = extractCompletionMap(class11SyllabusRef.current);
          if (Object.keys(localMap11).length > 0) {
            pendingWrites.push(saveCloudSyllabusMap(currentUid, '11', localMap11));
          }
        }

        if (pendingWrites.length > 0) {
          await Promise.all(pendingWrites);
        }

        if (cancelled) return;
        isCloudSyncReady.current = true;
        setSyncStatus('saved');
        scheduleSyncStatusReset(2500);
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to sync user data from cloud:', err);
        setSyncStatus('error');
      }
    };

    syncUserData();
    return () => {
      cancelled = true;
    };
  }, [currentUid, currentUserDisplayName, updateUserProfileName, scheduleSyncStatusReset]);

  // Real-time profile subscription (keyed strictly by UID; stays alive across class switches)
  useEffect(() => {
    if (!currentUid) return;

    const unsubscribeProfile = subscribeToCloudUserData(currentUid, (data) => {
      if (data.userName && data.userName.trim()) {
        const cloudName = data.userName.trim();
        setUserName((prev) => {
          if (prev !== cloudName) {
            try {
              localStorage.setItem('athenaeum_user_name', cloudName);
            } catch {}
            return cloudName;
          }
          return prev;
        });
      }
      if (data.userAvatarId) {
        setUserAvatarId((prev) => {
          if (prev !== data.userAvatarId) {
            try {
              localStorage.setItem('athenaeum_user_avatar', data.userAvatarId!);
            } catch {}
            return data.userAvatarId!;
          }
          return prev;
        });
      }
      const realtimeStream: Class11Stream = data.class11Stream || class11StreamRef.current;
      if (data.class11Stream) {
        setClass11Stream(data.class11Stream);
        try {
          localStorage.setItem('athenaeum_class11_stream', data.class11Stream);
        } catch {}
      }
      if (Array.isArray(data.class11Subjects)) {
        const syncedSubjects = sanitizeSelectedClass11Subjects(
          data.class11Subjects,
          realtimeStream
        );
        setClass11Subjects(syncedSubjects);
        try {
          if (syncedSubjects) {
            localStorage.setItem('athenaeum_class11_subjects', JSON.stringify(syncedSubjects));
          }
        } catch {}
      }
      if (data.class11HindiBooks) {
        const syncedBooks = sanitizeClass11HindiBooks(data.class11HindiBooks);
        setClass11HindiBooks(syncedBooks);
        try {
          localStorage.setItem('athenaeum_class11_hindi_books', JSON.stringify(syncedBooks));
        } catch {}
      }
    });

    return () => unsubscribeProfile();
  }, [currentUid]);

  // Real-time syllabus subscription for the currently active class
  useEffect(() => {
    if (!currentUid) return;

    const unsubscribeSyllabus = subscribeToCloudSyllabus(currentUid, selectedClass, (updatedMap) => {
      if (selectedClass === '11') {
        setClass11Syllabus(applyCompletionMap(CLASS_11_SYLLABUS, updatedMap));
      } else {
        setClass9Syllabus(applyCompletionMap(CLASS_9_SYLLABUS, updatedMap));
      }
    });

    return () => unsubscribeSyllabus();
  }, [currentUid, selectedClass]);

  // Switch class handler (from Settings)
  const handleSwitchClass = useCallback(
    (cls: AcademicClass) => {
      setSelectedClass(cls);
      try {
        localStorage.setItem('athenaeum_selected_class', cls);
      } catch {}
      if (currentUid) {
        saveCloudUserData(currentUid, { selectedClass: cls });
      }
    },
    [currentUid]
  );

  // Mark stage as completed and timestamp it (cloud write runs strictly once outside state updater)
  const handleCompleteStage = useCallback(
    (subjectId: string, chapterId: string, stageId: string) => {
      const timestamp = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const currentList = selectedClass === '11' ? class11SyllabusRef.current : class9SyllabusRef.current;
      const updated = updateStageCompletion(currentList, subjectId, chapterId, stageId, true, timestamp);

      if (selectedClass === '11') {
        class11SyllabusRef.current = updated;
        setClass11Syllabus(updated);
      } else {
        class9SyllabusRef.current = updated;
        setClass9Syllabus(updated);
      }

      if (currentUid) {
        setSyncStatus('syncing');
        const map = extractCompletionMap(updated);
        saveCloudSyllabusMap(currentUid, selectedClass, map)
          .then(() => {
            setSyncStatus('saved');
            scheduleSyncStatusReset(2000);
          })
          .catch(() => setSyncStatus('error'));
      }
    },
    [selectedClass, currentUid, scheduleSyncStatusReset]
  );

  // Reopen stage back to active (cloud write runs strictly once outside state updater)
  const handleReopenStage = useCallback(
    (subjectId: string, chapterId: string, stageId: string) => {
      const currentList = selectedClass === '11' ? class11SyllabusRef.current : class9SyllabusRef.current;
      const updated = updateStageCompletion(currentList, subjectId, chapterId, stageId, false);

      if (selectedClass === '11') {
        class11SyllabusRef.current = updated;
        setClass11Syllabus(updated);
      } else {
        class9SyllabusRef.current = updated;
        setClass9Syllabus(updated);
      }

      if (currentUid) {
        setSyncStatus('syncing');
        const map = extractCompletionMap(updated);
        saveCloudSyllabusMap(currentUid, selectedClass, map)
          .then(() => {
            setSyncStatus('saved');
            scheduleSyncStatusReset(2000);
          })
          .catch(() => setSyncStatus('error'));
      }
    },
    [selectedClass, currentUid, scheduleSyncStatusReset]
  );

  const handleUpdateAvatar = useCallback(
    (id: string) => {
      setUserAvatarId(id);
      try {
        localStorage.setItem('athenaeum_user_avatar', id);
      } catch {}
      if (currentUid) {
        saveCloudUserData(currentUid, { userAvatarId: id });
      }
    },
    [currentUid]
  );

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300 antialiased"
      style={{
        backgroundColor: tokens.canvas,
        color: tokens.textPrimary,
      }}
    >
      {/* 2-Second Opening Loading Animation */}
      <AnimatePresence>
        {showSplash && (
          <SplashLoader
            tokens={tokens}
            onFinish={handleFinishSplash}
          />
        )}
      </AnimatePresence>

      {/* First-Time Welcome Cloud Login Dialog (Right after splash ends, if not logged in & not dismissed) */}
      <AnimatePresence>
        {!showSplash && !currentUser && showFirstTimeAuthModal && (
          <Suspense fallback={null}>
            <AuthModal
              tokens={tokens}
              isOpen={true}
              isFirstTimePrompt={true}
              currentUserName={userName}
              onNameLinked={handleNameLinked}
              onClose={() => {
                setShowFirstTimeAuthModal(false);
                try {
                  localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
                } catch {}
              }}
              onContinueAsGuest={() => {
                setShowFirstTimeAuthModal(false);
                try {
                  localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
                } catch {}
              }}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* First-Time User Class Selection Dialog (Shown after auth decision if never chosen) */}
      <AnimatePresence>
        {!showSplash && !showFirstTimeAuthModal && showClassModal && (
          <Suspense fallback={null}>
            <ClassSelectionModal
              tokens={tokens}
              initialName={userName}
              initialStream={class11Stream}
              initialSubjects={class11Subjects}
              initialHindiBooks={class11HindiBooks}
              onSelectClass={handleSelectFirstTimeClass}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Class 11 Stream & Subject Setup Dialog (Opened from Settings) */}
      <AnimatePresence>
        {showClass11SetupModal && (
          <Suspense fallback={null}>
            <ClassSelectionModal
              tokens={tokens}
              initialName={userName || 'Scholar'}
              initialStep="stream"
              initialStream={class11Stream}
              initialSubjects={class11Subjects}
              initialHindiBooks={class11HindiBooks}
              onCancel={() => setShowClass11SetupModal(false)}
              onSelectClass={handleSelectFirstTimeClass}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* Top Bar with ALWAYS visible Dark/Light Mode Switcher on Top Right Corner & Class indicator */}
      <Navigation
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        tokens={tokens}
        overallPercentage={stats.overallPercentage}
        selectedClass={selectedClass}
        userAvatarId={userAvatarId}
        userName={userName}
        syncStatus={syncStatus}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <motion.div
          key={`${activeSection}-${themePalette}-${selectedClass}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.14 }}
        >
          {activeSection === 'home' && (
            <LandingPage
              tokens={tokens}
              userName={userName}
              selectedClass={selectedClass}
              userAvatarId={userAvatarId}
              trackedSubjectSummary={trackedSubjectSummary}
              onSelectSection={handleSelectSection}
            />
          )}

          {activeSection !== 'home' && (
            <Suspense
              fallback={
                <div className="min-h-[45vh] flex items-center justify-center">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                    style={{
                      borderColor: tokens.borderStrong,
                      borderTopColor: tokens.accentPrimary,
                    }}
                    aria-label="Loading section"
                  />
                </div>
              }
            >
              {activeSection === 'syllabus' && (
                <SyllabusHubPage
                  tokens={tokens}
                  syllabus={activeSyllabus}
                  progressStyle={progressStyle}
                  selectedClass={selectedClass}
                  userName={userName}
                  onCompleteStage={handleCompleteStage}
                  onReopenStage={handleReopenStage}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'error-book' && (
                <ErrorBookPage
                  tokens={tokens}
                  userName={userName}
                  selectedClass={selectedClass}
                  syllabus={activeSyllabus}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'test-series' && (
                <TestSeriesPage
                  tokens={tokens}
                  selectedClass={selectedClass}
                  userName={userName}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'focus-timer' && (
                <FocusTimerPage
                  tokens={tokens}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'daily-goals' && (
                <DailyGoalsPage
                  tokens={tokens}
                  selectedClass={selectedClass}
                  syllabus={activeSyllabus}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'notes-vault' && (
                <NotesVaultPage
                  tokens={tokens}
                  selectedClass={selectedClass}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'breathing' && (
                <BreathingResetPage
                  tokens={tokens}
                  onBack={handleBackToHome}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsPage
                  tokens={tokens}
                  themeMode={themeMode}
                  setThemeMode={setThemeMode}
                  themePalette={themePalette}
                  setThemePalette={setThemePalette}
                  progressStyle={progressStyle}
                  setProgressStyle={setProgressStyle}
                  selectedClass={selectedClass}
                  setSelectedClass={handleSwitchClass}
                  class11Stream={class11Stream}
                  class11Subjects={class11Subjects}
                  class11HindiBooks={class11HindiBooks}
                  onUpdateClass11Subjects={handleUpdateClass11Subjects}
                  onUpdateClass11HindiBooks={handleUpdateClass11HindiBooks}
                  onOpenClass11StreamSetup={() => setShowClass11SetupModal(true)}
                  userName={userName}
                  setUserName={handleUpdateUserName}
                  userAvatarId={userAvatarId}
                  setUserAvatarId={handleUpdateAvatar}
                  onBack={handleBackToHome}
                />
              )}
            </Suspense>
          )}
        </motion.div>
      </main>

      {/* Quiet, Soothing Footer */}
      <footer
        className="border-t py-6 transition-colors duration-200 mt-auto"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.borderSubtle,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2" style={{ color: tokens.textSecondary }}>
            <span className="font-serif font-semibold" style={{ color: tokens.textPrimary }}>
              Athenaeum
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {userName
                ? `Dedicated with love for ${userName}'s Studies`
                : (selectedClass === '9'
                    ? "Sister's Study Sanctuary · Class 9th"
                    : 'Senior Academic Workspace · Class 11th')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{themePalette.replace('-', ' ')} Theme</span>
          </div>

          <div className="flex items-center gap-3 text-xs" style={{ color: tokens.textMuted }}>
            {activeSection !== 'home' ? (
              <button
                onClick={handleBackToHome}
                className="underline hover:opacity-100"
                style={{ color: tokens.accentPrimary }}
              >
                Return to Home
              </button>
            ) : (
              <span>Take it one day at a time</span>
            )}
          </div>
        </div>
      </footer>

      {/* Subtle Offline Connectivity Indicator */}
      <OfflineIndicator tokens={tokens} />

      {/* Cloud Authentication & Sync Dialog (mounted lazily only when open) */}
      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            tokens={tokens}
            isOpen={isAuthModalOpen}
            currentUserName={userName}
            onNameLinked={handleNameLinked}
            onClose={() => setIsAuthModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BackNavigationProvider>
        <AppWorkspace />
      </BackNavigationProvider>
    </AuthProvider>
  );
}
