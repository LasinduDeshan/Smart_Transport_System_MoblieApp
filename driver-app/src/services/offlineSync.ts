import * as Network from 'expo-network';
import { postLocationsBulk } from '../api/tracking';
import { getQueue, clearQueue, replaceQueue } from '../storage/offlineQueue';
import { setQueuedCount } from './locationTracker';

const BATCH_SIZE = 50;

export async function flushOfflineQueue(): Promise<number> {
  const queue = await getQueue();
  if (queue.length === 0) return 0;

  let sent = 0;
  for (let i = 0; i < queue.length; i += BATCH_SIZE) {
    const batch = queue.slice(i, i + BATCH_SIZE);
    try {
      await postLocationsBulk(batch);
      sent += batch.length;
    } catch {
      break;
    }
  }

  if (sent > 0) {
    const remaining = queue.slice(sent);
    if (remaining.length === 0) {
      await clearQueue();
    } else {
      await replaceQueue(remaining);
    }
    setQueuedCount(remaining.length);
  }

  return sent;
}

export function startOfflineSyncListener(
  onFlushed?: (count: number) => void,
): () => void {
  let syncing = false;

  const trySync = async () => {
    if (syncing) return;
    const state = await Network.getNetworkStateAsync();
    if (!state.isConnected || state.isInternetReachable === false) return;

    syncing = true;
    try {
      const count = await flushOfflineQueue();
      if (count > 0) onFlushed?.(count);
    } finally {
      syncing = false;
    }
  };

  const interval = setInterval(() => {
    void trySync();
  }, 10000);

  void trySync();

  return () => clearInterval(interval);
}
