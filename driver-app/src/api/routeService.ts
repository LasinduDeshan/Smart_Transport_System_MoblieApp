import { API_BASE_URL, USE_MOCK_API } from '../config/env';
import { apiRequest } from './client';

export type RouteStop = {
  stopId: string;
  name: string;
  sequence: number;
  latitude: number;
  longitude: number;
};

export type Route = {
  id: string;
  routeNumber: string;
  name: string;
  stops: RouteStop[];
};

// Fallback coordinate mappings matching the web system
const FALLBACK_STOPS: Record<string, { lat: number; lng: number }> = {
  Pettah: { lat: 6.9372, lng: 79.8488 },
  'Town Hall': { lat: 6.9189, lng: 79.8617 },
  Nugegoda: { lat: 6.8748, lng: 79.8927 },
  Maharagama: { lat: 6.8519, lng: 79.9234 },
  Colombo: { lat: 6.9372, lng: 79.8488 },
  Kandy: { lat: 7.2906, lng: 80.6337 },
};

const MOCK_ROUTES: Record<string, Route> = {
  'route-pettah-maharagama': {
    id: 'route-pettah-maharagama',
    routeNumber: '138',
    name: 'Pettah - Maharagama',
    stops: [
      { stopId: 's1', name: 'Pettah', sequence: 1, latitude: 6.9372, longitude: 79.8488 },
      { stopId: 's2', name: 'Town Hall', sequence: 2, latitude: 6.9189, longitude: 79.8617 },
      { stopId: 's3', name: 'Nugegoda', sequence: 3, latitude: 6.8748, longitude: 79.8927 },
      { stopId: 's4', name: 'Maharagama', sequence: 4, latitude: 6.8519, longitude: 79.9234 },
    ],
  },
  'route-colombo-kandy': {
    id: 'route-colombo-kandy',
    routeNumber: 'EX1',
    name: 'Colombo - Kandy',
    stops: [
      { stopId: 'k1', name: 'Colombo', sequence: 1, latitude: 6.9372, longitude: 79.8488 },
      { stopId: 'k2', name: 'Kandy', sequence: 2, latitude: 7.2906, longitude: 80.6337 },
    ],
  },
};

export async function fetchRouteDetails(routeId: string): Promise<Route | null> {
  // 1. Direct local mock check
  if (USE_MOCK_API || routeId.startsWith('route-')) {
    return MOCK_ROUTES[routeId] ?? MOCK_ROUTES['route-pettah-maharagama'];
  }

  // 2. Fetch from backend API
  try {
    const routeDto = await apiRequest<any>(`/api/routes/${routeId}`);
    if (routeDto && routeDto.stops) {
      // Map stops to include their static coordinates
      const stops = routeDto.stops.map((stop: any) => {
        const coords = FALLBACK_STOPS[stop.name] || {
          lat: 6.9271 + (Math.random() - 0.5) * 0.05,
          lng: 79.8612 + (Math.random() - 0.5) * 0.05,
        };
        return {
          stopId: stop.stopId,
          name: stop.name,
          sequence: stop.sequence,
          latitude: coords.lat,
          longitude: coords.lng,
        };
      });
      return {
        id: routeDto.id,
        routeNumber: routeDto.routeNumber,
        name: routeDto.name,
        stops,
      };
    }
  } catch (error) {
    console.warn(`Could not fetch route ${routeId} from backend, using fallback:`, error);
  }

  // Fallback to the default route if backend fails or doesn't have it
  return MOCK_ROUTES['route-pettah-maharagama'];
}
