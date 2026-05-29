import api from './axios';
import { User, ApiResponse } from '../types';

export const getLoginProfiles = () =>
  api.get<ApiResponse<User[]>>('/auth/users').then((r) => r.data.data!);

export const login = (userId: number) =>
  api.post<ApiResponse<User>>('/auth/login', { userId }).then((r) => r.data.data!);
