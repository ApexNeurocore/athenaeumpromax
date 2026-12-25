export function computeStableFingerprint(value: unknown): string {
  return JSON.stringify(sortKeysDeep(value));
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    const keys = Object.keys(record).sort();
    for (const key of keys) {
      if (record[key] !== undefined) {
        sorted[key] = sortKeysDeep(record[key]);
      }
    }
    return sorted;
  }
  return value;
}

interface PendingWriteSlot {
  fingerprint: string;
  writer: () => Promise<void>;
  resolvers: Array<() => void>;
  rejecters: Array<(err: unknown) => void>;
}

/**
 * Prevents Firestore write spamming by:
 * 1. Deduplicating identical payloads per document key (0 redundant writes).
 * 2. Coalescing rapid consecutive mutations to the same document while a write
 *    is already in flight into a single trailing write with the latest state.
 * 3. Tracking remote snapshot fingerprints so incoming onSnapshot updates never
 *    bounce back as echo writes.
 */
export class CloudWriteQueue {
  private readonly lastSyncedFingerprints = new Map<string, string>();
  private readonly inFlightFingerprints = new Map<string, string>();
  private readonly inFlightPromises = new Map<string, Promise<void>>();
  private readonly pendingSlots = new Map<string, PendingWriteSlot>();

  recordSynced(docKey: string, payload: unknown): void {
    const fp = computeStableFingerprint(payload);
    this.lastSyncedFingerprints.set(docKey, fp);
  }

  getLastSyncedFingerprint(docKey: string): string | undefined {
    return this.lastSyncedFingerprints.get(docKey);
  }

  clear(docKey?: string): void {
    if (docKey) {
      this.lastSyncedFingerprints.delete(docKey);
      this.inFlightFingerprints.delete(docKey);
      this.inFlightPromises.delete(docKey);
      this.pendingSlots.delete(docKey);
    } else {
      this.lastSyncedFingerprints.clear();
      this.inFlightFingerprints.clear();
      this.inFlightPromises.clear();
      this.pendingSlots.clear();
    }
  }

  enqueue(
    docKey: string,
    payload: unknown,
    writer: () => Promise<void>
  ): Promise<boolean> {
    const fingerprint = computeStableFingerprint(payload);
    const hasInFlight = this.inFlightPromises.has(docKey);
    const hasPending = this.pendingSlots.has(docKey);

    // 1. Skip if identical to already-synced state and nothing newer is pending
    if (
      !hasInFlight &&
      !hasPending &&
      this.lastSyncedFingerprints.get(docKey) === fingerprint
    ) {
      return Promise.resolve(false);
    }

    // 2. If identical to the currently in-flight write and no newer pending override exists,
    //    just await the in-flight write without scheduling a duplicate trailing write.
    if (
      hasInFlight &&
      !hasPending &&
      this.inFlightFingerprints.get(docKey) === fingerprint
    ) {
      return this.inFlightPromises.get(docKey)!.then(() => false);
    }

    // 3. If a write is already in flight, coalesce into the single pending trailing slot
    if (hasInFlight) {
      return new Promise<boolean>((resolve, reject) => {
        const existing = this.pendingSlots.get(docKey);
        if (existing) {
          existing.fingerprint = fingerprint;
          existing.writer = writer;
          existing.resolvers.push(() => resolve(true));
          existing.rejecters.push(reject);
        } else {
          this.pendingSlots.set(docKey, {
            fingerprint,
            writer,
            resolvers: [() => resolve(true)],
            rejecters: [reject],
          });
        }
      });
    }

    // 4. Start immediately for zero-latency persistence
    return this.executeWrite(docKey, fingerprint, writer).then(() => true);
  }

  private executeWrite(
    docKey: string,
    fingerprint: string,
    writer: () => Promise<void>
  ): Promise<void> {
    this.inFlightFingerprints.set(docKey, fingerprint);

    const runPromise = (async () => {
      try {
        await writer();
        this.lastSyncedFingerprints.set(docKey, fingerprint);
      } finally {
        this.inFlightFingerprints.delete(docKey);
        this.inFlightPromises.delete(docKey);
        this.flushPending(docKey);
      }
    })();

    this.inFlightPromises.set(docKey, runPromise);
    return runPromise;
  }

  private flushPending(docKey: string): void {
    const next = this.pendingSlots.get(docKey);
    if (!next) return;
    this.pendingSlots.delete(docKey);

    // If the coalesced pending write ended up back at the already-synced state
    // (e.g. user toggled on then immediately off), skip the redundant write!
    if (this.lastSyncedFingerprints.get(docKey) === next.fingerprint) {
      next.resolvers.forEach((resolve) => resolve());
      return;
    }

    this.executeWrite(docKey, next.fingerprint, next.writer).then(
      () => {
        next.resolvers.forEach((resolve) => resolve());
      },
      (err) => {
        next.rejecters.forEach((reject) => reject(err));
      }
    );
  }
}
