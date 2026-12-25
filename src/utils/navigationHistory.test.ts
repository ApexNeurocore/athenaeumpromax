import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BackNavigationController,
  HistoryAdapter,
  HistoryStatePayload,
  sanitizeHashSegment,
} from './navigationHistory';

interface MockHistoryEntry {
  state: unknown;
  url: string;
}

class MockHistoryAdapter implements HistoryAdapter {
  entries: MockHistoryEntry[] = [{ state: null, url: '/' }];
  index = 0;
  goCalls: number[] = [];
  private listeners: Array<(state: unknown) => void> = [];
  private asyncGo: boolean;
  private pendingPopQueue: Array<() => void> = [];

  constructor(options: { asyncGo?: boolean } = {}) {
    this.asyncGo = options.asyncGo ?? false;
  }

  getState(): unknown {
    return this.entries[this.index]?.state ?? null;
  }

  getUrl(): string {
    return this.entries[this.index]?.url ?? '/';
  }

  pushState(state: HistoryStatePayload, url: string): void {
    this.entries = this.entries.slice(0, this.index + 1);
    this.entries.push({ state, url });
    this.index = this.entries.length - 1;
  }

  replaceState(state: HistoryStatePayload, url: string): void {
    this.entries[this.index] = { state, url };
  }

  go(delta: number): void {
    this.goCalls.push(delta);
    const execute = () => {
      const next = Math.max(0, Math.min(this.entries.length - 1, this.index + delta));
      this.index = next;
      const state = this.entries[this.index].state;
      for (const listener of [...this.listeners]) {
        listener(state);
      }
    };

    if (this.asyncGo) {
      this.pendingPopQueue.push(execute);
    } else {
      execute();
    }
  }

  flushAsyncGo(): void {
    while (this.pendingPopQueue.length > 0) {
      const fn = this.pendingPopQueue.shift();
      fn?.();
    }
  }

  simulateUserBack(): boolean {
    if (this.index <= 0) return false;
    this.index -= 1;
    const state = this.entries[this.index].state;
    for (const listener of [...this.listeners]) {
      listener(state);
    }
    return true;
  }

  simulateUserForward(): boolean {
    if (this.index >= this.entries.length - 1) return false;
    this.index += 1;
    const state = this.entries[this.index].state;
    for (const listener of [...this.listeners]) {
      listener(state);
    }
    return true;
  }

  addPopStateListener(listener: (state: unknown) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

test('sanitizeHashSegment produces clean lowercase hash segments', () => {
  assert.equal(sanitizeHashSegment('Notes Vault'), 'notes-vault');
  assert.equal(sanitizeHashSegment('  sci-ch-1  '), 'sci-ch-1');
  assert.equal(sanitizeHashSegment('***'), 'view');
});

test('multi-level drill-down steps back strictly one level per browser Back press', () => {
  const adapter = new MockHistoryAdapter();
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-1',
    scheduleMicrotask: (fn) => fn(),
  });
  controller.start();

  const events: string[] = [];

  // Home -> Notes Vault -> Science -> Chapter 1
  controller.push('section:notes-vault', 'notes-vault', () => events.push('leave-notes-vault'));
  controller.push('notes:subject:science', 'science', () => events.push('leave-science'));
  controller.push('notes:chapter:sci-ch-1', 'sci-ch-1', () => events.push('leave-ch-1'));

  assert.equal(controller.getDepth(), 3);
  assert.equal(adapter.getUrl(), '#notes-vault/science/sci-ch-1');

  // Back #1 -> leaves ONLY Chapter 1
  assert.equal(adapter.simulateUserBack(), true);
  assert.deepEqual(events, ['leave-ch-1']);
  assert.equal(controller.getDepth(), 2);
  assert.equal(adapter.getUrl(), '#notes-vault/science');

  // React cleanup calling remove('notes:chapter:sci-ch-1') after popstate must be a no-op
  controller.remove('notes:chapter:sci-ch-1');
  assert.equal(adapter.goCalls.length, 0);
  assert.equal(controller.getDepth(), 2);

  // Back #2 -> leaves ONLY Science
  assert.equal(adapter.simulateUserBack(), true);
  assert.deepEqual(events, ['leave-ch-1', 'leave-science']);
  assert.equal(controller.getDepth(), 1);
  assert.equal(adapter.getUrl(), '#notes-vault');

  // Back #3 -> leaves Notes Vault back to Home
  assert.equal(adapter.simulateUserBack(), true);
  assert.deepEqual(events, ['leave-ch-1', 'leave-science', 'leave-notes-vault']);
  assert.equal(controller.getDepth(), 0);
  assert.equal(adapter.getUrl(), '#home');

  controller.destroy();
});

