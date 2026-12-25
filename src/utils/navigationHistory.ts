export interface HistoryStatePayload {
  __athenaeumNav: true;
  sessionId: string;
  depth: number;
  hash: string;
}

export interface BackStackEntry {
  key: string;
  segment: string;
  onBack: () => void;
}

export interface HistoryAdapter {
  getState: () => unknown;
  pushState: (state: HistoryStatePayload, url: string) => void;
  replaceState: (state: HistoryStatePayload, url: string) => void;
  go: (delta: number) => void;
  addPopStateListener: (listener: (state: unknown) => void) => () => void;
}

export function sanitizeHashSegment(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'view';
}

export function isAthenaeumHistoryState(
  raw: unknown,
  sessionId: string
): raw is HistoryStatePayload {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<HistoryStatePayload>;
  return (
    candidate.__athenaeumNav === true &&
    candidate.sessionId === sessionId &&
    typeof candidate.depth === 'number' &&
    candidate.depth >= 0
  );
}

export function createBrowserHistoryAdapter(): HistoryAdapter {
  return {
    getState: () => window.history.state,
    pushState: (state, url) => {
      window.history.pushState(state, '', url);
    },
    replaceState: (state, url) => {
      window.history.replaceState(state, '', url);
    },
    go: (delta) => {
      window.history.go(delta);
    },
    addPopStateListener: (listener) => {
      const handler = (event: PopStateEvent) => {
        listener(event.state);
      };
      window.addEventListener('popstate', handler);
      return () => window.removeEventListener('popstate', handler);
    },
  };
}

export interface BackNavigationControllerOptions {
  sessionId?: string;
  fallbackTimeoutMs?: number;
  scheduleMicrotask?: (fn: () => void) => void;
}

/**
 * Synchronizes a LIFO stack of UI navigation steps (sections, subjects, chapters,
 * forms, and modals) with the browser's History API so that pressing the phone/browser
 * Back button always steps back exactly ONE level instead of closing the web app.
 */
export class BackNavigationController {
  private readonly adapter: HistoryAdapter;
  private readonly sessionId: string;
  private readonly fallbackTimeoutMs: number;
  private readonly scheduleMicrotaskFn: (fn: () => void) => void;

  private stack: BackStackEntry[] = [];
  private browserDepth = 0;
  private lastCommittedHash = '#home';
  private pendingGoTarget: number | null = null;
  private pendingGoTimer: ReturnType<typeof setTimeout> | null = null;
  private reconcileScheduled = false;
  private unsubscribePopState: (() => void) | null = null;
  private disposed = false;

  constructor(adapter: HistoryAdapter, options: BackNavigationControllerOptions = {}) {
    this.adapter = adapter;
    this.sessionId =
      options.sessionId ??
      `ath-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    this.fallbackTimeoutMs = options.fallbackTimeoutMs ?? 180;
    this.scheduleMicrotaskFn =
      options.scheduleMicrotask ??
      ((fn) => {
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(fn);
        } else {
          Promise.resolve().then(fn);
        }
      });
  }

  start(): void {
    if (this.unsubscribePopState || this.disposed) return;

    this.browserDepth = 0;
    this.lastCommittedHash = '#home';

    try {
      this.adapter.replaceState(
        {
          __athenaeumNav: true,
          sessionId: this.sessionId,
          depth: 0,
          hash: '#home',
        },
        '#home'
      );
    } catch {
      // Ignore restricted history environments
    }

    this.unsubscribePopState = this.adapter.addPopStateListener((state) => {
      this.handlePopState(state);
    });
  }

  destroy(): void {
    this.disposed = true;
    if (this.unsubscribePopState) {
      this.unsubscribePopState();
      this.unsubscribePopState = null;
    }
    if (this.pendingGoTimer) {
      clearTimeout(this.pendingGoTimer);
      this.pendingGoTimer = null;
    }
    this.stack = [];
  }

  getDepth(): number {
    return this.stack.length;
  }

  getBrowserDepth(): number {
    return this.browserDepth;
  }

  getStackKeys(): string[] {
    return this.stack.map((entry) => entry.key);
  }

  getCurrentHash(): string {
    return this.buildHash(this.stack.length);
  }

  push(key: string, segment: string, onBack: () => void): void {
    if (this.disposed) return;
    const cleanSegment = sanitizeHashSegment(segment);
    const existingIndex = this.stack.findIndex((entry) => entry.key === key);
    if (existingIndex !== -1) {
      this.stack[existingIndex] = {
        key,
        segment: cleanSegment,
        onBack,
      };
    } else {
      this.stack.push({
        key,
        segment: cleanSegment,
        onBack,
      });
    }
    this.scheduleReconcile();
  }

  updateHandler(key: string, onBack: () => void): void {
    const existing = this.stack.find((entry) => entry.key === key);
    if (existing) {
      existing.onBack = onBack;
    }
  }

  remove(key: string): void {
    if (this.disposed) return;
    const idx = this.stack.findIndex((entry) => entry.key === key);
    if (idx === -1) return;
    this.stack.splice(idx, 1);
    this.scheduleReconcile();
  }

  flushReconcile(): void {
    this.reconcileScheduled = false;
    this.reconcile();
  }

  private buildHash(depth: number): string {
    if (depth <= 0) return '#home';
    const segments = this.stack.slice(0, depth).map((entry) => entry.segment);
    return `#${segments.join('/')}`;
  }

