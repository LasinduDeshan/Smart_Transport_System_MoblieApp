import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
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
  onLogout: () => void;
};

export function ProfileScreen({ onLogout }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Interactive profile & settings states
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [highAccuracyGps, setHighAccuracyGps] = useState(true);
  const [offlineSync, setOfflineSync] = useState(true);
  const [speedAlerts, setSpeedAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to sign out of your driver account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await clearToken();
          onLogout();
        },
      },
    ]);
  };

  const handleSosEmergency = () => {
    Alert.alert(
      '🚨 SOS Emergency Alert',
      'Send immediate distress signal & location coordinates to Fleet Control Center?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'SEND SOS ALERT',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Alert Dispatched',
              'SOS Emergency signal broadcasted to Dispatch Control and nearby vehicles.',
            );
          },
        },
      ],
    );
  };

  const handleNavSelect = (tab: NavTabType) => {
    if (tab === 'bus') {
      navigation.navigate('BusSelect');
    } else if (tab === 'routes') {
      navigation.navigate('CreateRoute');
    } else if (tab === 'pass') {
      navigation.navigate('MyPass');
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
          <Text style={styles.headerTitle}>Driver Profile</Text>
          <TouchableOpacity
            style={styles.logoutPill}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={14} color={colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Identity & Status Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileMainRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>JS</Text>
              <View style={[styles.avatarStatusBadge, { backgroundColor: isOnDuty ? colors.accentGreen : colors.textMuted }]} />
            </View>

            <View style={styles.profileDetails}>
              <Text style={styles.driverName}>John Silva</Text>
              <Text style={styles.driverRole}>Senior Fleet Operator</Text>
              <View style={styles.idBadgeRow}>
                <View style={styles.idChip}>
                  <Text style={styles.idChipText}>ID: DRV-8492</Text>
                </View>
                <View style={styles.idChip}>
                  <Text style={styles.idChipText}>BUS-42</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Duty Switch Row */}
          <View style={styles.dutyToggleRow}>
            <View style={styles.dutyStatusTextGroup}>
              <Text style={styles.dutyStatusLabel}>Duty Status</Text>
              <Text style={[styles.dutyStatusValue, { color: isOnDuty ? colors.accentGreen : colors.textMuted }]}>
                {isOnDuty ? '● ON DUTY' : '○ OFF DUTY'}
              </Text>
            </View>
            <Switch
              value={isOnDuty}
              onValueChange={setIsOnDuty}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={isOnDuty ? colors.accentGreen : '#8E929C'}
            />
          </View>
        </View>

        {/* Shift Performance Summary Matrix */}
        <Text style={styles.sectionTitle}>Shift Performance</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Ionicons name="time-outline" size={18} color={colors.accentGreen} />
            <Text style={styles.statBoxNumber}>6.5<Text style={styles.statBoxUnit}> hrs</Text></Text>
            <Text style={styles.statBoxLabel}>Shift Duration</Text>
          </View>

          <View style={styles.statBox}>
            <Ionicons name="compass-outline" size={18} color={colors.accentGreen} />
            <Text style={styles.statBoxNumber}>84.3<Text style={styles.statBoxUnit}> km</Text></Text>
            <Text style={styles.statBoxLabel}>Distance</Text>
          </View>

          <View style={styles.statBox}>
            <Ionicons name="speedometer-outline" size={18} color={colors.accentGreen} />
            <Text style={styles.statBoxNumber}>98.2<Text style={styles.statBoxUnit}>%</Text></Text>
            <Text style={styles.statBoxLabel}>On-Time Rate</Text>
          </View>

          <View style={styles.statBox}>
            <Ionicons name="star-outline" size={18} color="#EAB308" />
            <Text style={styles.statBoxNumber}>4.9<Text style={styles.statBoxUnit}> ★</Text></Text>
            <Text style={styles.statBoxLabel}>Rating</Text>
          </View>
        </View>

        {/* Vehicle Telemetry Card */}
        <Text style={styles.sectionTitle}>Assigned Vehicle</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconBg}>
              <Ionicons name="bus-outline" size={18} color={colors.text} />
            </View>
            <View style={styles.infoTextGroup}>
              <Text style={styles.infoTitle}>Ashok Leyland Viking (A/C)</Text>
              <Text style={styles.infoSub}>Vehicle Reg: WP NA-7409</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBg}>
              <Ionicons name="pulse-outline" size={18} color={colors.accentGreen} />
            </View>
            <View style={styles.infoTextGroup}>
              <Text style={styles.infoTitle}>GPS Telemetry Transmitter</Text>
              <Text style={styles.infoSub}>Status: Online & High-Accuracy Synced</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.fuelRow}>
            <View style={styles.fuelHeaderRow}>
              <Text style={styles.fuelLabel}>Fuel Level</Text>
              <Text style={styles.fuelValText}>78%</Text>
            </View>
            <View style={styles.fuelBarTrack}>
              <View style={[styles.fuelBarFill, { width: '78%' }]} />
            </View>
          </View>
        </View>

        {/* Preferences & Settings */}
        <Text style={styles.sectionTitle}>App Preferences</Text>
        <View style={styles.card}>
          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Text style={styles.settingTitle}>High-Accuracy GPS</Text>
              <Text style={styles.settingSub}>Sample coordinates every {highAccuracyGps ? '3s' : '10s'}</Text>
            </View>
            <Switch
              value={highAccuracyGps}
              onValueChange={setHighAccuracyGps}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={highAccuracyGps ? colors.accentGreen : '#8E929C'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Text style={styles.settingTitle}>Offline Auto-Sync</Text>
              <Text style={styles.settingSub}>Automatically upload queued points on reconnect</Text>
            </View>
            <Switch
              value={offlineSync}
              onValueChange={setOfflineSync}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={offlineSync ? colors.accentGreen : '#8E929C'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Text style={styles.settingTitle}>Speed Limit Alerts</Text>
              <Text style={styles.settingSub}>Audio alert when exceeding 60 km/h</Text>
            </View>
            <Switch
              value={speedAlerts}
              onValueChange={setSpeedAlerts}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={speedAlerts ? colors.accentGreen : '#8E929C'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Text style={styles.settingTitle}>Dark Theme</Text>
              <Text style={styles.settingSub}>High-contrast dark dashboard mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={darkMode ? colors.accentGreen : '#8E929C'}
            />
          </View>
        </View>

        {/* Emergency & Dispatch Actions */}
        <Text style={styles.sectionTitle}>Emergency & Dispatch</Text>
        <View style={styles.actionsCard}>
          <TouchableOpacity
            style={styles.sosButton}
            onPress={handleSosEmergency}
            activeOpacity={0.8}
          >
            <Ionicons name="warning-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.sosButtonText}>SOS Emergency Broadcast</Text>
          </TouchableOpacity>

          <PrimaryButton
            title="Log Out Account"
            variant="secondary"
            iconName="log-out-outline"
            onPress={handleLogout}
            style={{ marginTop: 12 }}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Global Bottom Navigation Bar */}
      <GlobalBottomNav activeTab="profile" onSelectTab={handleNavSelect} />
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
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  logoutPill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
  },
  profileMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2,
    borderColor: colors.accentGreen,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  avatarStatusBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  profileDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  driverRole: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  idBadgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  idChip: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  idChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  dutyToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dutyStatusTextGroup: {
    gap: 2,
  },
  dutyStatusLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  dutyStatusValue: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    paddingLeft: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  statBoxNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  statBoxUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  statBoxLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextGroup: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  infoSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  fuelRow: {
    gap: 6,
  },
  fuelHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fuelLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  fuelValText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  fuelBarTrack: {
    height: 6,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fuelBarFill: {
    height: '100%',
    backgroundColor: colors.accentGreen,
    borderRadius: 3,
  },
  settingToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  settingLabelGroup: {
    flex: 1,
    paddingRight: 10,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  settingSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionsCard: {
    marginBottom: 20,
  },
  sosButton: {
    backgroundColor: colors.accentRed,
    paddingVertical: 15,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accentRed,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  sosButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
