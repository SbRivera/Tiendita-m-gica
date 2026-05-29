import api from './axios';
import { CreateSalePayload, SaleResult, Sale, ApiResponse } from '../types';

export const createSale = (payload: CreateSalePayload) =>
  api.post<ApiResponse<SaleResult>>('/sales', payload).then((r) => r.data.data!);

export const getSales = () =>
  api.get<ApiResponse<Sale[]>>('/sales').then((r) => r.data.data!);

export const getSale = (id: number) =>
  api.get<ApiResponse<Sale>>(`/sales/${id}`).then((r) => r.data.data!);
