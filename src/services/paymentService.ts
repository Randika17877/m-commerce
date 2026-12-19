
import { auth } from '../config/firebase';
import { apiRequest } from './apiService';

export interface PayHerePayment {
  sandbox: boolean;
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  amount: string;
  currency: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
}

export interface PayHereCheckout {
  checkoutUrl: string;
  payment: PayHerePayment;
}

export const createPayHereCheckout = async (
  orderId: string,
): Promise<PayHereCheckout> => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please login before making a payment.');
  }

  const token = await user.getIdToken();

  return apiRequest(
    '/payments/checkout',
    {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    },
    token,
  ) as Promise<PayHereCheckout>;
};
