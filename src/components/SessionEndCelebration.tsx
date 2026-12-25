import React, { useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export type CelebrationVariant = 'standard' | 'encore' | 'aurora';

interface SessionEndCelebrationProps {
  burstKey: number;
  variant: CelebrationVariant;
  accentColor: string;
  onComplete?: () => void;
}

interface ConfettiPiece {
  id: number;
  xStart: number; // viewport %
  xDrift: number; // px
  yEnd: number; // vh
  size: number;
  rotation: number;
  delay: number;
  duration: number;
  color: string;
  shape: 'rect' | 'circle' | 'diamond';
}

const PALETTES: Record<CelebrationVariant, string[]> = {
  standard: ['#D9A441', '#E6BE68', '#C86D51', '#7A9A87', '#F4EAD5'],
  encore: ['#E5B84B', '#F7D774', '#C48A2D', '#FFF3C4', '#D97B4A'],
  aurora: ['#5FA8A0', '#7E9CE0', '#B388D9', '#E6BE68', '#E07A8C'],
};

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Plays a gentle celebratory chime via Web Audio API.
 * Silently no-ops if audio is blocked or unsupported.
 */
export function playCelebrationChime(variant: CelebrationVariant): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs =
      variant === 'aurora'
        ? [523.25, 659.25, 783.99, 987.77, 1046.5]
        : variant === 'encore'
          ? [440, 554.37, 659.25, 880, 1108.73]
          : [523.25, 659.25, 783.99, 1046.5];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.95);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1800);
  } catch {
    // Ignore audio errors silently
  }
}

export const SessionEndCelebration: React.FC<SessionEndCelebrationProps> = ({
  burstKey,
  variant,
  accentColor,
  onComplete,
}) => {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (burstKey === 0 || prefersReducedMotion) return [];
    const count = variant === 'encore' ? 56 : variant === 'aurora' ? 48 : 34;
    const palette = [accentColor, ...PALETTES[variant]];

    return Array.from({ length: count }, (_, i) => {
      const s = burstKey * 100 + i + 1;
      const shapeRoll = pseudoRandom(s + 5);
      return {
        id: i,
        xStart: 6 + pseudoRandom(s) * 88,
        xDrift: (pseudoRandom(s + 1) - 0.5) * 140,
        yEnd: 92 + pseudoRandom(s + 2) * 20,
        size: 6 + pseudoRandom(s + 3) * 7,
        rotation: (pseudoRandom(s + 4) - 0.5) * 720,
        delay: pseudoRandom(s + 6) * 0.35,
        duration: 1.9 + pseudoRandom(s + 7) * 1.1,
        color: palette[i % palette.length],
        shape: shapeRoll < 0.45 ? 'rect' : shapeRoll < 0.78 ? 'circle' : 'diamond',
      };
    });
  }, [burstKey, variant, accentColor, prefersReducedMotion]);

  useEffect(() => {
    if (burstKey === 0) return;
    const timeout = window.setTimeout(() => {
      onComplete?.();
    }, prefersReducedMotion ? 100 : 3400);
    return () => window.clearTimeout(timeout);
  }, [burstKey, onComplete, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {burstKey > 0 && pieces.length > 0 && (
        <div
          key={burstKey}
          aria-hidden="true"
          data-testid="session-end-confetti"
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
        >
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              initial={{
                opacity: 0,
                x: 0,
                y: -24,
                rotate: 0,
                scale: 0.75,
              }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: p.xDrift,
                y: `${p.yEnd}vh`,
                rotate: p.rotation,
                scale: [0.75, 1, 1, 0.85],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.2, 0.7, 0.3, 1],
              }}
              className="fixed top-0 block will-change-transform"
              style={{
                left: `${p.xStart}%`,
                width: p.shape === 'rect' ? p.size * 1.3 : p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius:
                  p.shape === 'circle' ? '9999px' : p.shape === 'diamond' ? '2px' : '2px',
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};
