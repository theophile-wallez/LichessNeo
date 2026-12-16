import { describe, expect, it, vi } from 'vitest';
import { fakePack } from '#shared/testing/packs.ts';
import { flush } from '#shared/testing/timers.ts';
import { writePack } from './store.ts';

const WOOD = fakePack('ann/packs/main/wood/');

// happy-dom has no IndexedDB. Both open and put succeed; the transaction ends separately.
function successfulRequest(result: unknown): EventTarget {
  const request = Object.assign(new EventTarget(), { result });
  queueMicrotask(() => request.dispatchEvent(new Event('success')));
  return request;
}

function pendingTransaction(error: DOMException | null = null): EventTarget {
  const transaction = Object.assign(new EventTarget(), {
    error,
    objectStore: () => ({ put: () => successfulRequest(WOOD.id) }),
  });
  const database = { transaction: () => transaction, close: () => {} };
  vi.stubGlobal('indexedDB', { open: () => successfulRequest(database) });
  return transaction;
}

describe('writePack', () => {
  it('reports a quota abort even when the put request succeeded', async () => {
    const quota = new DOMException('full', 'QuotaExceededError');
    const transaction = pendingTransaction(quota);
    const writing = writePack(WOOD);
    await flush();
    transaction.dispatchEvent(new Event('abort'));
    await expect(writing).rejects.toBe(quota);
  });

  it('reports success only once the transaction commits', async () => {
    const transaction = pendingTransaction();
    const saved = vi.fn<() => void>();
    const writing = writePack(WOOD).then(saved);
    await flush();
    expect(saved).not.toHaveBeenCalled();
    transaction.dispatchEvent(new Event('complete'));
    await writing;
    expect(saved).toHaveBeenCalledOnce();
  });
});
