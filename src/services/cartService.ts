
import { auth } from '../config/firebase';
import { apiRequest } from './apiService';

const getAuthToken = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please login to add products to your cart.');
  }

  return user.getIdToken();
};

export const addToCart = async (
  productId: string,
  quantity: number = 1,
) => {
  const token = await getAuthToken();

  return apiRequest(
    '/cart',
    {
      method: 'POST',
      body: JSON.stringify({
        productId,
        quantity,
      }),
    },
    token,
  );
};

export const getCart = async () => {
  const token = await getAuthToken();

  return apiRequest('/cart', { method: 'GET' }, token);
};

export const updateCartQuantity = async (
  productId: string,
  quantity: number,
) => {
  const token = await getAuthToken();

  return apiRequest(
    `/cart/${productId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    },
    token,
  );
};

export const removeFromCart = async (productId: string) => {
  const token = await getAuthToken();

  return apiRequest(
    `/cart/${productId}`,
    { method: 'DELETE' },
    token,
  );
};
