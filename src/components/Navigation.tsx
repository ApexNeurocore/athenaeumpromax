import React from 'react';
import { ThemeMode, ColorTokens, AcademicClass } from '../types/theme';
import { Sun, Moon, GraduationCap, Cloud, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AvatarIcon } from './AvatarIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface NavigationProps {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  tokens: ColorTokens;
  overallPercentage: number;
  selectedClass: AcademicClass;
  onOpenAuth: () => void;
  userAvatarId?: string;
  userName?: string;
  syncStatus?: 'idle' | 'syncing' | 'saved' | 'error';
}

export const Navigation: React.FC<NavigationProps> = ({
  themeMode,
  setThemeMode,
  tokens,
  overallPercentage,
  selectedClass,
  onOpenAuth,
  userAvatarId,
  userName,
  syncStatus = 'idle',
}) => {
  const { currentUser } = useAuth();
  return (
    <header
      className="sticky top-0 z-40 transition-colors duration-200 border-b backdrop-blur-md"
      style={{
        backgroundColor: themeMode === 'light' ? 'rgba(250, 248, 245, 0.92)' : 'rgba(16, 22, 20, 0.92)',
        borderColor: tokens.borderSubtle,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Zone 1: Single element brand title */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-xs"
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.borderStrong,
              color: tokens.accentPrimary,
            }}
          >
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1
              className="text-lg sm:text-xl font-serif font-bold tracking-tight leading-none"
              style={{ color: tokens.textPrimary }}
            >
              Athenaeum
            </h1>
            <span
              className="text-[11px] font-body block opacity-75 mt-0.5"
              style={{ color: tokens.textMuted }}
            >
              {selectedClass === '9' ? "Sister's Study Sanctuary" : 'Senior Academic Sanctuary'}
            </span>
          </div>
        </div>

        {/* Zone 2: Quiet Center / Context Badge */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono" style={{ color: tokens.textSecondary }}>
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tokens.accentPrimary }} />
          <span>Class {selectedClass}th Syllabus</span>
          <span aria-hidden="true" style={{ color: tokens.textMuted }}>·</span>
          <span className="font-semibold" style={{ color: tokens.textPrimary }}>{overallPercentage.toFixed(2)}% Completed</span>
        </div>

        {/* Zone 3: Top right corner - Install App, Cloud Sync & Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* In-App PWA Install Button (auto-hides when already installed) */}
          <PWAInstallButton tokens={tokens} variant="header" />

          {/* Cloud Sync / Account Button */}
          <button
            onClick={onOpenAuth}
            className="min-h-[44px] px-3 py-2 rounded-xl border flex items-center gap-2 transition-all duration-200 hover:brightness-95 active:scale-95 shadow-xs"
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.borderStrong,
              color: tokens.textPrimary,
            }}
            title={currentUser ? `Signed in as ${userName || currentUser.displayName || currentUser.email}` : 'Sign in to sync your study progress to cloud'}
          >
            {currentUser ? (
              <>
                <AvatarIcon avatarId={userAvatarId} size={22} />
                <span className="hidden sm:inline text-xs font-medium max-w-[100px] truncate">
                  {(userName || currentUser.displayName || 'Scholar').split(' ')[0]}
                </span>
                {syncStatus === 'syncing' ? (
                  <span title="Syncing to Cloud...">
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-500" />
                  </span>
                ) : syncStatus === 'saved' ? (
                  <span title="Saved to Cloud ✓">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  </span>
                ) : syncStatus === 'error' ? (
                  <span className="w-2 h-2 rounded-full bg-red-500 shadow-xs" title="Sync issue (saved locally)" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-xs" title="Cloud Active" />
                )}
              </>
            ) : (
              <>
                <AvatarIcon avatarId={userAvatarId} size={20} />
                <span className="hidden sm:inline text-xs font-medium">Cloud Sync</span>
              </>
            )}
          </button>

          {/* Theme Mode Toggle */}
          <button
            onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border flex items-center gap-2 transition-all duration-200 hover:brightness-95 active:scale-95 shadow-xs"
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.borderStrong,
              color: tokens.textPrimary,
            }}
            aria-label={`Switch to ${themeMode === 'light' ? 'Night Library (Dark)' : 'Day Study (Light)'} mode`}
            title={`Switch to ${themeMode === 'light' ? 'Night Library (Dark)' : 'Day Study (Light)'} mode`}
          >
            {themeMode === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-emerald-950" />
                <span className="hidden md:inline text-xs font-medium">Night Mode</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-300" />
                <span className="hidden md:inline text-xs font-medium">Day Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
