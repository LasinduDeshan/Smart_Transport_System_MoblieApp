import * as Location from 'expo-location';
import * as Network from 'expo-network';
import { Magnetometer } from 'expo-sensors';
import {
  GPS_INTERVAL_MS,
  MAX_ACCURACY_METERS,
  MIN_MOVE_METERS,
} from '../config/env';
import { postLocation } from '../api/tracking';
import { enqueueLocation } from '../storage/offlineQueue';
import { distanceMeters, msToKmh } from '../utils/geo';
import type { ActiveTripState, LocationPayload } from '../types';

export type TrackerStats = {
  lastSentAt: string | null;
  queuedCount: number;
  lastLatitude: number | null;
  lastLongitude: number | null;
  lastSpeedKmh: number | null;
  lastHeading: number | null;
  skippedLowAccuracy: number;
};

type TrackerCallbacks = {
  onStats?: (stats: TrackerStats) => void;
  onError?: (message: string) => void;
};

let watchSubscription: Location.LocationSubscription | null = null;
let magnetometerSubscription: any = null;
let lastMagnetometerHeading: number | null = null;
let intervalId: ReturnType<typeof setInterval> | null = null;
let lastSent: { lat: number; lng: number } | null = null;
let skippedLowAccuracy = 0;
let queuedCount = 0;
let activeTrip: ActiveTripState | null = null;
let callbacks: TrackerCallbacks = {};
let currentStats: TrackerStats = {
  lastSentAt: null,
  queuedCount: 0,
  lastLatitude: null,
  lastLongitude: null,
  lastSpeedKmh: null,
  lastHeading: null,
  skippedLowAccuracy: 0,
};

function emitStats(partial?: Partial<TrackerStats>) {
  currentStats = {
    ...currentStats,
    queuedCount,
    skippedLowAccuracy,
    ...partial,
  };
  callbacks.onStats?.(currentStats);
}

function buildPayload(
  coords: Location.LocationObjectCoords,
  trip: ActiveTripState,
): LocationPayload | null {
  const accuracy = coords.accuracy ?? 999;
  if (accuracy > MAX_ACCURACY_METERS) {
    skippedLowAccuracy += 1;
    return null;
  }

  if (
    MIN_MOVE_METERS > 0 &&
    lastSent &&
    distanceMeters(lastSent.lat, lastSent.lng, coords.latitude, coords.longitude) <
      MIN_MOVE_METERS
  ) {
    return null;
  }

  const speedKmh = msToKmh(coords.speed ?? undefined);
  const isMoving = speedKmh != null && speedKmh >= 5;
  const useGpsHeading = isMoving && coords.heading != null && coords.heading !== -1;
  const finalHeading = useGpsHeading ? coords.heading : lastMagnetometerHeading;

  return {
    busId: trip.busId,
    tripId: trip.tripId,
    latitude: coords.latitude,
    longitude: coords.longitude,
    speed: speedKmh,
    heading: finalHeading ?? undefined,
    altitude: coords.altitude ?? undefined,
    accuracy,
    timestamp: new Date().toISOString(),
  };
}

async function sendOrQueue(payload: LocationPayload): Promise<void> {
  const network = await Network.getNetworkStateAsync();
  const online = network.isConnected && network.isInternetReachable !== false;

  if (!online) {
    await enqueueLocation(payload);
    queuedCount += 1;
    emitStats({
      lastLatitude: payload.latitude,
      lastLongitude: payload.longitude,
      lastSpeedKmh: payload.speed ?? null,
      lastHeading: payload.heading ?? null,
    });
    return;
  }

  try {
    await postLocation(payload);
    lastSent = { lat: payload.latitude, lng: payload.longitude };
    emitStats({
      lastSentAt: payload.timestamp,
      lastLatitude: payload.latitude,
      lastLongitude: payload.longitude,
      lastSpeedKmh: payload.speed ?? null,
      lastHeading: payload.heading ?? null,
    });
  } catch {
    await enqueueLocation(payload);
    queuedCount += 1;
    emitStats({
      lastLatitude: payload.latitude,
      lastLongitude: payload.longitude,
      lastSpeedKmh: payload.speed ?? null,
      lastHeading: payload.heading ?? null,
    });
    callbacks.onError?.('Failed to send location; queued for retry.');
  }
}

async function sampleAndSend(): Promise<void> {
  if (!activeTrip) return;

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    const payload = buildPayload(position.coords, activeTrip);
    if (payload) {
      await sendOrQueue(payload);
    } else {
      emitStats();
    }
  } catch (e) {
    callbacks.onError?.(
      e instanceof Error ? e.message : 'Could not read GPS position.',
    );
  }
}

export async function requestLocationPermissions(): Promise<boolean> {
  const { status: foreground } =
    await Location.requestForegroundPermissionsAsync();
  if (foreground !== 'granted') return false;

  try {
    const { status: background } =
      await Location.requestBackgroundPermissionsAsync();
    return background === 'granted' || foreground === 'granted';
  } catch (e) {
    console.warn('Background location permission request failed/not supported:', e);
    // Fall back to foreground permission so the app can still track in the foreground (e.g. in Expo Go)
    return true;
  }
}

export async function startTracking(
  trip: ActiveTripState,
  cbs: TrackerCallbacks = {},
): Promise<void> {
  await stopTracking();

  const granted = await requestLocationPermissions();
  if (!granted) {
    throw new Error('Location permission is required to track the bus.');
  }

  activeTrip = trip;
  callbacks = cbs;
  lastSent = null;
  skippedLowAccuracy = 0;
  queuedCount = 0;
  currentStats = {
    lastSentAt: null,
    queuedCount: 0,
    lastLatitude: null,
    lastLongitude: null,
    lastSpeedKmh: null,
    lastHeading: null,
    skippedLowAccuracy: 0,
  };

  await Location.enableNetworkProviderAsync().catch(() => undefined);

  watchSubscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: GPS_INTERVAL_MS,
      distanceInterval: MIN_MOVE_METERS > 0 ? MIN_MOVE_METERS : 0,
    },
    () => {
      /* Primary send loop uses interval below for predictable 5s cadence. */
    },
  );

  intervalId = setInterval(() => {
    void sampleAndSend();
  }, GPS_INTERVAL_MS);

  const startSensors = async () => {
    try {
      if (!Magnetometer || typeof Magnetometer.isAvailableAsync !== 'function') {
        return;
      }
      const isAvailable = await Magnetometer.isAvailableAsync();
      if (!isAvailable) return;

      Magnetometer.setUpdateInterval(500);
      magnetometerSubscription = Magnetometer.addListener((data) => {
        let angle = -Math.atan2(data.x, data.y) * (180 / Math.PI);
        if (angle < 0) {
          angle += 360;
        }
        lastMagnetometerHeading = Math.round(angle);
      });
    } catch (e) {
      console.warn('Failed to start magnetometer in background tracker:', e);
    }
  };
  void startSensors();

  await sampleAndSend();
}

export async function stopTracking(): Promise<void> {
  if (watchSubscription) {
    watchSubscription.remove();
    watchSubscription = null;
  }
  if (magnetometerSubscription) {
    magnetometerSubscription.remove();
    magnetometerSubscription = null;
  }
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  lastMagnetometerHeading = null;
  activeTrip = null;
  callbacks = {};
  lastSent = null;
}

export function setQueuedCount(count: number): void {
  queuedCount = count;
  emitStats();
}
