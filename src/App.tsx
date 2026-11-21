import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ThemeMode, ActiveSection, ProgressBarStyle, ThemePalette, AcademicClass } from './types/theme';
import { getTokens } from './theme/themeConfig';
import { CLASS_9_SYLLABUS, SyllabusSubject, calculateSyllabusStats } from './data/class9Syllabus';
import { CLASS_11_SYLLABUS } from './data/class11Syllabus';
import { Navigation } from './components/Navigation';
import { SplashLoader } from './components/SplashLoader';
import { ClassSelectionModal } from './components/ClassSelectionModal';
import { LandingPage } from './pages/LandingPage';
import { SyllabusHubPage } from './pages/SyllabusHubPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { DailyGoalsPage } from './pages/DailyGoalsPage';
import { NotesVaultPage } from './pages/NotesVaultPage';
import { BreathingResetPage } from './pages/BreathingResetPage';
import { SettingsPage } from './pages/SettingsPage';
import { ErrorBookPage } from './pages/ErrorBookPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthModal } from './components/AuthModal';
import {
  fetchCloudSyllabusMap,
  saveCloudSyllabusMap,
  fetchCloudUserData,
  saveCloudUserData,
  fetchCloudErrorBook,
  saveCloudErrorBook,
  fetchCloudDailyGoals,
  saveCloudDailyGoals,
  subscribeToCloudSyllabus,
  subscribeToCloudUserData,
  SyllabusCompletionMap
} from './services/cloudSync';
import { motion, AnimatePresence } from 'motion/react';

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
        const record = map[key] || map[legacyKey];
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

  const handleSelectSection = (sec: ActiveSection) => {
    if (activeSection === 'home') {
      homeScrollPos.current = window.scrollY;
    }
    setActiveSection(sec);
  };

  const handleBackToHome = () => {
    setActiveSection('home');
  };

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

  // Class 11 Syllabus state (persisted with auto-sync to ensure exact NCERT chapters & stages)
  const [class11Syllabus, setClass11Syllabus] = useState<SyllabusSubject[]>(() => {
    const saved = localStorage.getItem('athenaeum_class11_syllabus');
    if (saved) {
      try {
        const parsed: SyllabusSubject[] = JSON.parse(saved);
        const expectedIds = ['physics', 'chemistry', 'maths', 'biology', 'english', 'hindi', 'cs'];
        const hasAll = expectedIds.every((id) => parsed.some((s) => s.id === id));
        if (hasAll) {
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

  // Persist userName
  useEffect(() => {
    if (userName) {
      localStorage.setItem('athenaeum_user_name', userName);
    }
  }, [userName]);

  // Save selectedClass
  useEffect(() => {
    localStorage.setItem('athenaeum_selected_class', selectedClass);
  }, [selectedClass]);

  // Persist theme mode
  useEffect(() => {
    localStorage.setItem('athenaeum_theme_mode', themeMode);
  }, [themeMode]);

  // Persist theme palette
  useEffect(() => {
    localStorage.setItem('athenaeum_theme_palette', themePalette);
  }, [themePalette]);

  // Persist progress style
  useEffect(() => {
    localStorage.setItem('athenaeum_progress_style', progressStyle);
  }, [progressStyle]);

  // Persist Class 9 syllabus
  useEffect(() => {
    localStorage.setItem('athenaeum_class9_syllabus', JSON.stringify(class9Syllabus));
  }, [class9Syllabus]);

  // Persist Class 11 syllabus
  useEffect(() => {
    localStorage.setItem('athenaeum_class11_syllabus', JSON.stringify(class11Syllabus));
  }, [class11Syllabus]);

  // Active syllabus determined by selectedClass
  const activeSyllabus = selectedClass === '11' ? class11Syllabus : class9Syllabus;

  // Dynamic tokens derived from both lighting mode and color palette
  const tokens = getTokens(themeMode, themePalette);
  const stats = calculateSyllabusStats(activeSyllabus);

  // Handle first-time class onboarding selection with name
  const handleSelectFirstTimeClass = (cls: AcademicClass, name: string) => {
    const trimmed = name.trim() || 'Scholar';
    setSelectedClass(cls);
    setUserName(trimmed);
    localStorage.setItem('athenaeum_selected_class', cls);
    localStorage.setItem('athenaeum_user_name', trimmed);
    setShowClassModal(false);
    if (currentUser) {
      updateUserProfileName(trimmed).catch(() => {});
      saveCloudUserData(currentUser.uid, { userName: trimmed, displayName: trimmed, selectedClass: cls });
    }
  };

  // Single unified username update handler - syncs locally, to Firebase Auth profile, and Cloud Firestore
  const handleUpdateUserName = (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    localStorage.setItem('athenaeum_user_name', trimmed);
    if (currentUser) {
      setSyncStatus('syncing');
      updateUserProfileName(trimmed).catch((e) => console.warn('Could not update Auth displayName', e));
      saveCloudUserData(currentUser.uid, { userName: trimmed, displayName: trimmed })
        .then(() => {
          setSyncStatus('saved');
          setTimeout(() => setSyncStatus('idle'), 2000);
        })
        .catch(() => setSyncStatus('error'));
    }
  };

  // Called when user logs in or creates account via AuthModal (Google or Email)
  const handleNameLinked = (linkedName: string) => {
    const trimmed = linkedName.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    localStorage.setItem('athenaeum_user_name', trimmed);
    if (currentUser) {
      updateUserProfileName(trimmed).catch(() => {});
      saveCloudUserData(currentUser.uid, { userName: trimmed, displayName: trimmed });
    }
  };

  const isCloudSyncReady = useRef(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');

  // Stable callback for splash loader finish (prevents restarts on re-render)
  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Cloud sync user profile (Avatar, Name, Class) & Syllabus (Authoritative Source of Truth) on login
  useEffect(() => {
    if (!currentUser) {
      isCloudSyncReady.current = false;
      return;
    }

    setShowFirstTimeAuthModal(false);
    localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
    setSyncStatus('syncing');

    const syncUserData = async () => {
      try {
        // 1. Fetch user profile from Cloud
        const cloudUser = await fetchCloudUserData(currentUser.uid);
        
        // Single unified identity resolution:
        // Cloud profile -> Firebase Auth -> Local name -> Default
        let unifiedName = '';
        if (cloudUser && cloudUser.userName && cloudUser.userName.trim()) {
          unifiedName = cloudUser.userName.trim();
        } else if (currentUser.displayName && currentUser.displayName.trim()) {
          unifiedName = currentUser.displayName.trim();
        } else if (userName && userName.trim()) {
          unifiedName = userName.trim();
        } else {
          unifiedName = 'Scholar';
        }

        setUserName(unifiedName);
        localStorage.setItem('athenaeum_user_name', unifiedName);

        // Keep Auth profile displayName and Firestore document synchronized with this single entity
        if (currentUser.displayName !== unifiedName) {
          updateUserProfileName(unifiedName).catch(() => {});
        }
        if (!cloudUser || cloudUser.userName !== unifiedName) {
          saveCloudUserData(currentUser.uid, { userName: unifiedName, displayName: unifiedName });
        }

        // Avatar sync
        if (cloudUser && cloudUser.userAvatarId) {
          setUserAvatarId(cloudUser.userAvatarId);
          localStorage.setItem('athenaeum_user_avatar', cloudUser.userAvatarId);
        } else if (userAvatarId) {
          await saveCloudUserData(currentUser.uid, { userAvatarId });
        }

        // Selected Class sync
        if (cloudUser && cloudUser.selectedClass) {
          setSelectedClass(cloudUser.selectedClass);
          localStorage.setItem('athenaeum_selected_class', cloudUser.selectedClass);
        }

        // 2. Fetch Class 9 Syllabus from Cloud (Authoritative master)
        const cloudSyllabusMap9 = await fetchCloudSyllabusMap(currentUser.uid, '9');
        if (cloudSyllabusMap9 !== null) {
          // Cloud is the master source of truth! Reopened stages are faithfully respected.
          const syncedSyllabus9 = applyCompletionMap(CLASS_9_SYLLABUS, cloudSyllabusMap9);
          setClass9Syllabus(syncedSyllabus9);
          localStorage.setItem('athenaeum_class9_syllabus', JSON.stringify(syncedSyllabus9));
        } else {
          // Brand new user only: seed cloud once with existing local progress
          const localMap9 = extractCompletionMap(class9Syllabus);
          if (Object.keys(localMap9).length > 0) {
            await saveCloudSyllabusMap(currentUser.uid, '9', localMap9);
          }
        }

        // 3. Fetch Class 11 Syllabus from Cloud (Authoritative master)
        const cloudSyllabusMap11 = await fetchCloudSyllabusMap(currentUser.uid, '11');
        if (cloudSyllabusMap11 !== null) {
          // Cloud is the master source of truth!
          const syncedSyllabus11 = applyCompletionMap(CLASS_11_SYLLABUS, cloudSyllabusMap11);
          setClass11Syllabus(syncedSyllabus11);
          localStorage.setItem('athenaeum_class11_syllabus', JSON.stringify(syncedSyllabus11));
        } else {
          // Brand new user only: seed cloud once with existing local progress
          const localMap11 = extractCompletionMap(class11Syllabus);
          if (Object.keys(localMap11).length > 0) {
            await saveCloudSyllabusMap(currentUser.uid, '11', localMap11);
          }
        }

        // 4. Fetch and Sync Error Book across devices (Class 9 & 11)
        const cloudErrors9 = await fetchCloudErrorBook(currentUser.uid, '9');
        if (cloudErrors9 !== null) {
          localStorage.setItem('athenaeum_error_book_9', JSON.stringify(cloudErrors9));
          localStorage.setItem('athenaeum_error_book', JSON.stringify(cloudErrors9));
        } else {
          try {
            const savedLocal9 = localStorage.getItem('athenaeum_error_book_9') || localStorage.getItem('athenaeum_error_book');
            if (savedLocal9) {
              const parsed = JSON.parse(savedLocal9);
              if (Array.isArray(parsed) && parsed.length > 0) {
                await saveCloudErrorBook(currentUser.uid, '9', parsed);
              }
            }
          } catch {}
        }

        const cloudErrors11 = await fetchCloudErrorBook(currentUser.uid, '11');
        if (cloudErrors11 !== null) {
          localStorage.setItem('athenaeum_error_book_11', JSON.stringify(cloudErrors11));
        } else {
          try {
            const savedLocal11 = localStorage.getItem('athenaeum_error_book_11');
            if (savedLocal11) {
              const parsed = JSON.parse(savedLocal11);
              if (Array.isArray(parsed) && parsed.length > 0) {
                await saveCloudErrorBook(currentUser.uid, '11', parsed);
              }
            }
          } catch {}
        }

        // 5. Fetch and Sync Today's Priorities & Rhythm / Daily Goals (Class 9 & 11)
        const cloudGoals9 = await fetchCloudDailyGoals(currentUser.uid, '9');
        if (cloudGoals9 !== null) {
          localStorage.setItem('athenaeum_daily_planning_goals_9', JSON.stringify(cloudGoals9));
        } else {
          try {
            const savedLocalGoals9 = localStorage.getItem('athenaeum_daily_planning_goals_9');
            if (savedLocalGoals9) {
              const parsed = JSON.parse(savedLocalGoals9);
              if (Array.isArray(parsed) && parsed.length > 0) {
                await saveCloudDailyGoals(currentUser.uid, '9', parsed);
              }
            }
          } catch {}
        }

        const cloudGoals11 = await fetchCloudDailyGoals(currentUser.uid, '11');
        if (cloudGoals11 !== null) {
          localStorage.setItem('athenaeum_daily_planning_goals_11', JSON.stringify(cloudGoals11));
        } else {
          try {
            const savedLocalGoals11 = localStorage.getItem('athenaeum_daily_planning_goals_11');
            if (savedLocalGoals11) {
              const parsed = JSON.parse(savedLocalGoals11);
              if (Array.isArray(parsed) && parsed.length > 0) {
                await saveCloudDailyGoals(currentUser.uid, '11', parsed);
              }
            }
          } catch {}
        }

        isCloudSyncReady.current = true;
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus('idle'), 2500);
      } catch (err) {
        console.error('Failed to sync user data from cloud:', err);
        setSyncStatus('error');
      }
    };

    syncUserData();
  }, [currentUser]);

  // Real-time multi-device subscription (Event-driven, ZERO polling)
  useEffect(() => {
    if (!currentUser) return;

    // Listen to real-time syllabus changes (e.g. stage reopened or completed on other device)
    const unsubscribeSyllabus = subscribeToCloudSyllabus(currentUser.uid, selectedClass, (updatedMap) => {
      if (selectedClass === '11') {
        setClass11Syllabus((_prev) => {
          const synced = applyCompletionMap(CLASS_11_SYLLABUS, updatedMap);
          localStorage.setItem('athenaeum_class11_syllabus', JSON.stringify(synced));
          return synced;
        });
      } else {
        setClass9Syllabus((_prev) => {
          const synced = applyCompletionMap(CLASS_9_SYLLABUS, updatedMap);
          localStorage.setItem('athenaeum_class9_syllabus', JSON.stringify(synced));
          return synced;
        });
      }
    });

    // Listen to real-time profile changes (username & avatar changed on other device)
    const unsubscribeProfile = subscribeToCloudUserData(currentUser.uid, (data) => {
      if (data.userName && data.userName.trim()) {
        const cloudName = data.userName.trim();
        setUserName((prev) => {
          if (prev !== cloudName) {
            localStorage.setItem('athenaeum_user_name', cloudName);
            return cloudName;
          }
          return prev;
        });
      }
      if (data.userAvatarId) {
        setUserAvatarId((prev) => {
          if (prev !== data.userAvatarId) {
            localStorage.setItem('athenaeum_user_avatar', data.userAvatarId!);
            return data.userAvatarId!;
          }
          return prev;
        });
      }
    });

    return () => {
      unsubscribeSyllabus();
      unsubscribeProfile();
    };
  }, [currentUser, selectedClass]);

  // Switch class handler (from Settings)
  const handleSwitchClass = (cls: AcademicClass) => {
    setSelectedClass(cls);
    localStorage.setItem('athenaeum_selected_class', cls);
    if (currentUser) {
      saveCloudUserData(currentUser.uid, { selectedClass: cls });
    }
  };

  // Mark stage as completed and timestamp it
  const handleCompleteStage = (subjectId: string, chapterId: string, stageId: string) => {
    const timestamp = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const updateFn = (prev: SyllabusSubject[]) => {
      const updated = prev.map((sub) => {
        if (sub.id !== subjectId) return sub;

        const updatedChapters = sub.chapters.map((ch) => {
          if (ch.id !== chapterId) return ch;

          const updatedStages = ch.stages.map((st) => {
            if (st.id !== stageId) return st;
            return {
              ...st,
              completed: true,
              completedAt: timestamp,
            };
          });

          return { ...ch, stages: updatedStages };
        });

        return { ...sub, chapters: updatedChapters };
      });

      // Directly sync to cloud in real-time
      if (currentUser) {
        setSyncStatus('syncing');
        const map = extractCompletionMap(updated);
        saveCloudSyllabusMap(currentUser.uid, selectedClass, map)
          .then(() => {
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('idle'), 2000);
          })
          .catch(() => setSyncStatus('error'));
      }

      return updated;
    };

    if (selectedClass === '11') {
      setClass11Syllabus(updateFn);
    } else {
      setClass9Syllabus(updateFn);
    }
  };

  // Reopen stage back to active
  const handleReopenStage = (subjectId: string, chapterId: string, stageId: string) => {
    const updateFn = (prev: SyllabusSubject[]) => {
      const updated = prev.map((sub) => {
        if (sub.id !== subjectId) return sub;

        const updatedChapters = sub.chapters.map((ch) => {
          if (ch.id !== chapterId) return ch;

          const updatedStages = ch.stages.map((st) => {
            if (st.id !== stageId) return st;
            return {
              ...st,
              completed: false,
              completedAt: undefined,
            };
          });

          return { ...ch, stages: updatedStages };
        });

        return { ...sub, chapters: updatedChapters };
      });

      // Directly sync to cloud in real-time
      if (currentUser) {
        setSyncStatus('syncing');
        const map = extractCompletionMap(updated);
        saveCloudSyllabusMap(currentUser.uid, selectedClass, map)
          .then(() => {
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('idle'), 2000);
          })
          .catch(() => setSyncStatus('error'));
      }

      return updated;
    };

    if (selectedClass === '11') {
      setClass11Syllabus(updateFn);
    } else {
      setClass9Syllabus(updateFn);
    }
  };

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
          <AuthModal
            tokens={tokens}
            isOpen={true}
            isFirstTimePrompt={true}
            currentUserName={userName}
            onNameLinked={handleNameLinked}
            onClose={() => {
              setShowFirstTimeAuthModal(false);
              localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
            }}
            onContinueAsGuest={() => {
              setShowFirstTimeAuthModal(false);
              localStorage.setItem('athenaeum_auth_prompt_dismissed', 'true');
            }}
          />
        )}
      </AnimatePresence>

      {/* First-Time User Class Selection Dialog (Shown after auth decision if never chosen) */}
      <AnimatePresence>
        {!showSplash && !showFirstTimeAuthModal && showClassModal && (
          <ClassSelectionModal
            tokens={tokens}
            initialName={userName}
            onSelectClass={handleSelectFirstTimeClass}
          />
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
              onSelectSection={handleSelectSection}
            />
          )}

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
              userName={userName}
              setUserName={handleUpdateUserName}
              userAvatarId={userAvatarId}
              setUserAvatarId={(id) => {
                setUserAvatarId(id);
                localStorage.setItem('athenaeum_user_avatar', id);
                if (currentUser) {
                  saveCloudUserData(currentUser.uid, { userAvatarId: id });
                }
              }}
              onBack={handleBackToHome}
            />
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
                onClick={() => setActiveSection('home')}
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

      {/* Cloud Authentication & Sync Dialog */}
      <AuthModal
        tokens={tokens}
        isOpen={isAuthModalOpen}
        currentUserName={userName}
        onNameLinked={handleNameLinked}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppWorkspace />
    </AuthProvider>
  );
}
