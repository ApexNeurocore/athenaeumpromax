import React, { useEffect, useState } from 'react';
import { ColorTokens } from '../types/theme';
import { WifiOff } from 'lucide-react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

interface OfflineIndicatorProps {
  tokens: ColorTokens;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ tokens }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium shadow-lg"
      style={{
        backgroundColor: tokens.surface,
        borderColor: tokens.borderStrong,
        color: tokens.textPrimary,
      }}
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-500 shrink-0" />
      <span>Offline Mode &mdash; Cached study data active</span>
    </div>
  );
};
