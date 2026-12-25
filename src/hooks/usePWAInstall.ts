import { useEffect, useState, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallPlatform = 'ios' | 'android' | 'desktop';

export function detectIOSUserAgent(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  // Modern iPadOS reports as Macintosh with touch points
  if (ua.includes('macintosh') && maxTouchPoints > 1) return true;
  return false;
}

export function detectInstallPlatform(userAgent: string, maxTouchPoints = 0): InstallPlatform {
  if (detectIOSUserAgent(userAgent, maxTouchPoints)) return 'ios';
  if (/android/i.test(userAgent)) return 'android';
  return 'desktop';
}

export function detectStandaloneMode(
  matchMediaFn?: (query: string) => { matches: boolean },
  navigatorStandalone?: boolean
): boolean {
  if (navigatorStandalone === true) return true;
  if (matchMediaFn) {
    try {
      if (matchMediaFn('(display-mode: standalone)').matches) return true;
      if (matchMediaFn('(display-mode: fullscreen)').matches) return true;
    } catch {
      // Ignore matchMedia errors in restricted environments
    }
  }
  return false;
}

// Keep latest beforeinstallprompt globally so lazy-loaded views (like SettingsPage)
// also see the install prompt even if it fired before they mounted.
let capturedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptSubscribers = new Set<(event: BeforeInstallPromptEvent | null) => void>();

function notifyPromptSubscribers(event: BeforeInstallPromptEvent | null) {
  capturedDeferredPrompt = event;
  promptSubscribers.forEach((cb) => cb(event));
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    notifyPromptSubscribers(e as BeforeInstallPromptEvent);
  });

  window.addEventListener('appinstalled', () => {
    notifyPromptSubscribers(null);
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => capturedDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return detectStandaloneMode(
      window.matchMedia?.bind(window),
      (window.navigator as unknown as { standalone?: boolean }).standalone
    );
  });
  const [platform, setPlatform] = useState<InstallPlatform>(() => {
    if (typeof window === 'undefined') return 'desktop';
    return detectInstallPlatform(window.navigator.userAgent, window.navigator.maxTouchPoints);
  });

  useEffect(() => {
    setIsInstalled(
      detectStandaloneMode(
        window.matchMedia?.bind(window),
        (window.navigator as unknown as { standalone?: boolean }).standalone
      )
    );
    setPlatform(detectInstallPlatform(window.navigator.userAgent, window.navigator.maxTouchPoints));

    const handlePromptChange = (evt: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(evt);
    };
    promptSubscribers.add(handlePromptChange);

    // Sync in case prompt arrived between render and effect
    if (capturedDeferredPrompt !== deferredPrompt) {
      setDeferredPrompt(capturedDeferredPrompt);
    }

    const handleAppInstalled = () => {
      setIsInstalled(true);
      notifyPromptSubscribers(null);
    };

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
      }
    };

    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneQuery?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      promptSubscribers.delete(handlePromptChange);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneQuery?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, [deferredPrompt]);

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = deferredPrompt || capturedDeferredPrompt;
    if (!promptEvent) return 'unavailable';

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      notifyPromptSubscribers(null);
      return 'accepted';
    }
    return 'dismissed';
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    platform,
    install,
  };
}
