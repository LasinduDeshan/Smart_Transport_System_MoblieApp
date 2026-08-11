export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
};

export type Bus = {
  id: string;
  busNumber: string;
  routeId?: string;
};

export type Trip = {
  tripId: string;
  busId: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  startTime?: string;
};

export type StartTripRequest = {
  busId: string;
};

export type StartTripResponse = Trip;

export type LocationPayload = {
  busId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  accuracy?: number;
  timestamp: string;
};

export type ActiveTripState = {
  tripId: string;
  busId: string;
  busNumber: string;
  routeId?: string;
};
