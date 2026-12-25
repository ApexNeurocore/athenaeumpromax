import React, { createContext, useContext, useEffect, useRef } from 'react';
import {
  BackNavigationController,
  createBrowserHistoryAdapter,
} from '../utils/navigationHistory';

const BackNavigationContext = createContext<BackNavigationController | null>(null);

export const BackNavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const controllerRef = useRef<BackNavigationController | null>(null);

  if (!controllerRef.current) {
    controllerRef.current = new BackNavigationController(createBrowserHistoryAdapter());
  }

  useEffect(() => {
    const controller = controllerRef.current;
    controller?.start();
    return () => {
      controller?.destroy();
    };
  }, []);

  return (
    <BackNavigationContext.Provider value={controllerRef.current}>
      {children}
    </BackNavigationContext.Provider>
  );
};

/**
 * Registers an active UI step (section, subject, chapter, modal, drawer, etc.)
 * on the browser History stack so pressing the phone/browser Back button steps
 * back exactly one level instead of closing the webpage.
 *
 * Pass `stepKey = null` when the step is inactive.
 */
export function useBackStep(
  stepKey: string | null,
  onBack: () => void,
  hashSegment?: string
): void {
  const controller = useContext(BackNavigationContext);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!controller || !stepKey) return;

    const segment = hashSegment ?? stepKey.split(':').pop() ?? stepKey;
    controller.push(stepKey, segment, () => {
      onBackRef.current();
    });

    return () => {
      controller.remove(stepKey);
    };
  }, [controller, stepKey, hashSegment]);
}
