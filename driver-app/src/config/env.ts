/**
 * Point this at your API Gateway / backend base URL.
 * Override with EXPO_PUBLIC_API_URL in .env
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:5000';

/** When true, login/buses/trips work offline for UI testing (no real backend). */
export const USE_MOCK_API =
  process.env.EXPO_PUBLIC_USE_MOCK_API === 'true';

/** GPS sample interval (ms). Transport systems commonly use 5 seconds. */
export const GPS_INTERVAL_MS = 5000;

/** Ignore fixes worse than this (meters). */
export const MAX_ACCURACY_METERS = 50;

/** Optional: skip upload if device moved less than this since last send. */
export const MIN_MOVE_METERS = 0;

export const OFFLINE_QUEUE_KEY = '@sts/offline_locations';
