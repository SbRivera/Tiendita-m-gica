// Tipos compartidos del backend
export interface User {
  id: number;
  name: string;
  role: 'admin' | 'vendor';
  is_active: number;
  created_at: string;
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
  created_at: string;
}

export interface Client {
  id: number;
  name: string;
  phone: string | null;
  points: number;
  created_at: string;
}

export interface Sale {
  id: number;
  vendor_id: number;
  client_id: number | null;
  total: number;
  created_at: string;
}

export interface SaleItem {
  product_id: number;
  quantity: number;
  unit_price: number;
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
}
