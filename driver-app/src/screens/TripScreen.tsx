import { useEffect, useState, useRef } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Magnetometer } from 'expo-sensors';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { endTrip } from '../api/trips';
import { ApiError } from '../api/client';
import { PrimaryButton } from '../components/PrimaryButton';
import { GPS_INTERVAL_MS } from '../config/env';
import {
  startTracking,
  stopTracking,
  type TrackerStats,
} from '../services/locationTracker';
import { startOfflineSyncListener } from '../services/offlineSync';
import { getQueue } from '../storage/offlineQueue';
import { clearActiveTrip } from '../storage/tripStorage';
import type { ActiveTripState } from '../types';
import { colors } from '../theme/colors';
import { fetchRouteDetails, type Route } from '../api/routeService';

type Props = {
  trip: ActiveTripState;
  onTripEnded: () => void;
};

// Custom dark map theme style JSON
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#121317' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6B7280' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#121317' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#9CA3AF' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#4B5563' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1F2129' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#17181F' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2A2D3A' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1B1D25' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0A0B0E' }] },
];

export function TripScreen({ trip, onTripEnded }: Props) {
  const [stats, setStats] = useState<TrackerStats | null>(null);
  const [ending, setEnding] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [magHeading, setMagHeading] = useState<number | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (trip.routeId) {
      fetchRouteDetails(trip.routeId).then((res) => {
        setRoute(res);
      });
    }
  }, [trip.routeId]);

  useEffect(() => {
    let subscription: any = null;

    const startSensors = async () => {
      try {
        if (!Magnetometer || typeof Magnetometer.isAvailableAsync !== 'function') {
          return;
        }
        const isAvailable = await Magnetometer.isAvailableAsync();
        if (!isAvailable) return;

        Magnetometer.setUpdateInterval(150);
        subscription = Magnetometer.addListener((data) => {
          if (!data) return;
          let angle = -Math.atan2(data.x, data.y) * (180 / Math.PI);
          if (angle < 0) angle += 360;
          setMagHeading(Math.round(angle));
        });
      } catch (error) {
        console.warn('Failed to initialize Magnetometer sensor:', error);
      }
    };

    void startSensors();

    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  useEffect(() => {
    let stopSync = () => {};

    const init = async () => {
      const queue = await getQueue();
      stopSync = startOfflineSyncListener((count) => {
        Alert.alert('Synced', `${count} queued GPS points uploaded.`);
      });

      try {
        await startTracking(trip, {
          onStats: setStats,
          onError: setTrackingError,
        });
        if (queue.length > 0) {
          setStats((s) => (s ? { ...s, queuedCount: queue.length } : null));
        }
      } catch (e) {
        Alert.alert(
          'GPS Tracking',
          e instanceof Error ? e.message : 'Could not start GPS tracking.',
        );
      }
    };

    void init();

    return () => {
      stopSync();
      void stopTracking();
    };
  }, [trip]);

  // Center and animate map on current location updates
  useEffect(() => {
    if (stats?.lastLatitude != null && stats?.lastLongitude != null && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: stats.lastLatitude,
          longitude: stats.lastLongitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    }
  }, [stats?.lastLatitude, stats?.lastLongitude]);

  const handleEndTrip = async () => {
    Alert.alert('Cancel / End Trip', 'Stop GPS tracking and complete this shift?', [
      { text: 'Keep Tracking', style: 'cancel' },
      {
        text: 'Cancel Shift',
        style: 'destructive',
        onPress: async () => {
          setEnding(true);
          await stopTracking();
          try {
            await endTrip(trip.tripId);
            await clearActiveTrip();
            onTripEnded();
          } catch (e) {
            await clearActiveTrip();
            onTripEnded();
          } finally {
            setEnding(false);
          }
        },
      },
    ]);
  };

  const isMoving = stats?.lastSpeedKmh != null && stats.lastSpeedKmh >= 5;
  const useGpsHeading = isMoving && stats?.lastHeading != null;
  const activeHeading = useGpsHeading ? stats!.lastHeading : magHeading;

  // Fallback map coordinates
  const defaultRegion = {
    latitude: stats?.lastLatitude ?? (route?.stops[0]?.latitude || 6.9271),
    longitude: stats?.lastLongitude ?? (route?.stops[0]?.longitude || 79.8612),
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  // Mock stops data if route API is loading or offline
  const stopsList = route?.stops || [
    { stopId: 's1', name: 'Downtown Plaza', sequence: 1, latitude: 6.9372, longitude: 79.8488 },
    { stopId: 's2', name: 'City Center Hub', sequence: 2, latitude: 6.9271, longitude: 79.8612 },
    { stopId: 's3', name: 'Main St Station', sequence: 3, latitude: 6.9189, longitude: 79.8617 },
  ];

  const nextStop = stopsList[0];
  const subsequentStop = stopsList[1];

  return (
    <View style={styles.container}>
      {/* Fullscreen Dark Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={defaultRegion}
        showsUserLocation={false}
        customMapStyle={darkMapStyle}
      >
        {/* Neon Green Route Polyline */}
        {stopsList.length >= 2 && (
          <Polyline
            coordinates={stopsList.map((s) => ({
              latitude: s.latitude,
              longitude: s.longitude,
            }))}
            strokeColor={colors.accentGreen}
            strokeWidth={5}
          />
        )}

        {/* Stop Markers (Neon Green Glowing Circles) */}
        {stopsList.map((stop) => (
          <Marker
            key={stop.stopId}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            title={stop.name}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.neonStopMarkerOuter}>
              <View style={styles.neonStopMarkerInner} />
              <View style={styles.stopLabelBubble}>
                <Text style={styles.stopLabelText}>{stop.name}</Text>
              </View>
            </View>
          </Marker>
        ))}

        {/* Active Vehicle Marker */}
        {stats?.lastLatitude != null && stats?.lastLongitude != null && (
          <Marker
            coordinate={{
              latitude: stats.lastLatitude,
              longitude: stats.lastLongitude,
            }}
            title={trip.busNumber}
            rotation={activeHeading ?? 0}
            flat={true}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.neonBusMarker}>
              <View style={styles.neonBusPulseRing} />
              <View style={styles.neonBusDot} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Floating Bottom Drawer ("Route Details") */}
      <View style={styles.drawerContainer}>
        <View style={styles.drawerCard}>
          {/* Drawer Header */}
          <TouchableOpacity
            style={styles.drawerHeaderRow}
            onPress={() => setIsExpanded(!isExpanded)}
            activeOpacity={0.8}
          >
            <Text style={styles.drawerTitle}>Route details</Text>
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          {isExpanded && (
            <ScrollView
              style={styles.drawerScroll}
              contentContainerStyle={styles.drawerScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Active Next Stop Card (Light Gray Card) */}
              <View style={styles.nextStopLightCard}>
                <View style={styles.nextStopHeaderRow}>
                  <Text style={styles.nextStopTitle}>
                    {nextStop ? nextStop.name : 'Downtown Plaza'}
                  </Text>
                  <View style={styles.nextStopBadge}>
                    <Text style={styles.nextStopBadgeText}>Next stop</Text>
                  </View>
                </View>
                <Text style={styles.nextStopSubText}>
                  1.2 km · 4 min · arr 08:19
                </Text>
              </View>

              {/* Subsequent Stop Card (Dark Card) */}
              {subsequentStop && (
                <View style={styles.subsequentDarkCard}>
                  <View style={styles.subsequentRow}>
                    <View style={styles.redDotIcon} />
                    <View style={styles.subsequentDetails}>
                      <Text style={styles.subsequentTitle}>{subsequentStop.name}</Text>
                      <Text style={styles.subsequentSubText}>
                        6.8 km · 28 min · arr 08:43
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Main Distance & Platform Stats Row */}
              <View style={styles.bigStatsRow}>
                <View style={styles.arrowCircleIcon}>
                  <Ionicons name="arrow-forward" size={22} color={colors.accentGreen} />
                </View>
                <View style={styles.bigStatsDetails}>
                  <View style={styles.bigDistanceRow}>
                    <Text style={styles.bigDistanceNumber}>1.2</Text>
                    <Text style={styles.bigDistanceUnit}>km</Text>
                  </View>
                  <Text style={styles.platformText}>Riverside Dr · Platform 3</Text>
                </View>
              </View>
            </ScrollView>
          )}

          {/* Floating Action Buttons Row */}
          <View style={styles.actionButtonsRow}>
            {/* Add Stop Button */}
            <TouchableOpacity
              style={styles.actionCircleButtonDark}
              onPress={() => Alert.alert('Add Stop', 'Feature to add intermediate stop.')}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={28} color={colors.text} />
            </TouchableOpacity>

            {/* Cancel / End Trip Button (Pink/Red) */}
            <TouchableOpacity
              style={styles.actionCircleButtonCancel}
              onPress={handleEndTrip}
              activeOpacity={0.8}
            >
              <Ionicons name="close" size={30} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Settings Button */}
            <TouchableOpacity
              style={styles.actionCircleButtonDark}
              onPress={() => setShowSettingsModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="settings-outline" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Settings & Telemetry Modal */}
      <Modal visible={showSettingsModal} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowSettingsModal(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Trip Telemetry & Settings</Text>
            <Text style={styles.modalSubtitle}>GPS interval: {GPS_INTERVAL_MS / 1000}s</Text>

            <View style={styles.telemetryCard}>
              <Text style={styles.telemetryRow}>
                Bus Vehicle: <Text style={styles.boldWhite}>{trip.busNumber}</Text>
              </Text>
              <Text style={styles.telemetryRow}>
                Speed:{' '}
                <Text style={styles.boldWhite}>
                  {stats?.lastSpeedKmh != null ? `${stats.lastSpeedKmh} km/h` : '0 km/h'}
                </Text>
              </Text>
              <Text style={styles.telemetryRow}>
                Position:{' '}
                <Text style={styles.boldWhite}>
                  {stats?.lastLatitude != null
                    ? `${stats.lastLatitude.toFixed(4)}, ${stats.lastLongitude?.toFixed(4)}`
                    : 'Awaiting signal'}
                </Text>
              </Text>
              <Text style={styles.telemetryRow}>
                Queued Offline Points: <Text style={styles.boldWhite}>{stats?.queuedCount ?? 0}</Text>
              </Text>
              {trackingError && <Text style={styles.errorText}>{trackingError}</Text>}
            </View>

            <PrimaryButton
              title="Close Settings"
              variant="secondary"
              onPress={() => setShowSettingsModal(false)}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  neonStopMarkerOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  neonStopMarkerInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0D0E11',
    borderWidth: 3,
    borderColor: colors.accentGreen,
    shadowColor: colors.accentGreen,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 6,
  },
  stopLabelBubble: {
    backgroundColor: 'rgba(13, 14, 17, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  stopLabelText: {
    color: colors.accentGreen,
    fontSize: 11,
    fontWeight: '700',
  },
  neonBusMarker: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  neonBusPulseRing: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.accentGreen,
    opacity: 0.6,
  },
  neonBusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accentGreen,
  },
  drawerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  drawerCard: {
    backgroundColor: '#121317',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  drawerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  drawerScroll: {
    maxHeight: 260,
  },
  drawerScrollContent: {
    gap: 12,
    paddingBottom: 8,
  },
  nextStopLightCard: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 18,
    padding: 16,
  },
  nextStopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nextStopTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.surfaceLightText,
  },
  nextStopBadge: {
    backgroundColor: '#D1D5DB',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nextStopBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  nextStopSubText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4B5563',
  },
  subsequentDarkCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subsequentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  redDotIcon: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
  subsequentDetails: {
    flex: 1,
  },
  subsequentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  subsequentSubText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  bigStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 4,
  },
  arrowCircleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigStatsDetails: {
    flex: 1,
  },
  bigDistanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  bigDistanceNumber: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  bigDistanceUnit: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textMuted,
  },
  platformText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 1,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginTop: 16,
    paddingTop: 8,
  },
  actionCircleButtonDark: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCircleButtonCancel: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentRed,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accentRed,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 16,
  },
  telemetryCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    padding: 16,
    gap: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  telemetryRow: {
    fontSize: 14,
    color: colors.textMuted,
  },
  boldWhite: {
    color: colors.text,
    fontWeight: '700',
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 4,
  },
});
