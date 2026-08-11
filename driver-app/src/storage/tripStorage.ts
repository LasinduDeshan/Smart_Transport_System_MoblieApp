import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ActiveTripState } from '../types';

const ACTIVE_TRIP_KEY = '@sts/active_trip';

export async function saveActiveTrip(trip: ActiveTripState): Promise<void> {
  await AsyncStorage.setItem(ACTIVE_TRIP_KEY, JSON.stringify(trip));
}

export async function getActiveTrip(): Promise<ActiveTripState | null> {
  const raw = await AsyncStorage.getItem(ACTIVE_TRIP_KEY);
  if (!raw) return null;
  return JSON.parse(raw) as ActiveTripState;
}

export async function clearActiveTrip(): Promise<void> {
  await AsyncStorage.removeItem(ACTIVE_TRIP_KEY);
}
