# Smart Transport System — Mobile (Driver App)

React Native **driver** app for real-time bus tracking. Passengers use your existing web dashboard; drivers use this app to publish GPS to your backend (Redis → Kafka → passenger map).

## Repository layout

| Path | Description |
|------|-------------|
| [`driver-app/`](driver-app/) | Expo React Native driver app |

## Get started

See **[driver-app/README.md](driver-app/README.md)** for install, API contract, and running on Android/iOS.

```bash
cd driver-app
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` in `driver-app/.env` to your API Gateway URL.

## Driver flow

1. **Log in** → JWT stored securely  
2. **Select bus** (BUS001, BUS002, …)  
3. **Start trip** → backend creates `ACTIVE` trip  
4. **GPS** every 5s → `POST /api/tracking/location` (queued offline if needed)  
5. **End trip** → stop GPS, trip `COMPLETED`
