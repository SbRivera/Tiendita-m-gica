import api from './axios';
import { Product, Category, ApiResponse } from '../types';

export const getProducts = (activeOnly = false) =>
  api.get<ApiResponse<Product[]>>('/products', { params: activeOnly ? { active: '1' } : {} })
    .then((r) => r.data.data!);

export const getProduct = (id: number) =>
  api.get<ApiResponse<Product>>(`/products/${id}`).then((r) => r.data.data!);

export const createProduct = (formData: FormData) =>
  api.post<ApiResponse<{ id: number }>>('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data.data!);

export const updateProduct = (id: number, formData: FormData) =>
  api.put<ApiResponse<void>>(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteProduct = (id: number) =>
  api.delete<ApiResponse<void>>(`/products/${id}`);

export const getCategories = () =>
  api.get<ApiResponse<Category[]>>('/products/categories').then((r) => r.data.data!);

export const createCategory = (name: string) =>
  api.post<ApiResponse<Category>>('/products/categories', { name }).then((r) => r.data.data!);
