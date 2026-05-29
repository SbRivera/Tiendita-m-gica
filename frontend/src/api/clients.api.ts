import api from './axios';
import { Client, ApiResponse } from '../types';

export const getClients = () =>
  api.get<ApiResponse<Client[]>>('/clients').then((r) => r.data.data!);

export const getClient = (id: number) =>
  api.get<ApiResponse<Client>>(`/clients/${id}`).then((r) => r.data.data!);

export const createClient = (data: { name: string; phone?: string }) =>
  api.post<ApiResponse<Client>>('/clients', data).then((r) => r.data.data!);

export const updateClient = (id: number, data: Partial<Client>) =>
  api.put<ApiResponse<void>>(`/clients/${id}`, data);

export const deleteClient = (id: number) =>
  api.delete<ApiResponse<void>>(`/clients/${id}`);

export const getClientPointsHistory = (id: number) =>
  api.get<ApiResponse<any[]>>(`/clients/${id}/points-history`).then((r) => r.data.data!);
