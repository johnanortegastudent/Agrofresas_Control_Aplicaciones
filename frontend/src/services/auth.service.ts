import api from './api';
import { LoginRequest, LoginResponse, User, ApiResponse } from '../types';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<ApiResponse<LoginResponse>>('/api/auth/login', credentials);
    return response.data.data!;
  },

  async register(userData: { email: string; password: string; nombre: string; rol: string }): Promise<User> {
    const response = await api.post<ApiResponse<{ user: User }>>('/api/auth/register', userData);
    return response.data.data!.user;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<ApiResponse<{ user: User }>>('/api/auth/me');
    return response.data.data!.user;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
