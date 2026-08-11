import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getToken, getRole, type UserRole } from '../storage/tokenStorage';
import { getActiveTrip } from '../storage/tripStorage';
import { LoginScreen } from '../screens/LoginScreen';
import { BusSelectScreen } from '../screens/BusSelectScreen';
import { PassengerHomeScreen } from '../screens/PassengerHomeScreen';
import { HaltOperatorScreen } from '../screens/HaltOperatorScreen';
import { TripScreen } from '../screens/TripScreen';
import { CreateRouteScreen } from '../screens/CreateRouteScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MyPassScreen } from '../screens/MyPassScreen';
import type { ActiveTripState } from '../types';
import { colors } from '../theme/colors';

export type RootStackParamList = {
  Login: undefined;
  BusSelect: undefined;
  Trip: { trip: ActiveTripState };
  CreateRoute: undefined;
  Profile: undefined;
  MyPass: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const [booting, setBooting] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('DRIVER');
  const [activeTrip, setActiveTrip] = useState<ActiveTripState | null>(null);

  const bootstrap = useCallback(async () => {
    const token = await getToken();
    const role = await getRole();
    const trip = await getActiveTrip();
    setIsAuthed(!!token);
    setUserRole(role);
    setActiveTrip(trip);
    setBooting(false);
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.accentGreen} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 200,
        }}
      >
        {!isAuthed ? (
          <Stack.Screen name="Login">
            {() => (
              <LoginScreen
                onLoggedIn={(role) => {
                  setUserRole(role);
                  setIsAuthed(true);
                }}
              />
            )}
          </Stack.Screen>
        ) : activeTrip ? (
          <Stack.Screen name="Trip">
            {() => (
              <TripScreen
                trip={activeTrip}
                onTripEnded={() => {
                  setActiveTrip(null);
                }}
              />
            )}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen
              name="BusSelect"
              options={{ animation: 'fade' }}
            >
              {() => {
                if (userRole === 'PASSENGER') {
                  return <PassengerHomeScreen onLogout={() => setIsAuthed(false)} />;
                }
                if (userRole === 'OPERATOR') {
                  return <HaltOperatorScreen onLogout={() => setIsAuthed(false)} />;
                }
                return (
                  <BusSelectScreen
                    onTripStarted={(trip) => setActiveTrip(trip)}
                    onLogout={() => setIsAuthed(false)}
                  />
                );
              }}
            </Stack.Screen>

            <Stack.Screen
              name="CreateRoute"
              options={{ animation: 'fade' }}
            >
              {() => (
                <CreateRouteScreen />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="MyPass"
              options={{ animation: 'fade' }}
            >
              {() => (
                <MyPassScreen />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Profile"
              options={{ animation: 'fade' }}
            >
              {() => (
                <ProfileScreen
                  onLogout={() => setIsAuthed(false)}
                />
              )}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
