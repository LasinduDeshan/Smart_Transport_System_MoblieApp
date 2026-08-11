import { USE_MOCK_API } from '../config/env';
import { apiRequest } from './client';
import { mockEndTrip, mockStartTrip } from './mockApi';
import type { StartTripRequest, StartTripResponse } from '../types';

export async function startTrip(body: StartTripRequest): Promise<StartTripResponse> {
  if (USE_MOCK_API) {
    return mockStartTrip(body);
  }
  return apiRequest<StartTripResponse>('/api/trips/start', {
    method: 'POST',
    body,
  });
}

export async function endTrip(tripId: string): Promise<void> {
  if (USE_MOCK_API) {
    return mockEndTrip(tripId);
  }
  await apiRequest<void>(`/api/trips/${tripId}/end`, {
    method: 'POST',
  });
}
