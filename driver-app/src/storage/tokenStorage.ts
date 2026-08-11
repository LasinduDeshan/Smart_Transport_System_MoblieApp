import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'sts_driver_jwt';
const ROLE_KEY = 'sts_user_role';

export type UserRole = 'PASSENGER' | 'DRIVER' | 'OPERATOR';

export async function saveToken(token: string, role: UserRole = 'DRIVER'): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(ROLE_KEY, role);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function getRole(): Promise<UserRole> {
  const role = await SecureStore.getItemAsync(ROLE_KEY);
  return (role as UserRole) || 'DRIVER';
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(ROLE_KEY);
}