  private scheduleReconcile(): void {
    if (this.reconcileScheduled || this.disposed) return;
    this.reconcileScheduled = true;
    this.scheduleMicrotaskFn(() => {
      if (this.disposed) return;
      this.reconcileScheduled = false;
      this.reconcile();
    });
  }

  private reconcile(): void {
    if (this.disposed) return;

    // Wait for any in-flight programmatic history.go(delta) to settle first so
    // pushState never races ahead of an asynchronous popstate.
    if (this.pendingGoTarget !== null) {
      return;
    }

    const desiredDepth = this.stack.length;

    if (desiredDepth > this.browserDepth) {
      while (this.browserDepth < desiredDepth) {
        this.browserDepth += 1;
        const hash = this.buildHash(this.browserDepth);
        try {
          this.adapter.pushState(
            {
              __athenaeumNav: true,
              sessionId: this.sessionId,
              depth: this.browserDepth,
              hash,
            },
            hash
          );
          this.lastCommittedHash = hash;
        } catch {
          break;
        }
      }
      return;
    }

    if (desiredDepth < this.browserDepth) {
      const delta = desiredDepth - this.browserDepth;
      this.pendingGoTarget = desiredDepth;
      if (this.pendingGoTimer) {
        clearTimeout(this.pendingGoTimer);
      }
      this.pendingGoTimer = setTimeout(() => {
        if (this.disposed) return;
        if (this.pendingGoTarget !== null) {
          this.browserDepth = this.pendingGoTarget;
          this.pendingGoTarget = null;
          this.pendingGoTimer = null;
          this.reconcile();
        }
      }, this.fallbackTimeoutMs);

      try {
        this.adapter.go(delta);
      } catch {
        if (this.pendingGoTimer) {
          clearTimeout(this.pendingGoTimer);
          this.pendingGoTimer = null;
        }
        this.browserDepth = desiredDepth;
        this.pendingGoTarget = null;
      }
      return;
    }

    // desiredDepth === this.browserDepth: keep hash accurate if top entry changed
    const hash = this.buildHash(desiredDepth);
    if (hash !== this.lastCommittedHash) {
      try {
        this.adapter.replaceState(
          {
            __athenaeumNav: true,
            sessionId: this.sessionId,
            depth: desiredDepth,
            hash,
          },
          hash
        );
        this.lastCommittedHash = hash;
      } catch {
        // Ignore restricted history environments
      }
    }
  }

  private handlePopState(rawState: unknown): void {
    if (this.disposed) return;

    const payload = isAthenaeumHistoryState(rawState, this.sessionId) ? rawState : null;
    const incomingDepth = payload ? payload.depth : 0;
    const incomingHash = payload ? payload.hash : '#home';

    // 1. Programmatic history.go(delta) settling
    if (this.pendingGoTarget !== null) {
      if (this.pendingGoTimer) {
        clearTimeout(this.pendingGoTimer);
        this.pendingGoTimer = null;
      }
      this.browserDepth = incomingDepth;
      this.lastCommittedHash = incomingHash;
      this.pendingGoTarget = null;

      // Reconcile immediately if new navigation happened while go(delta) was in flight
      if (this.stack.length !== this.browserDepth) {
        this.reconcile();
      } else {
        const expectedHash = this.buildHash(this.stack.length);
        if (expectedHash !== this.lastCommittedHash) {
          this.reconcile();
        }
      }
      return;
    }

    // 2. Real browser/phone Back or Forward gesture
    this.browserDepth = incomingDepth;
    this.lastCommittedHash = incomingHash;

    if (incomingDepth < this.stack.length) {
      const popped: BackStackEntry[] = [];
      while (this.stack.length > incomingDepth) {
        const top = this.stack.pop();
        if (top) popped.push(top);
      }

      for (const entry of popped) {
        try {
          entry.onBack();
        } catch (err) {
          console.error('Back navigation handler failed:', err);
        }
      }
    } else if (incomingDepth > this.stack.length) {
      // User hit browser Forward into a stale entry no longer represented by UI state
      this.scheduleReconcile();
    }
  }
}
