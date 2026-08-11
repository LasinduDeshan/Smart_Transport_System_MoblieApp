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

export function MyPassScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [balance, setBalance] = useState(2450);
  const [autoRenew, setAutoRenew] = useState(true);

  const handleTopUp = () => {
    Alert.alert(
      'Top Up Transit Balance',
      'Select payment method to add credit:',
      [
        { text: '+ LKR 500', onPress: () => addBalance(500) },
        { text: '+ LKR 1,000', onPress: () => addBalance(1000) },
        { text: '+ LKR 2,000', onPress: () => addBalance(2000) },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const addBalance = (amount: number) => {
    setBalance((prev) => prev + amount);
    Alert.alert('Top Up Successful', `Added LKR ${amount}.00 to your transit wallet.`);
  };

  const handleNavSelect = (tab: NavTabType) => {
    if (tab === 'bus') {
      navigation.navigate('BusSelect');
    } else if (tab === 'routes') {
      navigation.navigate('CreateRoute');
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
          <Text style={styles.headerTitle}>My Pass & Wallet</Text>
          <TouchableOpacity style={styles.topUpPill} onPress={handleTopUp} activeOpacity={0.8}>
            <Ionicons name="add-circle-outline" size={16} color={colors.accentGreen} style={{ marginRight: 4 }} />
            <Text style={styles.topUpPillText}>Top Up</Text>
          </TouchableOpacity>
        </View>

        {/* Digital Transit Pass Smart Card */}
        <View style={styles.passCard}>
          <View style={styles.passCardHeader}>
            <View style={styles.passLogoGroup}>
              <View style={styles.passLogoCircle}>
                <Ionicons name="bus" size={18} color={colors.accentGreen} />
              </View>
              <View>
                <Text style={styles.passCardBrand}>Smart Transit Pass</Text>
                <Text style={styles.passCardType}>Unlimited All-Zone Pass</Text>
              </View>
            </View>
            <View style={styles.activeBadge}>
              <View style={styles.greenDot} />
              <Text style={styles.activeBadgeText}>ACTIVE</Text>
            </View>
          </View>

          {/* QR Code Graphic / Barcode Placeholder */}
          <View style={styles.qrSection}>
            <View style={styles.qrBox}>
              <Ionicons name="qr-code-outline" size={72} color={colors.text} />
            </View>
            <View style={styles.passInfoGroup}>
              <Text style={styles.passHolderLabel}>PASS HOLDER</Text>
              <Text style={styles.passHolderName}>John Silva</Text>

              <Text style={[styles.passHolderLabel, { marginTop: 10 }]}>PASS NUMBER</Text>
              <Text style={styles.passNumberText}>STS-9842-PASS-2026</Text>

              <Text style={[styles.passHolderLabel, { marginTop: 10 }]}>EXPIRY DATE</Text>
              <Text style={styles.passExpiryText}>31 Dec 2026 · Unlimited Rides</Text>
            </View>
          </View>
        </View>

        {/* Wallet Balance & Rewards Row */}
        <View style={styles.walletRow}>
          <View style={styles.walletCard}>
            <Text style={styles.walletCardLabel}>WALLET BALANCE</Text>
            <Text style={styles.walletBalanceText}>LKR {balance.toLocaleString()}.00</Text>
            <TouchableOpacity style={styles.walletAddBtn} onPress={handleTopUp}>
              <Ionicons name="wallet-outline" size={14} color={colors.accentGreen} />
              <Text style={styles.walletAddText}>Add Funds</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.walletCard}>
            <Text style={styles.walletCardLabel}>REWARD POINTS</Text>
            <Text style={styles.walletBalanceText}>950<Text style={styles.ptsUnit}> pts</Text></Text>
            <Text style={styles.greenSubText}>+38% points earned</Text>
          </View>
        </View>

        {/* Zone Access & Coverage */}
        <Text style={styles.sectionTitle}>Pass Coverage</Text>
        <View style={styles.card}>
          <View style={styles.coverageRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.accentGreen} />
            <View style={styles.coverageTextGroup}>
              <Text style={styles.coverageTitle}>Western Province All Zones</Text>
              <Text style={styles.coverageSub}>Colombo, Gampaha, Kalutara Metropolitan</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.coverageRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.accentGreen} />
            <View style={styles.coverageTextGroup}>
              <Text style={styles.coverageTitle}>Allowed Travel Modes</Text>
              <Text style={styles.coverageSub}>Express Bus, City Bus, Suburban Railway</Text>
            </View>
          </View>
        </View>

        {/* Recent Pass Transactions */}
        <Text style={styles.sectionTitle}>Recent Pass Activity</Text>
        <View style={styles.card}>
          <View style={styles.txRow}>
            <View style={styles.txIconBg}>
              <Ionicons name="bus-outline" size={16} color={colors.text} />
            </View>
            <View style={styles.txDetails}>
              <Text style={styles.txTitle}>Route 138 - Pettah ➔ Maharagama</Text>
              <Text style={styles.txTime}>Today 08:30 AM · Tap In</Text>
            </View>
            <Text style={styles.txAmountDebit}>- LKR 120.00</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.txRow}>
            <View style={styles.txIconBgCredit}>
              <Ionicons name="arrow-down-circle-outline" size={16} color={colors.accentGreen} />
            </View>
            <View style={styles.txDetails}>
              <Text style={styles.txTitle}>Wallet Credit Top Up</Text>
              <Text style={styles.txTime}>Yesterday 04:15 PM · Online</Text>
            </View>
            <Text style={styles.txAmountCredit}>+ LKR 2,000.00</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.txRow}>
            <View style={styles.txIconBg}>
              <Ionicons name="bus-outline" size={16} color={colors.text} />
            </View>
            <View style={styles.txDetails}>
              <Text style={styles.txTitle}>Route 120 - Colombo ➔ Horana</Text>
              <Text style={styles.txTime}>09 Aug 2026 · Tap In</Text>
            </View>
            <Text style={styles.txAmountDebit}>- LKR 150.00</Text>
          </View>
        </View>

        {/* Pass Preferences */}
        <Text style={styles.sectionTitle}>Pass Settings</Text>
        <View style={styles.card}>
          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Text style={styles.settingTitle}>Auto-Renew Pass</Text>
              <Text style={styles.settingSub}>Automatically extend pass on monthly expiry</Text>
            </View>
            <Switch
              value={autoRenew}
              onValueChange={setAutoRenew}
              trackColor={{ false: '#2A2C38', true: colors.accentGreenDark }}
              thumbColor={autoRenew ? colors.accentGreen : '#8E929C'}
            />
          </View>
        </View>

        <PrimaryButton
          title="Top Up Wallet Credit"
          onPress={handleTopUp}
          iconName="wallet-outline"
          style={{ marginBottom: 20 }}
        />

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Global Bottom Navigation Bar */}
      <GlobalBottomNav activeTab="pass" onSelectTab={handleNavSelect} />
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
  topUpPill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topUpPillText: {
    fontSize: 12,
    color: colors.accentGreen,
    fontWeight: '700',
  },
  passCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  passCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  passLogoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passLogoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passCardBrand: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  passCardType: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  activeBadge: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentGreen,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accentGreen,
    letterSpacing: 0.5,
  },
  qrSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passInfoGroup: {
    flex: 1,
  },
  passHolderLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  passHolderName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginTop: 1,
  },
  passNumberText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentGreen,
    fontFamily: 'monospace',
    marginTop: 1,
  },
  passExpiryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 1,
  },
  walletRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  walletCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    justifyContent: 'space-between',
  },
  walletCardLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  walletBalanceText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginVertical: 4,
  },
  ptsUnit: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  walletAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  walletAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  greenSubText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.accentGreen,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    paddingLeft: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
  },
  coverageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coverageTextGroup: {
    flex: 1,
  },
  coverageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  coverageSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txIconBg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconBgCredit: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txDetails: {
    flex: 1,
  },
  txTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  txTime: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  txAmountDebit: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
  },
  txAmountCredit: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  settingToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
});
