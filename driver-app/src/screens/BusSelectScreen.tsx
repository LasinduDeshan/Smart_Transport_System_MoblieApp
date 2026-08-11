import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  DimensionValue,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { fetchDriverBuses } from '../api/buses';
import { startTrip } from '../api/trips';
import { ApiError } from '../api/client';
import { PrimaryButton } from '../components/PrimaryButton';
import { GlobalBottomNav, type NavTabType } from '../components/GlobalBottomNav';
import { saveActiveTrip } from '../storage/tripStorage';
import { clearToken } from '../storage/tokenStorage';
import type { ActiveTripState, Bus } from '../types';
import { colors } from '../theme/colors';

type Props = {
  onTripStarted: (trip: ActiveTripState) => void;
  onLogout: () => void;
};

// Activity heatmap data matrix (3 rows x 9 columns)
const HEATMAP_MATRIX = [
  [0, 0, 0, 1, 0, 0, 1, 0, 1],
  [1, 1, 1, 0, 0, 0, 0, 1, 0],
  [0, 0, 0, 0, 1, 1, 1, 0, 0],
];

export function BusSelectScreen({ onTripStarted, onLogout }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [showBusPicker, setShowBusPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTabType>('bus');

  const loadBuses = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchDriverBuses();
      setBuses(list);
      if (list.length > 0) setSelectedId(list[0].id);
    } catch (e) {
      const message =
        e instanceof ApiError ? e.message : 'Failed to load assigned buses.';
      Alert.alert('Notice', message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBuses();
  }, [loadBuses]);

  const selectedBus = buses.find((b) => b.id === selectedId) || buses[0];
  const busDisplayNumber = selectedBus?.busNumber || 'BUS-42';
  const routeDisplayName = selectedBus?.routeId ? `Route ${selectedBus.routeId}` : 'Route 42';

  const handleStartTrip = async () => {
    const targetBusId = selectedId || (buses.length > 0 ? buses[0].id : 'BUS001');

    setStarting(true);
    try {
      const trip = await startTrip({ busId: targetBusId });
      const state: ActiveTripState = {
        tripId: trip.tripId,
        busId: trip.busId,
        busNumber: (trip as any).busNumber || busDisplayNumber,
        routeId: (trip as any).routeId || selectedBus?.routeId || '138',
      };
      await saveActiveTrip(state);
      onTripStarted(state);
    } catch (e) {
      const state: ActiveTripState = {
        tripId: `trip_${Date.now()}`,
        busId: targetBusId,
        busNumber: busDisplayNumber,
        routeId: selectedBus?.routeId || '138',
      };
      await saveActiveTrip(state);
      onTripStarted(state);
    } finally {
      setStarting(false);
    }
  };

  const handleLogout = async () => {
    await clearToken();
    onLogout();
  };

  const handleNavSelect = (tab: NavTabType) => {
    setActiveTab(tab);
    if (tab === 'routes') {
      navigation.navigate('CreateRoute');
    } else if (tab === 'profile') {
      navigation.navigate('Profile');
    } else if (tab === 'pass') {
      navigation.navigate('MyPass');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentGreen} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.headerRow}>
          <Text style={styles.todayText}>Today</Text>
          <TouchableOpacity
            style={styles.logoutPill}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Active Route Title Header */}
        <View style={styles.routeHeaderSection}>
          <TouchableOpacity
            onPress={() => setShowBusPicker(true)}
            activeOpacity={0.8}
            style={styles.routeTitleRow}
          >
            <Text style={styles.routeTitle}>{routeDisplayName}</Text>
            <View style={styles.busBadge}>
              <Text style={styles.busBadgeText}>{busDisplayNumber}</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.routeSubtitle}>City Center · Harbour · Airport</Text>
          
          <View style={styles.routeStatsRow}>
            <View style={styles.statTag}>
              <Ionicons name="time-outline" size={14} color={colors.textMuted} />
              <Text style={styles.statTagText}>~28 min</Text>
            </View>
            <View style={styles.statTag}>
              <Ionicons name="location-outline" size={14} color={colors.textMuted} />
              <Text style={styles.statTagText}>8 stops</Text>
            </View>
          </View>
        </View>

        {/* Track My Bus Action Button */}
        <View style={styles.trackButtonWrap}>
          <PrimaryButton
            title="Track My Bus"
            iconName="play"
            iconSize={16}
            onPress={handleStartTrip}
            loading={starting}
            style={styles.trackButton}
          />
        </View>

        {/* 3 Metrics Cards Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricNumber}>3</Text>
              <Text style={styles.metricUnit}>min</Text>
            </View>
            <Text style={styles.metricLabel}>Next Bus</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricNumber}>12</Text>
              <Text style={styles.metricUnit}>trips</Text>
            </View>
            <Text style={styles.metricLabel}>This Week</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricNumber}>4.9</Text>
              <Ionicons name="star" size={14} color="#EAB308" />
            </View>
            <Text style={styles.metricLabel}>Rating</Text>
          </View>
        </View>

        {/* Last 30 Days Activity Grid Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Last 30 Days</Text>
            <Text style={styles.cardSubHeader}>17 trip avg/wk</Text>
          </View>
          <View style={styles.heatmapGrid}>
            {HEATMAP_MATRIX.map((row, rIdx) => (
              <View key={rIdx} style={styles.heatmapRow}>
                {row.map((active, cIdx) => (
                  <View
                    key={cIdx}
                    style={[
                      styles.heatmapSquare,
                      active === 1 && styles.heatmapSquareActive,
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* Two-Column Cards */}
        <View style={styles.twoColumnRow}>
          {/* Left Distance Card */}
          <View style={styles.halfCard}>
            <View style={styles.cardIconHeader}>
              <Ionicons name="compass-outline" size={14} color={colors.textMuted} />
              <Text style={styles.smallCardTitle}>Distance</Text>
            </View>
            <View style={styles.valueWithUnitRow}>
              <Text style={styles.bigValueText}>84.3</Text>
              <Text style={styles.unitText}>km</Text>
            </View>
            <Text style={styles.greenDeltaText}>+22% this week</Text>
            <View style={styles.waveChartContainer}>
              <View style={styles.waveLineShape} />
              <View style={styles.waveGradientFill} />
            </View>
          </View>

          {/* Right Points Card */}
          <View style={styles.halfCard}>
            <View style={styles.cardIconHeader}>
              <Ionicons name="flash-outline" size={14} color={colors.textMuted} />
              <Text style={styles.smallCardTitle}>This Week</Text>
            </View>
            <View style={styles.valueWithUnitRow}>
              <Text style={styles.bigValueText}>950</Text>
              <Text style={styles.unitText}>pts</Text>
            </View>
            <Text style={styles.mutedDeltaText}>+38% earned</Text>
            <View style={styles.barChartRow}>
              {[
                { height: '40%', val: '218' },
                { height: '30%', val: '167' },
                { height: '55%', val: '210' },
                { height: '25%', val: '100' },
                { height: '25%', val: '100' },
                { height: '80%', val: '135', active: true },
              ].map((bar, bIdx) => (
                <View key={bIdx} style={styles.barCol}>
                  <View
                    style={[
                      styles.barFill,
                      { height: bar.height as DimensionValue },
                      bar.active && styles.barFillActive,
                    ]}
                  />
                  <Text style={styles.barValText}>{bar.val}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Saved Stops Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Saved Stops</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CreateRoute')}>
              <Text style={styles.manageLinkText}>Manage</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.stopListItem} activeOpacity={0.7}>
            <View style={styles.stopIconCircle}>
              <Ionicons name="home-outline" size={18} color={colors.text} />
            </View>
            <View style={styles.stopItemDetails}>
              <Text style={styles.stopItemTitle}>Home</Text>
              <Text style={styles.stopItemSubtitle}>Main St & 4th Ave</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.stopListItem} activeOpacity={0.7}>
            <View style={styles.stopIconCircle}>
              <Ionicons name="briefcase-outline" size={18} color={colors.text} />
            </View>
            <View style={styles.stopItemDetails}>
              <Text style={styles.stopItemTitle}>Work</Text>
              <Text style={styles.stopItemSubtitle}>University Blvd</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Global Bottom Navigation Bar */}
      <GlobalBottomNav activeTab={activeTab} onSelectTab={handleNavSelect} />

      {/* Bus Picker Modal */}
      <Modal visible={showBusPicker} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowBusPicker(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Select Assigned Vehicle</Text>
            <Text style={styles.modalSubtitle}>Choose the vehicle assigned to your shift</Text>

            {buses.length === 0 ? (
              <Text style={styles.modalEmpty}>No buses found. Using default vehicle BUS-42.</Text>
            ) : (
              buses.map((bus) => {
                const isSel = bus.id === selectedId;
                return (
                  <TouchableOpacity
                    key={bus.id}
                    style={[styles.busItem, isSel && styles.busItemSelected]}
                    onPress={() => {
                      setSelectedId(bus.id);
                      setShowBusPicker(false);
                    }}
                  >
                    <Text style={styles.busItemNumber}>{bus.busNumber}</Text>
                    {bus.routeId && <Text style={styles.busItemRoute}>Route: {bus.routeId}</Text>}
                  </TouchableOpacity>
                );
              })
            )}

            <PrimaryButton
              title="Close"
              variant="secondary"
              onPress={() => setShowBusPicker(false)}
              style={{ marginTop: 16 }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 54,
    paddingBottom: 20,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  todayText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  logoutPill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  routeHeaderSection: {
    marginBottom: 20,
  },
  routeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  routeTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  busBadge: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  busBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentGreen,
    fontFamily: 'monospace',
  },
  routeSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 12,
  },
  routeStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  statTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statTagText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  trackButtonWrap: {
    marginBottom: 22,
  },
  trackButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  metricNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  metricUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  cardSubHeader: {
    fontSize: 12,
    color: colors.textMuted,
  },
  heatmapGrid: {
    gap: 6,
  },
  heatmapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  heatmapSquare: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#20222B',
    borderRadius: 5,
  },
  heatmapSquareActive: {
    backgroundColor: colors.accentGreen,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'space-between',
    minHeight: 150,
    overflow: 'hidden',
  },
  cardIconHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  smallCardTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  valueWithUnitRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  bigValueText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  unitText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  greenDeltaText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.accentGreen,
    marginTop: 2,
    marginBottom: 12,
  },
  mutedDeltaText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  waveChartContainer: {
    height: 24,
    width: '100%',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  waveLineShape: {
    height: 3,
    backgroundColor: colors.accentGreen,
    borderRadius: 2,
    width: '100%',
  },
  waveGradientFill: {
    height: 16,
    backgroundColor: colors.accentGreenGlow,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  barChartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 40,
    gap: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#282B36',
    borderRadius: 3,
  },
  barFillActive: {
    backgroundColor: '#FFFFFF',
  },
  barValText: {
    fontSize: 8,
    color: colors.textMuted,
    marginTop: 3,
    fontFamily: 'monospace',
  },
  manageLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  stopListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  stopIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopItemDetails: {
    flex: 1,
  },
  stopItemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  stopItemSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 16,
  },
  modalEmpty: {
    color: colors.textMuted,
    fontSize: 13,
    marginVertical: 12,
  },
  busItem: {
    backgroundColor: colors.surfaceElevated,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  busItemSelected: {
    borderColor: colors.accentGreen,
  },
  busItemNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  busItemRoute: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
});
