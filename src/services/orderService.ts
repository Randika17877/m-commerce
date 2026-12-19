
import { auth } from '../config/firebase';
import { apiRequest } from './apiService';

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number | string;
  deliveryFee: number | string;
  total: number | string;
  currency: string;
  shippingAddressId: string;
  billingAddressId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

const getAuthToken = async (): Promise<string> => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please login to place an order.');
  }

  return user.getIdToken();
};

export const createOrder = async (
  shippingAddressId: string,
  billingAddressId?: string,
): Promise<Order> => {
  const token = await getAuthToken();

  const body: {
    shippingAddressId: string;
    billingAddressId?: string;
  } = {
    shippingAddressId,
  };

  if (billingAddressId) {
    body.billingAddressId = billingAddressId;
  }

  return apiRequest(
    '/orders',
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
    token,
  ) as Promise<Order>;
};

export const getOrders = async (): Promise<Order[]> => {
  const token = await getAuthToken();

  return apiRequest(
    '/orders',
    {
      method: 'GET',
    },
    token,
  ) as Promise<Order[]>;
};

export const getOrder = async (orderId: string): Promise<Order> => {
  const token = await getAuthToken();

  return apiRequest(
    `/orders/${orderId}`,
    {
      method: 'GET',
    },
    token,
  ) as Promise<Order>;
};