test('in-app Back button syncs browser history so subsequent phone Back has zero stale entries', () => {
  const adapter = new MockHistoryAdapter();
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-2',
    scheduleMicrotask: (fn) => fn(),
  });
  controller.start();

  const events: string[] = [];
  controller.push('section:error-book', 'error-book', () => events.push('leave-error-book'));
  controller.push('error:subject:maths', 'maths', () => events.push('leave-maths'));
  controller.push('error:chapter:ch-1', 'ch-1', () => events.push('leave-ch-1'));

  // User clicks in-app "Back to Chapters" button -> component unmounts chapter step
  controller.remove('error:chapter:ch-1');

  assert.deepEqual(adapter.goCalls, [-1]);
  assert.equal(events.length, 0); // Must NOT double-fire onBack handler
  assert.equal(controller.getDepth(), 2);
  assert.equal(controller.getBrowserDepth(), 2);
  assert.equal(adapter.getUrl(), '#error-book/maths');

  // Now user presses Phone Back -> immediately goes 1 step back to Error Book subjects
  assert.equal(adapter.simulateUserBack(), true);
  assert.deepEqual(events, ['leave-maths']);
  assert.equal(controller.getDepth(), 1);
  assert.equal(adapter.getUrl(), '#error-book');

  controller.destroy();
});

test('multi-level jump (Return to Home) batches into one atomic history.go(-N)', () => {
  const adapter = new MockHistoryAdapter();
  const queued: Array<() => void> = [];
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-3',
    scheduleMicrotask: (fn) => queued.push(fn),
  });
  controller.start();

  controller.push('section:notes-vault', 'notes-vault', () => {});
  controller.push('notes:subject:physics', 'physics', () => {});
  controller.push('notes:chapter:phy-1', 'phy-1', () => {});
  while (queued.length) queued.shift()?.();

  assert.equal(controller.getBrowserDepth(), 3);

  // User clicks Footer "Return to Home" -> all 3 steps unmount in same React commit
  controller.remove('section:notes-vault');
  controller.remove('notes:subject:physics');
  controller.remove('notes:chapter:phy-1');
  while (queued.length) queued.shift()?.();

  assert.deepEqual(adapter.goCalls, [-3]);
  assert.equal(controller.getDepth(), 0);
  assert.equal(controller.getBrowserDepth(), 0);
  assert.equal(adapter.getUrl(), '#home');

  controller.destroy();
});

test('modal opened on top of deep screen closes alone on phone Back', () => {
  const adapter = new MockHistoryAdapter();
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-4',
    scheduleMicrotask: (fn) => fn(),
  });
  controller.start();

  const closed: string[] = [];
  controller.push('section:error-book', 'error-book', () => closed.push('section'));
  controller.push('error:subject:physics', 'physics', () => closed.push('subject'));
  controller.push('error:chapter:phy-2', 'phy-2', () => closed.push('chapter'));
  controller.push('error:form', 'form', () => closed.push('form'));
  controller.push('error:lightbox', 'photo', () => closed.push('lightbox'));

  assert.equal(controller.getDepth(), 5);

  // Back #1 closes only Lightbox
  adapter.simulateUserBack();
  assert.deepEqual(closed, ['lightbox']);
  assert.equal(controller.getDepth(), 4);

  // Back #2 closes only Form
  adapter.simulateUserBack();
  assert.deepEqual(closed, ['lightbox', 'form']);
  assert.equal(controller.getDepth(), 3);

  controller.destroy();
});

test('rapid in-app Back followed immediately by new push serializes without race conditions', () => {
  const adapter = new MockHistoryAdapter({ asyncGo: true });
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-5',
    scheduleMicrotask: (fn) => fn(),
  });
  controller.start();

  controller.push('section:notes-vault', 'notes-vault', () => {});
  controller.push('notes:subject:maths', 'maths', () => {});
  controller.push('notes:chapter:ch-1', 'ch-1', () => {});

  // User clicks in-app Back (starts async history.go(-1))
  controller.remove('notes:chapter:ch-1');
  assert.deepEqual(adapter.goCalls, [-1]);

  // Before popstate fires, user immediately clicks Chapter 2
  controller.push('notes:chapter:ch-2', 'ch-2', () => {});

  // Now browser finishes the async history.go(-1) popstate
  adapter.flushAsyncGo();

  // Controller must immediately push ch-2 cleanly to depth 3
  assert.equal(controller.getDepth(), 3);
  assert.equal(controller.getBrowserDepth(), 3);
  assert.equal(adapter.getUrl(), '#notes-vault/maths/ch-2');

  // Pressing Back now must pop ch-2 cleanly
  let poppedCh2 = false;
  controller.updateHandler('notes:chapter:ch-2', () => {
    poppedCh2 = true;
  });
  adapter.simulateUserBack();
  assert.equal(poppedCh2, true);
  assert.equal(controller.getDepth(), 2);

  controller.destroy();
});

test('browser Forward into stale entry reconciles safely back to active UI depth', () => {
  const adapter = new MockHistoryAdapter();
  const controller = new BackNavigationController(adapter, {
    sessionId: 'test-6',
    scheduleMicrotask: (fn) => fn(),
  });
  controller.start();

  controller.push('section:settings', 'settings', () => {});
  assert.equal(controller.getDepth(), 1);

  // Back to Home
  adapter.simulateUserBack();
  assert.equal(controller.getDepth(), 0);
  assert.equal(adapter.getUrl(), '#home');

  // Stale Forward press -> reconciles back to depth 0 without crashing
  adapter.simulateUserForward();
  assert.equal(controller.getDepth(), 0);
  assert.equal(controller.getBrowserDepth(), 0);
  assert.equal(adapter.getUrl(), '#home');

  controller.destroy();
});
