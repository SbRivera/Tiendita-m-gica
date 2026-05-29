import api from './axios';
import { User, ApiResponse } from '../types';

export const getUsers = () =>
  api.get<ApiResponse<User[]>>('/users').then((r) => r.data.data!);

export const createUser = (data: { name: string; role: string }) =>
  api.post<ApiResponse<User>>('/users', data).then((r) => r.data.data!);

export const updateUser = (id: number, data: Partial<User>) =>
  api.put<ApiResponse<void>>(`/users/${id}`, data);

export const deleteUser = (id: number) =>
  api.delete<ApiResponse<void>>(`/users/${id}`);
