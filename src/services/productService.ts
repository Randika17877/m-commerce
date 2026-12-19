
import { apiRequest } from './apiService';

export interface Product {
  id: string;
  productId: string | null;
  title: string;
  description: string | null;
  price: string | number;
  categoryId: string;
  images: string[];
  stockCount: number;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
  rating: number;
  reviewCount: number;
  category?: {
    id: string;
    name: string;
  };
}

interface ProductsApiResponse {
  value: Product[];
  Count: number;
}

export const getProducts = async (): Promise<Product[]> => {
  const response = await apiRequest('/products') as
    | Product[]
    | ProductsApiResponse;

  // Support both a plain array and the current API response format.
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.value)) {
    return response.value;
  }

  throw new Error('Invalid products response from server.');
};
