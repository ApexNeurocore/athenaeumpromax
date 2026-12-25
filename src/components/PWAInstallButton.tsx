import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ColorTokens } from '../types/theme';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useBackStep } from '../contexts/BackNavigationContext';
import { Download, Smartphone, Share, MoreVertical, PlusSquare, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PWAInstallButtonProps {
  tokens: ColorTokens;
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  tokens,
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useBackStep(
    showGuideModal ? `pwa-install-guide-${variant}` : null,
    () => setShowGuideModal(false),
    'install-app'
  );

  // Suppress header install button automatically when running in standalone/installed mode
  if (isInstalled && variant === 'header') {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuideModal(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[44px] px-3 py-2 rounded-xl border flex items-center gap-2 transition-all duration-200 hover:brightness-95 active:scale-95 shadow-xs"
          style={{
            backgroundColor: tokens.accentSoftBg,
            borderColor: tokens.borderStrong,
            color: tokens.accentPrimary,
          }}
          aria-label="Install Athenaeum as an app"
          title="Install Athenaeum on your phone or device"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline text-xs font-semibold">Install App</span>
        </button>
      ) : (
        <div
          className="p-5 sm:p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: tokens.canvas,
            borderColor: tokens.borderStrong,
          }}
        >
          <div className="flex items-start justify-between gap-4 flex-col sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div
                className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider"
                style={{ color: tokens.accentPrimary }}
              >
                <Smartphone className="w-4 h-4" />
                <span>Mobile App Installation</span>
              </div>
              <h4
                className="text-base sm:text-lg font-serif font-bold"
                style={{ color: tokens.textPrimary }}
              >
                {isInstalled ? 'Athenaeum App Installed' : 'Install Athenaeum on Your Phone'}
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: tokens.textSecondary }}>
                {isInstalled
                  ? 'You are already running Athenaeum in standalone app mode with full offline support.'
                  : 'Add Athenaeum to your home screen for full-screen distraction-free study, faster loading, and offline access.'}
              </p>
            </div>

            {isInstalled ? (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0"
                style={{
                  backgroundColor: tokens.accentSoftBg,
                  borderColor: tokens.borderStrong,
                  color: tokens.accentPrimary,
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Installed</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleInstallClick}
                className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs transition-all hover:brightness-95 active:scale-95 shrink-0"
                style={{
                  backgroundColor: tokens.accentPrimary,
                  color: tokens.accentText,
                }}
              >
                <Download className="w-4 h-4" />
                <span>{isInstallable ? 'Install App Now' : 'How to Install'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Guided Mobile / Browser Install Modal (portaled to document.body so header backdrop-blur never clips fixed positioning) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showGuideModal && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowGuideModal(false)}
                  className="absolute inset-0 bg-black/55 backdrop-blur-xs"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.18 }}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="pwa-install-guide-title"
                  className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl space-y-5"
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.borderStrong,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: tokens.accentSoftBg,
                      borderColor: tokens.borderStrong,
                      color: tokens.accentPrimary,
                    }}
                  >
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <span
                      className="text-[11px] font-mono uppercase tracking-wider font-semibold block"
                      style={{ color: tokens.accentPrimary }}
                    >
                      Install Mobile App
                    </span>
                    <h3
                      id="pwa-install-guide-title"
                      className="text-lg font-serif font-bold tracking-tight"
                      style={{ color: tokens.textPrimary }}
                    >
                      {isIOS
                        ? 'Install on iPhone / iPad'
                        : isAndroid
                        ? 'Install on Android Phone'
                        : 'Install Athenaeum App'}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="p-1.5 rounded-xl border hover:opacity-75 transition-opacity"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: tokens.borderSubtle,
                    color: tokens.textSecondary,
                  }}
                  aria-label="Close install instructions"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="rounded-xl border p-4 space-y-3 text-xs sm:text-sm leading-relaxed"
                style={{
                  backgroundColor: tokens.canvas,
                  borderColor: tokens.borderSubtle,
                  color: tokens.textSecondary,
                }}
              >
                {isIOS ? (
                  <>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        1
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        Tap the <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Share</strong> button in Safari&rsquo;s bottom toolbar.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        2
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        Scroll down and tap <strong className="inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen</strong>, then tap <strong>Add</strong>.
                      </p>
                    </div>
                  </>
                ) : isAndroid ? (
                  <>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        1
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        Open this link in <strong>Chrome</strong> and tap the{' '}
                        <strong className="inline-flex items-center gap-0.5">
                          <MoreVertical className="w-3.5 h-3.5 inline" /> Menu
                        </strong>{' '}
                        icon in the top-right corner.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        2
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm to place Athenaeum on your phone.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        1
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        <strong>On Android (Chrome):</strong> Tap the{' '}
                        <MoreVertical className="w-3.5 h-3.5 inline" /> menu &rarr;{' '}
                        <strong>Install app</strong> / <strong>Add to Home screen</strong>.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        2
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        <strong>On iPhone / iPad (Safari):</strong> Tap{' '}
                        <Share className="w-3.5 h-3.5 inline" /> <strong>Share</strong> &rarr;{' '}
                        <strong>Add to Home Screen</strong>.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                        style={{ backgroundColor: tokens.accentSoftBg, color: tokens.accentPrimary }}
                      >
                        3
                      </span>
                      <p style={{ color: tokens.textPrimary }}>
                        <strong>On Desktop (Chrome / Edge):</strong> Click the{' '}
                        <strong>Install</strong> icon inside the browser address bar.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-all hover:brightness-95 active:scale-95"
                style={{
                  backgroundColor: tokens.accentPrimary,
                  color: tokens.accentText,
                }}
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
