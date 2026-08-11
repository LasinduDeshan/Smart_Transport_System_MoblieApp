import { USE_MOCK_API } from '../config/env';
import { apiRequest } from './client';
import { mockFetchBuses } from './mockApi';
import type { Bus } from '../types';

export async function fetchDriverBuses(): Promise<Bus[]> {
  if (USE_MOCK_API) {
    return mockFetchBuses();
  }
  return apiRequest<Bus[]>('/api/drivers/me/buses');
}
