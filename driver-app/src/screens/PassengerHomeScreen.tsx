import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

type SeatCell = {
  id: number;
  status: number; // 1 = Available (Neon Green), 0 = Booked (Dark Gray)
} | null;

// Exact 5-Row Horizontal Bus Grid Layout matching user screenshot
const BUS_GRID_LAYOUT_5ROWS: SeatCell[][] = [
  // Row 1 (Top Window)
  [
    { id: 4, status: 1 }, { id: 8, status: 1 }, { id: 12, status: 1 }, { id: 16, status: 1 },
    null,
    { id: 22, status: 1 }, { id: 26, status: 1 }, { id: 30, status: 1 }, { id: 35, status: 1 },
  ],
  // Row 2 (Top Aisle)
  [
    { id: 3, status: 1 }, { id: 7, status: 1 }, { id: 11, status: 1 }, { id: 15, status: 1 },
    null,
    { id: 21, status: 1 }, { id: 25, status: 1 }, { id: 29, status: 1 }, { id: 34, status: 1 },
  ],
  // Row 3 (Middle Aisle Corridor with rear Seat 33)
  [
    null, null, null, null, null, null, null, null,
    { id: 33, status: 1 },
  ],
  // Row 4 (Bottom Aisle)
  [
    { id: 2, status: 0 }, { id: 6, status: 1 }, { id: 10, status: 1 }, { id: 14, status: 1 },
    { id: 18, status: 1 }, { id: 20, status: 1 }, { id: 24, status: 0 }, { id: 28, status: 1 },
    { id: 32, status: 1 },
  ],
  // Row 5 (Bottom Window)
  [
    { id: 1, status: 1 }, { id: 5, status: 1 }, { id: 9, status: 1 }, { id: 13, status: 0 },
    { id: 17, status: 1 }, { id: 19, status: 1 }, { id: 23, status: 0 }, { id: 27, status: 1 },
    { id: 31, status: 1 },
  ],
];

