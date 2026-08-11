import { useState } from 'react';
import {
  Alert,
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
import { colors } from '../theme/colors';
import { PrimaryButton } from '../components/PrimaryButton';
import { GlobalBottomNav, type NavTabType } from '../components/GlobalBottomNav';
import { clearToken } from '../storage/tokenStorage';

type Props = {
  onLogout?: () => void;
};

export function HaltOperatorScreen({ onLogout }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [activeTab, setActiveTab] = useState<NavTabType>('bus');

  const handleLogout = async () => {
    await clearToken();
    if (onLogout) onLogout();
  };

  const handleBroadcastAnnouncement = (busNumber: string, platform: string, route: string) => {
    Alert.alert(
      '📢 PA Station Announcement Broadcast',
      `Broadcasting over Station Speakers:\n"Attention passengers: ${busNumber} (${route}) is now arriving at ${platform}."`,
      [{ text: 'OK' }],
    );
  };

  const handleAssignPlatform = (busNumber: string) => {
    Alert.alert(
      'Assign Platform',
      `Reassign ${busNumber} to:`,
      [
        { text: 'Platform 1 (Route 120)', onPress: () => showAssignedAlert(busNumber, 'Platform 1') },
        { text: 'Platform 2 (Express)', onPress: () => showAssignedAlert(busNumber, 'Platform 2') },
        { text: 'Platform 3 (Route 138)', onPress: () => showAssignedAlert(busNumber, 'Platform 3') },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const showAssignedAlert = (bus: string, platform: string) => {
    Alert.alert('Platform Reassigned', `${bus} assigned to ${platform}. Driver and passenger boards updated.`);
  };

  const handleNavSelect = (tab: NavTabType) => {
    setActiveTab(tab);
    if (tab === 'routes') {
      navigation.navigate('CreateRoute');
    } else if (tab === 'pass') {
      navigation.navigate('MyPass');
    } else if (tab === 'profile') {
      navigation.navigate('Profile');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Title */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.stationLabel}>BUS HALT DISPATCH CONTROL</Text>
            <Text style={styles.stationTitle}>Central Terminal</Text>
          </View>

          <TouchableOpacity style={styles.roleChip} onPress={handleLogout} activeOpacity={0.7}>
            <Ionicons name="radio" size={12} color={colors.accentGreen} />
            <Text style={styles.roleChipText}>Operator (Log Out)</Text>
          </TouchableOpacity>
        </View>

        {/* Dispatch Overview Metrics */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricNumber}>42</Text>
            <Text style={styles.metricLabel}>BUSES TODAY</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricNumber}>45</Text>
            <Text style={styles.metricLabel}>WAITING CROWD</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricNumber}>3</Text>
            <Text style={styles.metricLabel}>PLATFORMS</Text>
          </View>
        </View>

        {/* Station Crowd Level Banner */}
        <View style={styles.crowdBanner}>
          <View style={styles.crowdHeaderRow}>
            <View style={styles.crowdBadge}>
              <Ionicons name="alert-circle" size={14} color="#F59E0B" />
              <Text style={styles.crowdBadgeText}>MODERATE CROWD LEVEL</Text>
            </View>
            <Text style={styles.crowdCount}>45 Passengers</Text>
          </View>
          <Text style={styles.crowdSub}>Peak waiting queue at Platform 3 (Route 138 Maharagama).</Text>
        </View>

        {/* Incoming Bus Queue & Platform Management */}
        <Text style={styles.sectionTitle}>Incoming Vehicles & Platform Dispatch</Text>

        {/* Bus 1 */}
        <View style={styles.dispatchCard}>
          <View style={styles.dispatchHeader}>
            <View style={styles.busBadge}>
              <Ionicons name="bus" size={16} color={colors.accentGreen} />
              <Text style={styles.busBadgeText}>BUS-42</Text>
            </View>
            <View style={styles.platformPill}>
              <Text style={styles.platformPillText}>PLATFORM 3</Text>
            </View>
          </View>

          <Text style={styles.routeTitleText}>Route 138 - Pettah ➔ Maharagama</Text>
          <Text style={styles.dispatchSubText}>ETA: 2 mins · 14 Seats Open · Speed 42 km/h</Text>

          <View style={styles.dispatchBtnRow}>
            <TouchableOpacity
              style={styles.announcementBtn}
              onPress={() => handleBroadcastAnnouncement('BUS-42', 'Platform 3', 'Route 138')}
              activeOpacity={0.8}
            >
              <Ionicons name="megaphone-outline" size={14} color={colors.accentGreen} style={{ marginRight: 4 }} />
              <Text style={styles.announcementBtnText}>Announce Arrival</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reassignBtn}
              onPress={() => handleAssignPlatform('BUS-42')}
              activeOpacity={0.8}
            >
              <Ionicons name="swap-horizontal-outline" size={14} color={colors.text} style={{ marginRight: 4 }} />
              <Text style={styles.reassignBtnText}>Reassign</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bus 2 */}
        <View style={styles.dispatchCard}>
          <View style={styles.dispatchHeader}>
            <View style={styles.busBadge}>
              <Ionicons name="bus" size={16} color={colors.accentGreen} />
              <Text style={styles.busBadgeText}>BUS-101</Text>
            </View>
            <View style={styles.platformPill}>
              <Text style={styles.platformPillText}>PLATFORM 1</Text>
            </View>
          </View>

          <Text style={styles.routeTitleText}>Route 120 - Colombo Fort ➔ Horana</Text>
          <Text style={styles.dispatchSubText}>ETA: 5 mins · 8 Seats Open · Speed 38 km/h</Text>

          <View style={styles.dispatchBtnRow}>
            <TouchableOpacity
              style={styles.announcementBtn}
              onPress={() => handleBroadcastAnnouncement('BUS-101', 'Platform 1', 'Route 120')}
              activeOpacity={0.8}
            >
              <Ionicons name="megaphone-outline" size={14} color={colors.accentGreen} style={{ marginRight: 4 }} />
              <Text style={styles.announcementBtnText}>Announce Arrival</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reassignBtn}
              onPress={() => handleAssignPlatform('BUS-101')}
              activeOpacity={0.8}
            >
              <Ionicons name="swap-horizontal-outline" size={14} color={colors.text} style={{ marginRight: 4 }} />
              <Text style={styles.reassignBtnText}>Reassign</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bus 3 */}
        <View style={styles.dispatchCard}>
          <View style={styles.dispatchHeader}>
            <View style={styles.busBadge}>
              <Ionicons name="bus" size={16} color="#3B82F6" />
              <Text style={styles.busBadgeText}>BUS-7409</Text>
            </View>
            <View style={styles.platformPill}>
              <Text style={styles.platformPillText}>PLATFORM 2</Text>
            </View>
          </View>

          <Text style={styles.routeTitleText}>Route EX-01 - Highway Express</Text>
          <Text style={styles.dispatchSubText}>ETA: 11 mins · Full Capacity · In Transit</Text>

          <View style={styles.dispatchBtnRow}>
            <TouchableOpacity
              style={styles.announcementBtn}
              onPress={() => handleBroadcastAnnouncement('BUS-7409', 'Platform 2', 'Route EX-01')}
              activeOpacity={0.8}
            >
              <Ionicons name="megaphone-outline" size={14} color={colors.accentGreen} style={{ marginRight: 4 }} />
              <Text style={styles.announcementBtnText}>Announce Arrival</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reassignBtn}
              onPress={() => handleAssignPlatform('BUS-7409')}
              activeOpacity={0.8}
            >
              <Ionicons name="swap-horizontal-outline" size={14} color={colors.text} style={{ marginRight: 4 }} />
              <Text style={styles.reassignBtnText}>Reassign</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Master Control Action Button */}
        <PrimaryButton
          title="Broadcast General Station Audio Alert"
          iconName="volume-high-outline"
          onPress={() => Alert.alert('Station Audio', 'Broadcasting general station alert to all platforms.')}
          style={{ marginBottom: 20 }}
        />

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Global Bottom Navigation Bar */}
      <GlobalBottomNav activeTab={activeTab} onSelectTab={handleNavSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  stationLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  stationTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  roleChip: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  crowdBanner: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
  },
  crowdHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  crowdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  crowdBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.warning,
    letterSpacing: 0.5,
  },
  crowdCount: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  crowdSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    paddingLeft: 2,
  },
  dispatchCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  dispatchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  busBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  busBadgeText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  platformPill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  platformPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentGreen,
    fontFamily: 'monospace',
  },
  routeTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  dispatchSubText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: 14,
  },
  dispatchBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  announcementBtn: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accentGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  announcementBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  reassignBtn: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reassignBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
});
