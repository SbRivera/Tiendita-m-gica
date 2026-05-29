export interface User {
  id: number;
  name: string;
  role: 'admin' | 'vendor';
  is_active?: number;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  category_id: number;
  category_name?: string;
  price: number;
  stock: number;
  image_url: string | null;
  is_active: number;
  created_at?: string;
}

export interface Client {
  id: number;
  name: string;
  phone: string | null;
  points: number;
  created_at?: string;
}

export interface SaleItem {
  product_id: number;
  product_name?: string;
  quantity: number;
  unit_price: number;
}

export interface Sale {
  id: number;
  vendor_id: number;
  client_id: number | null;
  total: number;
  created_at: string;
  vendor_name?: string;
  client_name?: string;
  items?: SaleItem[];
}

export interface CreateSalePayload {
  vendor_id: number;
  client_id?: number;
  items: { product_id: number; quantity: number; unit_price: number }[];
}

export interface SaleResult {
  saleId: number;
  total: number;
  newPoints: number;
  totalPoints: number;
  prizeTrigger: boolean;
}

export interface PrizeHistory {
  id: number;
  client_id: number;
  vendor_id: number;
  product_id: number;
  points_used: number;
  created_at: string;
  client_name?: string;
  vendor_name?: string;
  product_name?: string;
  product_image?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
