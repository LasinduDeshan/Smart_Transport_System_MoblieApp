import { apiRequest } from './client';
import type { LocationPayload } from '../types';

export async function postLocation(payload: LocationPayload): Promise<void> {
  await apiRequest<void>('/api/tracking', {
    method: 'POST',
    body: payload,
  });
}

/** Bulk replay after connectivity returns by sending them one-by-one. */
export async function postLocationsBulk(
  locations: LocationPayload[],
): Promise<void> {
  for (const location of locations) {
    await postLocation(location);
  }
}
