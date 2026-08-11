# STS Driver App (React Native / Expo)

Mobile app for **drivers** in the Smart Transport System. It authenticates with your backend, lets the driver pick a bus, starts an active trip, and sends GPS to your tracking service every **5 seconds** (with offline queue and battery-friendly settings).

## Features

| Feature | Implementation |
|--------|----------------|
| Login + JWT | `expo-secure-store` |
| Select bus | `GET /api/drivers/me/buses` |
| Start / end trip | `POST /api/trips/start`, `POST /api/trips/{id}/end` |
| GPS every 5s | `expo-location` + interval |
| Ignore bad GPS | `accuracy > 50m` skipped |
| Speed / heading | Sent when device provides them |
| Offline queue | `AsyncStorage` → bulk upload when online |
| Resume trip | Active trip restored after app restart |

## Quick start

```bash
cd driver-app
cp .env.example .env
# Edit EXPO_PUBLIC_API_URL to match your API Gateway
npm install
npm start
```

Press `a` for Android emulator or scan the QR code with **Expo Go** on a physical device (location works best on a real phone).

## Backend API contract

Point `EXPO_PUBLIC_API_URL` at your existing web backend / API Gateway. The app expects these endpoints (adjust paths in `src/api/*` if yours differ):

### Auth

`POST /api/auth/login`

```json
{ "email": "driver@transport.com", "password": "123456" }
```

Response:

```json
{ "token": "eyJ..." }
```

### Buses

`GET /api/drivers/me/buses`  
Header: `Authorization: Bearer <token>`

```json
[
  { "id": "uuid", "busNumber": "BUS001", "routeId": "uuid" }
]
```

### Trips

`POST /api/trips/start` — body: `{ "busId": "uuid" }`

```json
{ "tripId": "TRIP-001", "busId": "BUS001", "status": "ACTIVE" }
```

`POST /api/trips/{tripId}/end`

### Tracking

`POST /api/tracking/location` — every ~5 seconds while trip is active:

```json
{
  "busId": "BUS001",
  "tripId": "TRIP-001",
  "latitude": 6.9271,
  "longitude": 79.8612,
  "speed": 42,
  "heading": 180,
  "altitude": 15,
  "accuracy": 4,
  "timestamp": "2026-06-04T12:00:00Z"
}
```

`POST /api/tracking/locations/bulk` — after connectivity returns:

```json
{
  "locations": [ { "...": "same shape as above" } ]
}
```

If your backend does not have a bulk endpoint yet, add one in the tracking service or change `src/api/tracking.ts` to replay points one-by-one.

## Configuration

Edit `src/config/env.ts` or use environment variables:

| Setting | Default | Description |
|---------|---------|-------------|
| `EXPO_PUBLIC_API_URL` | `http://10.0.2.2:5000` | Backend base URL |
| `GPS_INTERVAL_MS` | `5000` | Sample interval |
| `MAX_ACCURACY_METERS` | `50` | Drop inaccurate fixes |
| `MIN_MOVE_METERS` | `0` | Set e.g. `20` to send only after moving 20m |

## Architecture (driver phone)

```
GPS → locationTracker → POST /api/tracking/location
              ↓ (offline)
         AsyncStorage queue → bulk upload → Redis / Kafka (your backend)
```

Passenger maps read **latest position from Redis** (`bus:BUS001`); this app only writes.

## Project structure

```
src/
  api/          HTTP client + auth, buses, trips, tracking
  config/       Intervals and API URL
  navigation/   Auth → Bus select → Active trip
  screens/      Login, BusSelect, Trip
  services/     GPS tracker + offline sync
  storage/      JWT, active trip, offline queue
```

## Next steps (MVP → production)

1. Wire endpoints to your real API Gateway / Firebase functions.
2. Add **foreground service** notification on Android for background GPS (Expo config plugin or dev client).
3. Route deviation / geofencing — implement on **tracking service** (compare GPS to route polyline); app only sends coordinates.
4. Passenger app — separate React Native project reading Redis/WebSocket/SignalR.

## Tech stack

- React Native 0.85 + Expo SDK 56
- TypeScript
- React Navigation
- expo-location, expo-secure-store, AsyncStorage, expo-network
