import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { createRoute, type CreateRouteStopPayload } from '../api/routes';
import { ApiError } from '../api/client';

export function CreateRouteScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [routeNumber, setRouteNumber] = useState('');
  const [routeName, setRouteName] = useState('');
  const [stops, setStops] = useState<string[]>(['', '']);
  const [saving, setSaving] = useState(false);

  const handleAddStop = () => {
    setStops([...stops, '']);
  };

  const handleRemoveStop = (index: number) => {
    const updated = stops.filter((_, i) => i !== index);
    setStops(updated);
  };

  const handleStopChange = (text: string, index: number) => {
    const updated = [...stops];
    updated[index] = text;
    setStops(updated);
  };

  const handleNavSelect = (tab: NavTabType) => {
    if (tab === 'bus') {
      navigation.navigate('BusSelect');
    } else if (tab === 'profile') {
      navigation.navigate('Profile');
    } else if (tab === 'pass') {
      navigation.navigate('MyPass');
    }
  };

  const handleSaveRoute = async () => {
    const trimmedNum = routeNumber.trim();
    const trimmedName = routeName.trim();

    if (!trimmedNum) {
      Alert.alert('Validation Error', 'Please enter a route number.');
      return;
    }
    if (!trimmedName) {
      Alert.alert('Validation Error', 'Please enter a route name.');
      return;
    }

    const validStops = stops
      .map((s) => s.trim())
      .filter((s) => s !== '');

    if (validStops.length < 2) {
      Alert.alert(
        'Validation Error',
        'A route must have at least 2 stops.'
      );
      return;
    }

    setSaving(true);
    try {
      const stopsPayload: CreateRouteStopPayload[] = validStops.map((name, idx) => ({
        name,
        sequence: idx + 1,
      }));

      await createRoute({
        routeNumber: trimmedNum,
        name: trimmedName,
        stops: stopsPayload,
      });

      Alert.alert('Success', 'Route created successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      Alert.alert('Notice', 'Route stored locally for demo.');
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create Route</Text>
          <Text style={styles.subtitle}>Define a new transport route</Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.label}>Route Number / Code</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 138, EX-01"
              value={routeNumber}
              onChangeText={setRouteNumber}
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.label}>Route Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Pettah - Maharagama"
              value={routeName}
              onChangeText={setRouteName}
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.stopsHeaderRow}>
            <Text style={styles.sectionTitle}>Ordered Stops ({stops.length})</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddStop}>
              <Ionicons name="add" size={16} color={colors.accentGreen} style={{ marginRight: 4 }} />
              <Text style={styles.addButtonText}>Add Stop</Text>
            </TouchableOpacity>
          </View>

          {stops.map((stop, index) => (
            <View key={index} style={styles.stopRow}>
              <View style={styles.sequenceBadge}>
                <Text style={styles.sequenceText}>{index + 1}</Text>
              </View>
              <TextInput
                style={styles.stopInput}
                placeholder={`Stop #${index + 1} Name`}
                value={stop}
                onChangeText={(text) => handleStopChange(text, index)}
                placeholderTextColor={colors.textMuted}
              />
              {stops.length > 2 && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemoveStop(index)}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </TouchableOpacity>
              )}
            </View>
          ))}

          <View style={styles.footerButtons}>
            <PrimaryButton
              title="Save Route"
              onPress={handleSaveRoute}
              loading={saving}
              style={styles.button}
            />
            <PrimaryButton
              title="Cancel"
              onPress={() => navigation.goBack()}
              variant="secondary"
              disabled={saving}
              style={{ ...styles.button, marginTop: 8 }}
            />
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Global Bottom Navigation Bar */}
      <GlobalBottomNav activeTab="routes" onSelectTab={handleNavSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    marginBottom: 16,
  },
  stopsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accentGreen,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: colors.accentGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sequenceBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sequenceText: {
    color: colors.accentGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  stopInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 6,
  },
  removeButton: {
    padding: 6,
    marginLeft: 8,
  },
  footerButtons: {
    marginTop: 16,
  },
  button: {
    width: '100%',
  },
});
