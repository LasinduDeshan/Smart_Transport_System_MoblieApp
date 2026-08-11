import AsyncStorage from '@react-native-async-storage/async-storage';
import { OFFLINE_QUEUE_KEY } from '../config/env';
import type { LocationPayload } from '../types';

export async function enqueueLocation(point: LocationPayload): Promise<void> {
  const queue = await getQueue();
  queue.push(point);
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export async function getQueue(): Promise<LocationPayload[]> {
  const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as LocationPayload[];
}

export async function clearQueue(): Promise<void> {
  await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
}

export async function replaceQueue(remaining: LocationPayload[]): Promise<void> {
  if (remaining.length === 0) {
    await clearQueue();
    return;
  }
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
}