export function PassengerHomeScreen({ onLogout }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<NavTabType>('bus');
  const [selectedSeat, setSelectedSeat] = useState<number | null>(14);

  const handleLogout = async () => {
    await clearToken();
    if (onLogout) onLogout();
  };

  const handleSeatClick = (seatId: number, status: number) => {
    if (status === 0) {
      Alert.alert('Seat Occupied', `Seat #${seatId} is already booked by another passenger.`);
      return;
    }
    if (selectedSeat === seatId) {
      setSelectedSeat(null);
    } else {
      setSelectedSeat(seatId);
    }
  };

  const handleConfirmBookSeat = () => {
    if (!selectedSeat) {
      Alert.alert('Select a Seat', 'Please tap an available green seat on the layout to select it.');
      return;
    }
    Alert.alert(
      'Confirm Seat Reservation',
      `Book Seat #${selectedSeat} on Route 138 (Pettah ➔ Maharagama)?\n\nFare: LKR 120.00 will be deducted from your wallet balance.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Book Seat #${selectedSeat}`,
          onPress: () => {
            Alert.alert(
              'Seat Booked Successfully! 🎉',
              `Your reservation for Seat #${selectedSeat} on Bus # BUS-42 is confirmed.\nDigital QR Pass updated.`,
            );
          },
        },
      ],
    );
  };

  const handleBookTicket = (route: string) => {
    Alert.alert(
      'Book Digital E-Ticket',
      `Reserve seat on ${route}? (LKR 120.00 will be deducted from your transit pass)`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Book',
          onPress: () => {
            Alert.alert(
              'E-Ticket Issued',
              'Boarding QR ticket generated. View your pass in My Pass tab.',
            );
          },
        },
      ],
    );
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
        {/* Top Greeting & Profile Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greetingSubLabel}>Welcome back</Text>
            <Text style={styles.greetingText}>Hi, John Silva</Text>
          </View>

          <TouchableOpacity
            style={styles.profileAvatarBtn}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.8}
          >
            <Ionicons name="person-circle-outline" size={38} color={colors.accentGreen} />
          </TouchableOpacity>
        </View>

        {/* Route & Destination Search Bar */}
        <View style={styles.searchBar}>
          <View style={styles.searchIconCircle}>
            <Ionicons name="search-outline" size={18} color="#000000" />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search destination, route, or bus stop..."
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ marginRight: 10 }}>
              <Ionicons name="close-circle" size={18} color="#6B7280" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* 1. RECENT LAST BUS JOURNEY DETAILS CARD */}
        <Text style={styles.sectionTitle}>Recent Last Journey</Text>
        <View style={styles.recentJourneyCard}>
          <View style={styles.journeyHeaderRow}>
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={14} color={colors.accentGreen} />
              <Text style={styles.completedBadgeText}>Completed</Text>
            </View>
            <Text style={styles.journeyTimeText}>Today 08:30 AM</Text>
          </View>

          <Text style={styles.journeyRouteTitle}>Route 138 - Pettah ➔ Maharagama</Text>
          <Text style={styles.journeySubText}>Bus # BUS-42 · Seat #14 · A/C Express</Text>

          <View style={styles.journeyStopsRow}>
            <View style={styles.stopDotGreen} />
            <Text style={styles.stopNameText}>Pettah Terminal</Text>
            <Ionicons name="arrow-forward" size={12} color={colors.textMuted} style={{ marginHorizontal: 6 }} />
            <View style={styles.stopDotMuted} />
            <Text style={styles.stopNameText}>Maharagama Clock Tower</Text>
          </View>

          <View style={styles.journeyFooterRow}>
            <View style={styles.fareGroup}>
              <Text style={styles.fareLabel}>Fare Paid</Text>
              <Text style={styles.fareAmount}>LKR 120.00</Text>
            </View>
            <TouchableOpacity
              style={styles.receiptBtn}
              onPress={() => Alert.alert('E-Receipt', 'Journey Receipt #STS-84920 downloaded to pass wallet.')}
              activeOpacity={0.8}
            >
              <Ionicons name="document-text-outline" size={14} color={colors.accentGreen} style={{ marginRight: 4 }} />
              <Text style={styles.receiptBtnText}>View Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. BOOK SEAT OPTION CARD (EXACT BUS CABIN GRID MATCHING SCREENSHOT) */}
        <Text style={styles.sectionTitle}>Book Seat</Text>
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.headerTitleGroup}>
              
            
            </View>
            <Text style={styles.cardSubHeader}>31 seats available</Text>
          </View>

          

          {/* Horizontal Scrollable Bus Seat Matrix Grid */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalGridScrollContent}
          >
            <View style={styles.grid5RowContainer}>
              {BUS_GRID_LAYOUT_5ROWS.map((rowCells, rIdx) => (
                <View key={rIdx} style={styles.gridRow}>
                  {rowCells.map((cell, cIdx) => {
                    if (!cell) {
                      return <View key={cIdx} style={styles.seatCellEmpty} />;
                    }
                    const isSelected = selectedSeat === cell.id;
                    const isAvailable = cell.status === 1;

                    return (
                      <TouchableOpacity
                        key={cIdx}
                        style={[
                          styles.seatCell,
                          isAvailable && styles.seatCellAvailable,
                          !isAvailable && styles.seatCellBooked,
                          isSelected && styles.seatCellSelected,
                        ]}
                        onPress={() => handleSeatClick(cell.id, cell.status)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.seatCellText,
                            isSelected && styles.seatCellTextSelected,
                            !isAvailable && styles.seatCellTextBooked,
                          ]}
                        >
                          {cell.id}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Seat Status Legend */}
          <View style={styles.seatLegendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accentGreen }]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#22242D' }]} />
              <Text style={styles.legendText}>Booked</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.accentGreen }]} />
              <Text style={styles.legendText}>Selected</Text>
            </View>
          </View>

          {/* Booking Action Bar */}
          <View style={styles.bookingActionBar}>
            <View style={styles.selectedSeatInfo}>
              <Text style={styles.selectedSeatLabel}>Selected Seat</Text>
              <Text style={styles.selectedSeatVal}>
                {selectedSeat ? `Seat #${selectedSeat}` : 'None Selected'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.confirmBookBtn, !selectedSeat && styles.confirmBookBtnDisabled]}
              onPress={handleConfirmBookSeat}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-circle" size={16} color={selectedSeat ? '#000000' : colors.textMuted} style={{ marginRight: 6 }} />
              <Text style={[styles.confirmBookBtnText, !selectedSeat && styles.confirmBookBtnTextDisabled]}>
                Book Seat {selectedSeat ? ` ${selectedSeat}` : ''}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Real-time Bus Arrivals Queue */}
        <Text style={styles.sectionTitle}>Real-Time Bus Arrivals</Text>
        <View style={styles.queueCard}>
          {/* Item 1 */}
          <TouchableOpacity
            style={styles.busItemRow}
            onPress={() => handleBookTicket('Route 138')}
            activeOpacity={0.8}
          >
            <View style={styles.busIconBadge}>
              <Ionicons name="bus" size={20} color={colors.accentGreen} />
            </View>
            <View style={styles.busDetails}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.busRouteName}>Route 138</Text>
                <View style={styles.seatsBadgeGreen}>
                  <Text style={styles.seatsBadgeText}>14 Seats</Text>
                </View>
              </View>
              <Text style={styles.busRouteSub}>Pettah · Town Hall · Maharagama</Text>
            </View>
            <View style={styles.busEtaGroup}>
              <Text style={styles.busEtaNumber}>3 min</Text>
              <Text style={styles.busDistance}>0.8 km</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Item 2 */}
          <TouchableOpacity
            style={styles.busItemRow}
            onPress={() => handleBookTicket('Route 120')}
            activeOpacity={0.8}
          >
            <View style={styles.busIconBadge}>
              <Ionicons name="bus" size={20} color={colors.accentGreen} />
            </View>
            <View style={styles.busDetails}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.busRouteName}>Route 120</Text>
                <View style={styles.seatsBadgeYellow}>
                  <Text style={styles.seatsBadgeTextYellow}>8 Seats</Text>
                </View>
              </View>
              <Text style={styles.busRouteSub}>Colombo Fort · Nugegoda · Horana</Text>
            </View>
            <View style={styles.busEtaGroup}>
              <Text style={styles.busEtaNumber}>7 min</Text>
              <Text style={styles.busDistance}>2.4 km</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Item 3 */}
          <TouchableOpacity
            style={styles.busItemRow}
            onPress={() => handleBookTicket('Route EX-01')}
            activeOpacity={0.8}
          >
            <View style={styles.busIconBadge}>
              <Ionicons name="bus" size={20} color="#3B82F6" />
            </View>
            <View style={styles.busDetails}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.busRouteName}>Route EX-01</Text>
                <View style={styles.seatsBadgeRed}>
                  <Text style={styles.seatsBadgeTextRed}>Full</Text>
                </View>
              </View>
              <Text style={styles.busRouteSub}>Highway Express · Galle Fort</Text>
            </View>
            <View style={styles.busEtaGroup}>
              <Text style={styles.busEtaNumber}>12 min</Text>
              <Text style={styles.busDistance}>5.1 km</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Actions Grid */}
        <Text style={styles.sectionTitle}>Passenger Services</Text>
        <View style={styles.servicesGrid}>
          <TouchableOpacity
            style={styles.serviceBox}
            onPress={() => navigation.navigate('MyPass')}
            activeOpacity={0.8}
          >
            <Ionicons name="wallet-outline" size={22} color={colors.accentGreen} />
            <Text style={styles.serviceBoxTitle}>Pass Wallet</Text>
            <Text style={styles.serviceBoxSub}>LKR 2,450.00</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceBox}
            onPress={() => navigation.navigate('CreateRoute')}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={22} color={colors.accentGreen} />
            <Text style={styles.serviceBoxTitle}>Routes & Stops</Text>
            <Text style={styles.serviceBoxSub}>View All Lines</Text>
          </TouchableOpacity>
        </View>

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
    marginBottom: 20,
    marginTop: 46,
  },
  greetingSubLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '500',
    color: colors.text,
    marginTop: 2,
  },
  profileAvatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    borderRadius: 30,
    paddingHorizontal: 6,
    paddingVertical: 6,
    marginBottom: 20,
  },
  searchIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },

  // 1. RECENT LAST BUS JOURNEY CARD STYLES
  recentJourneyCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    marginBottom: 24,
  },
  journeyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  completedBadge: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.6,
  },
  journeyTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  journeyRouteTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
  },
  journeySubText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  journeyStopsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 14,
  },
  stopDotGreen: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentGreen,
    marginRight: 6,
  },
  stopDotMuted: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textMuted,
    marginRight: 6,
  },
  stopNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  journeyFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fareGroup: {
    gap: 1,
  },
  fareLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.textMuted,
  },
  fareAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
  },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  receiptBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentGreen,
  },

  // 2. BUS SEAT CARD STYLES (EXACT 5-ROW LAYOUT MATCHING USER SCREENSHOT)
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    marginBottom: 24,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  cardSubHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  busOrientationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 14,
  },
  busOrientationText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  horizontalGridScrollContent: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  grid5RowContainer: {
    gap: 6,
    marginBottom: 16,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 6,
  },
  seatCell: {
    width: 33,
    height: 33,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatCellEmpty: {
    width: 33,
    height: 33,
  },
  seatCellAvailable: {
    backgroundColor: colors.accentGreen,
  },
  seatCellBooked: {
    backgroundColor: '#22242D',
  },
  seatCellSelected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.accentGreen,
  },
  seatCellText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#000000',
  },
  seatCellTextSelected: {
    color: '#000000',
  },
  seatCellTextBooked: {
    color: '#525666',
  },
  seatLegendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginBottom: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  bookingActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    padding: 12,
  },
  selectedSeatInfo: {
    gap: 1,
  },
  selectedSeatLabel: {
    fontSize: 9,
    fontWeight: '500',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  selectedSeatVal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  confirmBookBtn: {
    backgroundColor: colors.accentGreen,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  confirmBookBtnDisabled: {
    backgroundColor: colors.surfaceElevated,
  },
  confirmBookBtnText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  confirmBookBtnTextDisabled: {
    color: colors.textMuted,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    paddingLeft: 2,
  },
  queueCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  busItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  busIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busDetails: {
    flex: 1,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  busRouteName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  seatsBadgeGreen: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  seatsBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  seatsBadgeYellow: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  seatsBadgeTextYellow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.warning,
  },
  seatsBadgeRed: {
    backgroundColor: 'rgba(255, 59, 107, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  seatsBadgeTextRed: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.danger,
  },
  busRouteSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  busEtaGroup: {
    alignItems: 'flex-end',
  },
  busEtaNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  busDistance: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  servicesGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  serviceBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  serviceBoxTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  serviceBoxSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
