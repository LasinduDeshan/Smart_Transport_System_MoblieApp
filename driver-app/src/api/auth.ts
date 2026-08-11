import { USE_MOCK_API } from '../config/env';
import { apiRequest } from './client';
import { mockLogin } from './mockApi';
import type { LoginRequest, LoginResponse } from '../types';

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCK_API) {
    return mockLogin(credentials);
  }
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: credentials,
    auth: false,
  });
}
