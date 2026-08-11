import type {
  Bus,
  LoginRequest,
  LoginResponse,
  LocationPayload,
  StartTripRequest,
  StartTripResponse,
} from '../types';

const MOCK_BUSES: Bus[] = [
  { id: 'bus-001', busNumber: 'BUS001', routeId: 'route-pettah-maharagama' },
  { id: 'bus-002', busNumber: 'BUS002', routeId: 'route-colombo-kandy' },
  { id: 'bus-003', busNumber: 'BUS003' },
];

const DEMO_EMAIL = 'driver@transport.com';
const DEMO_PASSWORD = '123456';

let activeTripId: string | null = null;

export function mockLogin(credentials: LoginRequest): LoginResponse {
  if (
    credentials.email !== DEMO_EMAIL ||
    credentials.password !== DEMO_PASSWORD
  ) {
    throw new Error('Invalid email or password. Use driver@transport.com / 123456');
  }
  return { token: 'mock-jwt-driver-demo' };
}

export function mockFetchBuses(): Bus[] {
  return MOCK_BUSES;
}

export function mockStartTrip(body: StartTripRequest): StartTripResponse {
  const bus = MOCK_BUSES.find((b) => b.id === body.busId);
  activeTripId = `TRIP-${Date.now()}`;
  return {
    tripId: activeTripId,
    busId: body.busId,
    status: 'ACTIVE',
    startTime: new Date().toISOString(),
  };
}

export async function mockEndTrip(tripId: string): Promise<void> {
  if (activeTripId === tripId) activeTripId = null;
}

export async function mockPostLocation(_payload: LocationPayload): Promise<void> {
  /* no-op in mock mode */
}

export async function mockPostLocationsBulk(
  locations: LocationPayload[],
): Promise<void> {
  console.log(`[mock] bulk upload ${locations.length} points`);
}
