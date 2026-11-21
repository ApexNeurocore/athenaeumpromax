import React, { useState } from 'react';
import { ColorTokens } from '../types/theme';
import { useAuth } from '../contexts/AuthContext';
import {
  X,
  Cloud,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Mail,
  Lock,
  User,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  KeyRound,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  tokens: ColorTokens;
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete?: () => void;
  isFirstTimePrompt?: boolean;
  onContinueAsGuest?: () => void;
  currentUserName?: string;
  onNameLinked?: (name: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  tokens,
  isOpen,
  onClose,
  onSyncComplete,
  isFirstTimePrompt = false,
  onContinueAsGuest,
  currentUserName = '',
  onNameLinked,
}) => {
  const { currentUser, signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword, signOutUser } = useAuth();
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(currentUserName || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGuestWarning, setShowGuestWarning] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const user = await signInWithGoogle();
      const unifiedName = user.displayName || currentUserName || user.email?.split('@')[0] || 'Scholar';
      if (onNameLinked) onNameLinked(unifiedName);
      if (onSyncComplete) onSyncComplete();
      onClose();
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setErrorMsg('Google Sign-In is not enabled yet in your Firebase project! In Firebase Console → Authentication → "Sign-in method" tab → Click "Google" → Toggle Enable ON → Pick Support Email → Click Save. (You can also sign in with Email below right now!)');
      } else if (err.code === 'auth/unauthorized-domain') {
        const hostname = window.location.hostname;
        setErrorMsg(`Domain not authorized: Please add "${hostname}" in Firebase Console → Authentication → Settings tab → "Authorized domains". Or log in with Email below.`);
      } else if (err.code === 'auth/popup-blocked') {
        setErrorMsg('Your browser blocked the sign-in popup. Please allow popups for this site, or sign in using Email & Password below.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setErrorMsg('The Google sign-in window was closed. Click again when ready.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        setErrorMsg('Sign-in was interrupted. Please click Continue with Google once more.');
      } else {
        setErrorMsg(err.message || 'Google sign-in could not be completed. You can use Email/Password below.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    if (authMode === 'signup' && password.length < 6) {
      setErrorMsg('Password should be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'signup') {
        const chosenName = displayName.trim() || currentUserName.trim() || 'Scholar';
        const user = await signUpWithEmail(email.trim(), password, chosenName);
        if (onNameLinked) onNameLinked(chosenName);
      } else {
        const user = await signInWithEmail(email.trim(), password);
        const unifiedName = user.displayName || currentUserName || user.email?.split('@')[0] || 'Scholar';
        if (onNameLinked) onNameLinked(unifiedName);
      }
      if (onSyncComplete) onSyncComplete();
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please check your credentials or click "Forgot Password?".');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('An account already exists with this email. Try switching to Sign In.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid email address.');
      } else {
        setErrorMsg(err.message || 'Authentication failed.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim()) {
      setErrorMsg('Please enter your email address to receive a password reset link.');
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword(email.trim());
      setResetEmailSent(true);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setErrorMsg('No registered account was found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid email address.');
      } else {
        setErrorMsg(err.message || 'Failed to send password reset email. Please verify the email and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md rounded-3xl border p-6 sm:p-7 shadow-2xl space-y-5"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.borderStrong,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: tokens.canvas,
                borderColor: tokens.borderStrong,
                color: tokens.accentPrimary,
              }}
            >
              {authMode === 'reset' ? <KeyRound className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold" style={{ color: tokens.accentPrimary }}>
                {authMode === 'reset' ? 'Password Recovery' : isFirstTimePrompt ? 'Welcome to Athenaeum' : 'Athenaeum Cloud'}
              </span>
              <h2 className="text-xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                {currentUser
                  ? 'Your Cloud Account'
                  : authMode === 'reset'
                  ? 'Reset Password'
                  : isFirstTimePrompt
                  ? 'Connect Your Study Cloud'
                  : 'Sign in to Athenaeum'}
              </h2>
            </div>
          </div>

          {!isFirstTimePrompt && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl border hover:opacity-75 transition-opacity"
              style={{
                backgroundColor: tokens.canvas,
                borderColor: tokens.borderSubtle,
                color: tokens.textSecondary,
              }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {showGuestWarning ? (
          /* Guest Mode Warning Screen */
          <div className="space-y-4 py-1">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-bold text-lg" style={{ color: tokens.textPrimary }}>
                Study Data Backup Warning
              </h3>
              <p className="text-xs sm:text-sm font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
                You are continuing without cloud sync. All your syllabus completion marks, Error Book mistake notes, and daily rhythms will <strong>ONLY be saved on this browser's local memory</strong>.
              </p>
            </div>

            <div
              className="p-3.5 rounded-2xl border text-xs font-body space-y-1.5"
              style={{
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                borderColor: 'rgba(245, 158, 11, 0.25)',
                color: tokens.textPrimary,
              }}
            >
              <p className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>Clearing browser history or cookies will permanently delete your progress.</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>Progress will not sync to your phone, tablet, or secondary laptops.</span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowGuestWarning(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-medium text-white shadow-xs transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: tokens.accentPrimary,
                  borderColor: tokens.borderStrong,
                }}
              >
                Return & Sign In
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onContinueAsGuest) onContinueAsGuest();
                  onClose();
                }}
                className="py-2.5 px-4 rounded-xl border text-xs font-mono font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                style={{
                  borderColor: tokens.borderSubtle,
                  color: tokens.textSecondary,
                }}
              >
                Continue without Backup
              </button>
            </div>
          </div>
        ) : currentUser ? (
          /* Logged In View */
          <div className="space-y-5">
            <div
              className="p-4 rounded-2xl border flex items-center gap-4"
              style={{
                backgroundColor: tokens.canvas,
                borderColor: tokens.borderSubtle,
              }}
            >
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'User'}
                  className="w-14 h-14 rounded-full border object-cover shrink-0"
                  style={{ borderColor: tokens.accentPrimary }}
                />
              ) : (
                <div
                  className="w-14 h-14 rounded-full border flex items-center justify-center text-lg font-serif font-bold shrink-0 text-white"
                  style={{ backgroundColor: tokens.accentPrimary, borderColor: tokens.borderStrong }}
                >
                  {((currentUserName || currentUser.displayName || currentUser.email || 'S')[0]).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h3 className="font-serif font-bold text-base truncate" style={{ color: tokens.textPrimary }}>
                  {currentUserName || currentUser.displayName || 'Athenaeum Scholar'}
                </h3>
                <p className="text-xs font-mono truncate" style={{ color: tokens.textMuted }}>
                  {currentUser.email}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Cloud Sync Active & Preserved</span>
                </div>
              </div>
            </div>

            <div
              className="p-3.5 rounded-xl border text-xs font-body space-y-1.5"
              style={{
                backgroundColor: tokens.canvas,
                borderColor: tokens.borderSubtle,
                color: tokens.textSecondary,
              }}
            >
              <div className="flex items-center gap-2 font-medium" style={{ color: tokens.accentPrimary }}>
                <ShieldCheck className="w-4 h-4" />
                <span>Multi-Device Study Synchronization</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Your syllabus marks, mistake notes, and daily rhythms automatically sync to your Google Firebase cloud account. Open Athenaeum from any device to continue your study streak.
              </p>
            </div>

            <button
              onClick={handleSignOut}
              className="w-full py-2.5 rounded-xl border text-xs font-mono font-medium flex items-center justify-center gap-2 text-red-600 border-red-200 dark:border-red-900/50 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out of Account</span>
            </button>
          </div>
        ) : (
          /* Sign In / Sign Up Form */
          <div className="space-y-4">
            {authMode === 'reset' ? (
              /* Reset Password Mode */
              resetEmailSent ? (
                /* Success Feedback */
                <div className="space-y-4 py-1">
                  <div className="p-4 rounded-2xl border flex items-start gap-3 bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="space-y-1.5 text-xs">
                      <p className="font-semibold text-sm">Reset Link Sent Successfully</p>
                      <p className="leading-relaxed">
                        We sent a password reset link to <strong className="font-mono text-emerald-800 dark:text-emerald-300">{email}</strong>. Please check your inbox (and spam folder) and click the link to choose a new password.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setResetEmailSent(false);
                      setErrorMsg(null);
                    }}
                    className="w-full py-2.5 rounded-xl border text-xs sm:text-sm font-medium text-white flex items-center justify-center gap-2 shadow-xs hover:brightness-95 active:scale-[0.99] transition-all"
                    style={{
                      backgroundColor: tokens.accentPrimary,
                      borderColor: tokens.borderStrong,
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Sign In</span>
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handlePasswordReset}
                      className="text-xs font-mono underline hover:opacity-100 transition-opacity"
                      style={{ color: tokens.textSecondary }}
                    >
                      {isSubmitting ? 'Resending...' : "Didn't receive the email? Resend link"}
                    </button>
                  </div>
                </div>
              ) : (
                /* Reset Request Form */
                <div className="space-y-4">
                  <p className="text-xs sm:text-sm font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
                    Enter your registered email address and we'll immediately send you a secure password reset link.
                  </p>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordReset} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono block" style={{ color: tokens.textSecondary }}>
                        Account Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: tokens.textMuted }} />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="student@example.com"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs sm:text-sm font-body focus:outline-none transition-colors"
                          style={{
                            backgroundColor: tokens.canvas,
                            borderColor: tokens.borderSubtle,
                            color: tokens.textPrimary,
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 rounded-xl border font-medium text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow-xs hover:brightness-95 active:scale-[0.99] transition-all"
                      style={{
                        backgroundColor: tokens.accentPrimary,
                        borderColor: tokens.borderStrong,
                      }}
                    >
                      {isSubmitting ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <span>Send Password Reset Link</span>
                      )}
                    </button>
                  </form>

                  <div className="pt-2 text-center text-xs" style={{ color: tokens.textSecondary }}>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        setErrorMsg(null);
                      }}
                      className="inline-flex items-center gap-1.5 font-medium underline hover:opacity-100"
                      style={{ color: tokens.accentPrimary }}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                  </div>
                </div>
              )
            ) : (
              /* Sign In / Sign Up Mode */
              <>
                <p className="text-xs sm:text-sm font-body leading-relaxed" style={{ color: tokens.textSecondary }}>
                  Sign in to sync your syllabus progress, Error Book camera notes, and daily goals across all your devices in real-time.
                </p>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Google 1-Tap Button */}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoogleSignIn}
                  className="w-full py-2.5 px-4 rounded-xl border font-body text-xs sm:text-sm font-medium flex items-center justify-center gap-3 shadow-xs hover:brightness-95 active:scale-[0.99] transition-all"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderStrong,
                    color: tokens.textPrimary,
                  }}
                >
                  {/* Google G SVG */}
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isSubmitting ? 'Connecting...' : 'Continue with Google'}</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px border-t" style={{ borderColor: tokens.borderSubtle }} />
                  <span className="text-[11px] font-mono uppercase" style={{ color: tokens.textMuted }}>
                    or with email
                  </span>
                  <div className="flex-1 h-px border-t" style={{ borderColor: tokens.borderSubtle }} />
                </div>

                {/* Email Form */}
                <form onSubmit={handleEmailAuth} className="space-y-3">
                  {authMode === 'signup' && (
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono block" style={{ color: tokens.textSecondary }}>
                        Your Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: tokens.textMuted }} />
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="e.g. Aryan, Priya"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs sm:text-sm font-body focus:outline-none transition-colors"
                          style={{
                            backgroundColor: tokens.canvas,
                            borderColor: tokens.borderSubtle,
                            color: tokens.textPrimary,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono block" style={{ color: tokens.textSecondary }}>
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: tokens.textMuted }} />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@example.com"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs sm:text-sm font-body focus:outline-none transition-colors"
                        style={{
                          backgroundColor: tokens.canvas,
                          borderColor: tokens.borderSubtle,
                          color: tokens.textPrimary,
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-mono block" style={{ color: tokens.textSecondary }}>
                        Password
                      </label>
                      {authMode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('reset');
                            setErrorMsg(null);
                            setResetEmailSent(false);
                          }}
                          className="text-[11px] font-mono underline hover:opacity-100 transition-opacity cursor-pointer"
                          style={{ color: tokens.accentPrimary }}
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: tokens.textMuted }} />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs sm:text-sm font-body focus:outline-none transition-colors"
                        style={{
                          backgroundColor: tokens.canvas,
                          borderColor: tokens.borderSubtle,
                          color: tokens.textPrimary,
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl border font-medium text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow-xs hover:brightness-95 active:scale-[0.99] transition-all"
                    style={{
                      backgroundColor: tokens.accentPrimary,
                      borderColor: tokens.borderStrong,
                    }}
                  >
                    {isSubmitting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <span>{authMode === 'signup' ? 'Create Account & Sync' : 'Sign In'}</span>
                    )}
                  </button>
                </form>

                {/* Toggle sign in / sign up */}
                <div className="pt-2 text-center text-xs" style={{ color: tokens.textSecondary }}>
                  {authMode === 'signin' ? (
                    <div className="space-y-1.5">
                      <div>
                        Don't have an account yet?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('signup');
                            setErrorMsg(null);
                          }}
                          className="font-semibold underline hover:opacity-100 cursor-pointer"
                          style={{ color: tokens.accentPrimary }}
                        >
                          Sign up here
                        </button>
                      </div>
                      <div>
                        Forgot your password?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('reset');
                            setErrorMsg(null);
                            setResetEmailSent(false);
                          }}
                          className="font-medium underline hover:opacity-100 cursor-pointer"
                          style={{ color: tokens.accentPrimary }}
                        >
                          Reset Password
                        </button>
                      </div>
                    </div>
                  ) : (
                    <span>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signin');
                          setErrorMsg(null);
                        }}
                        className="font-semibold underline hover:opacity-100 cursor-pointer"
                        style={{ color: tokens.accentPrimary }}
                      >
                        Sign in here
                      </button>
                    </span>
                  )}
                </div>
              </>
            )}

            {/* Skip / Continue Without Signing In Option */}
            <div className="pt-3 border-t text-center" style={{ borderColor: tokens.borderSubtle }}>
              <button
                type="button"
                onClick={() => setShowGuestWarning(true)}
                className="text-xs font-mono underline hover:opacity-100 transition-opacity"
                style={{ color: tokens.textMuted }}
              >
                Continue without Signing In (Local Device Only) &rarr;
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
