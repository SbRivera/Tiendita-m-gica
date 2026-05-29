import api from './axios';
import { PrizeHistory, ApiResponse } from '../types';

export const spinPrize = (data: { client_id: number; vendor_id: number; product_id: number }) =>
  api.post<ApiResponse<{ prizeId: number; productName: string; pointsUsed: number }>>('/prizes/spin', data)
    .then((r) => r.data.data!);

export const getPrizes = () =>
  api.get<ApiResponse<PrizeHistory[]>>('/prizes').then((r) => r.data.data!);
