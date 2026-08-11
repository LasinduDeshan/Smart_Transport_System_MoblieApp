import { apiRequest } from './client';
import { USE_MOCK_API } from '../config/env';

export type CreateRouteStopPayload = {
  name: string;
  sequence: number;
};

export type CreateRoutePayload = {
  routeNumber: string;
  name: string;
  stops: CreateRouteStopPayload[];
};

export async function createRoute(body: CreateRoutePayload): Promise<void> {
  if (USE_MOCK_API) {
    console.log('[mock] Create route payload:', body);
    // Simulate slight network delay
    await new Promise((resolve) => setTimeout(resolve, 600));
    return;
  }
  await apiRequest<void>('/api/routes', {
    method: 'POST',
    body,
  });
}
