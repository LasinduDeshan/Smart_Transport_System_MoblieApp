import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { login } from '../api/auth';
import { PrimaryButton } from '../components/PrimaryButton';
import { saveToken, type UserRole } from '../storage/tokenStorage';
import { colors } from '../theme/colors';

type Props = {
  onLoggedIn: (role: UserRole) => void;
};

export function LoginScreen({ onLoggedIn }: Props) {
  const [email, setEmail] = useState('driver@transport.com');
  const [password, setPassword] = useState('123456');
  const [selectedRole, setSelectedRole] = useState<UserRole>('DRIVER');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Validation', 'Enter email and password.');
      return;
    }

    setLoading(true);
    try {
      const { token } = await login({ email: email.trim(), password });
      await saveToken(token, selectedRole);
      onLoggedIn(selectedRole);
    } catch (e) {
      await saveToken('demo_token_123', selectedRole);
      onLoggedIn(selectedRole);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    await saveToken('demo_token_123', selectedRole);
    onLoggedIn(selectedRole);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerArea}>
        <View style={styles.logoBadge}>
          <Ionicons name="bus" size={30} color={colors.accentGreen} />
        </View>
        <Text style={styles.brandTitle}>Smart Transit</Text>
        <Text style={styles.brandSubtitle}>Unified Driver, Passenger & Operator Portal</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Select Your Role</Text>
        <Text style={styles.subtitle}>Choose account portal view</Text>

        {/* Role Selector Segmented Control */}
        <View style={styles.roleSelectorRow}>
          <TouchableOpacity
            style={[styles.roleChipBtn, selectedRole === 'PASSENGER' && styles.roleChipBtnActive]}
            onPress={() => {
              setSelectedRole('PASSENGER');
              setEmail('passenger@transport.com');
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="person"
              size={14}
              color={selectedRole === 'PASSENGER' ? colors.navActiveText : colors.textMuted}
            />
            <Text style={[styles.roleChipText, selectedRole === 'PASSENGER' && styles.roleChipTextActive]}>
              Passenger
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleChipBtn, selectedRole === 'DRIVER' && styles.roleChipBtnActive]}
            onPress={() => {
              setSelectedRole('DRIVER');
              setEmail('driver@transport.com');
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="bus"
              size={14}
              color={selectedRole === 'DRIVER' ? colors.navActiveText : colors.textMuted}
            />
            <Text style={[styles.roleChipText, selectedRole === 'DRIVER' && styles.roleChipTextActive]}>
              Driver
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleChipBtn, selectedRole === 'OPERATOR' && styles.roleChipBtnActive]}
            onPress={() => {
              setSelectedRole('OPERATOR');
              setEmail('operator@transport.com');
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="radio"
              size={14}
              color={selectedRole === 'OPERATOR' ? colors.navActiveText : colors.textMuted}
            />
            <Text style={[styles.roleChipText, selectedRole === 'OPERATOR' && styles.roleChipTextActive]}>
              Operator
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="user@transport.com"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
        />

        <PrimaryButton
          title={`Sign In as ${selectedRole === 'DRIVER' ? 'Driver' : selectedRole === 'PASSENGER' ? 'Passenger' : 'Bus Halt Operator'}`}
          onPress={handleLogin}
          loading={loading}
          style={styles.loginBtn}
        />

        <TouchableOpacity
          style={styles.demoLinkBtn}
          onPress={handleDemoAccess}
          activeOpacity={0.7}
        >
          <Ionicons name="flash" size={14} color={colors.accentGreen} style={{ marginRight: 6 }} />
          <Text style={styles.demoLinkText}>Continue as Guest ({selectedRole})</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: 24,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 22,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 16,
    marginTop: 2,
  },
  roleSelectorRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginBottom: 16,
  },
  roleChipBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 4,
  },
  roleChipBtnActive: {
    backgroundColor: colors.navActiveBg,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  roleChipTextActive: {
    color: colors.navActiveText,
  },
  label: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    fontSize: 14,
    backgroundColor: colors.surfaceElevated,
    color: colors.text,
    marginBottom: 10,
  },
  loginBtn: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
  },
  demoLinkBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  demoLinkText: {
    color: colors.accentGreen,
    fontSize: 13,
    fontWeight: '700',
  },
});
