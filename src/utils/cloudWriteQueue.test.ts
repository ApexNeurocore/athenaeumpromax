import test from 'node:test';
import assert from 'node:assert/strict';
import { CloudWriteQueue, computeStableFingerprint } from './cloudWriteQueue';

test('computeStableFingerprint is key-order independent and ignores undefined values', () => {
  const a = { b: 2, a: 1, extra: undefined };
  const b = { a: 1, b: 2 };
  assert.equal(computeStableFingerprint(a), computeStableFingerprint(b));
});

test('deduplicates identical consecutive writes to the same document', async () => {
  const queue = new CloudWriteQueue();
  let writes = 0;

  const wrote1 = await queue.enqueue('doc:1', { count: 1, items: ['a'] }, async () => {
    writes += 1;
  });
  const wrote2 = await queue.enqueue('doc:1', { items: ['a'], count: 1 }, async () => {
    writes += 1;
  });

  assert.equal(wrote1, true);
  assert.equal(wrote2, false);
  assert.equal(writes, 1);
});

test('skips echo writes when remote snapshot fingerprint matches payload', async () => {
  const queue = new CloudWriteQueue();
  let writes = 0;

  // Simulate onSnapshot delivering remote data
  queue.recordSynced('users/u1/data/error_book_9', [{ id: 'e1', title: 'Tricky sum' }]);

  // Client tries to write back exact same data -> skipped!
  const wrote = await queue.enqueue(
    'users/u1/data/error_book_9',
    [{ title: 'Tricky sum', id: 'e1' }],
    async () => {
      writes += 1;
    }
  );

  assert.equal(wrote, false);
  assert.equal(writes, 0);
});

test('coalesces rapid burst of writes during an in-flight write into one trailing write', async () => {
  const queue = new CloudWriteQueue();
  const writtenPayloads: number[] = [];

  let releaseFirst!: () => void;
  const firstGate = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });

  // First write starts immediately and holds at firstGate
  const p1 = queue.enqueue('doc:syllabus', { count: 1 }, async () => {
    await firstGate;
    writtenPayloads.push(1);
  });

  // While first write is in flight, user rapidly triggers 3 more mutations
  const p2 = queue.enqueue('doc:syllabus', { count: 2 }, async () => {
    writtenPayloads.push(2);
  });
  const p3 = queue.enqueue('doc:syllabus', { count: 3 }, async () => {
    writtenPayloads.push(3);
  });
  const p4 = queue.enqueue('doc:syllabus', { count: 4 }, async () => {
    writtenPayloads.push(4);
  });

  releaseFirst();
  await Promise.all([p1, p2, p3, p4]);

  // Only first (1) and latest coalesced (4) should hit Firestore; 2 and 3 are skipped!
  assert.deepEqual(writtenPayloads, [1, 4]);
});

test('skips trailing write if rapid toggles revert back to already-synced state', async () => {
  const queue = new CloudWriteQueue();
  let writes = 0;

  let releaseFirst!: () => void;
  const firstGate = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });

  const p1 = queue.enqueue('doc:toggle', { done: true }, async () => {
    await firstGate;
    writes += 1;
  });

  // User toggles off then immediately back on while first write (done: true) is in flight
  const p2 = queue.enqueue('doc:toggle', { done: false }, async () => {
    writes += 1;
  });
  const p3 = queue.enqueue('doc:toggle', { done: true }, async () => {
    writes += 1;
  });

  releaseFirst();
  await Promise.all([p1, p2, p3]);

  assert.equal(writes, 1);
});
