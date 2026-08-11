import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export type NavTabType = 'bus' | 'routes' | 'pass' | 'profile';

type Props = {
  activeTab: NavTabType;
  onSelectTab: (tab: NavTabType) => void;
};

export function GlobalBottomNav({ activeTab, onSelectTab }: Props) {
  const tabs: {
    id: NavTabType;
    label: string;
    activeIcon: keyof typeof Ionicons.glyphMap;
    inactiveIcon: keyof typeof Ionicons.glyphMap;
  }[] = [
    { id: 'bus', label: 'Bus', activeIcon: 'bus', inactiveIcon: 'bus-outline' },
    { id: 'routes', label: 'Routes', activeIcon: 'compass', inactiveIcon: 'compass-outline' },
    { id: 'pass', label: 'My Pass', activeIcon: 'flash', inactiveIcon: 'flash-outline' },
    { id: 'profile', label: 'Profile', activeIcon: 'person', inactiveIcon: 'person-outline' },
  ];

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.pillBar}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => onSelectTab(tab.id)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.inactiveIcon}
                size={20}
                color={isActive ? colors.navActiveText : colors.navInactiveText}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? colors.navActiveText : colors.navInactiveText },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  pillBar: {
    flexDirection: 'row',
    backgroundColor: colors.navBackground,
    borderRadius: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  tabButton: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 24,
    minWidth: 64,
  },
  tabButtonActive: {
    backgroundColor: colors.navActiveBg,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    letterSpacing: 0.2,
  },
});
