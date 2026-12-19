
import { auth } from '../config/firebase';
import { apiRequest } from './apiService';

export interface Address {
  id: string;
  userId: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  district?: string | null;
  postalCode?: string | null;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAddressData {
  type?: 'HOME' | 'WORK' | 'OTHER';
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  district?: string;
  postalCode?: string;
  isDefault?: boolean;
}

const getAuthToken = async (): Promise<string> => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please login to manage your addresses.');
  }

  return user.getIdToken();
};

// Get all saved addresses
export const getAddresses = async (): Promise<Address[]> => {
  const token = await getAuthToken();

  const response = await apiRequest(
    '/addresses',
    { method: 'GET' },
    token,
  );

  return response as Address[];
};

// Get one address
export const getAddress = async (
  addressId: string,
): Promise<Address> => {
  const token = await getAuthToken();

  return apiRequest(
    `/addresses/${addressId}`,
    { method: 'GET' },
    token,
  ) as Promise<Address>;
};

// Create a new address
export const createAddress = async (
  data: CreateAddressData,
): Promise<Address> => {
  const token = await getAuthToken();

  return apiRequest(
    '/addresses',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
    token,
  ) as Promise<Address>;
};

// Update an existing address
export const updateAddress = async (
  addressId: string,
  data: Partial<CreateAddressData>,
): Promise<Address> => {
  const token = await getAuthToken();

  return apiRequest(
    `/addresses/${addressId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(data),
    },
    token,
  ) as Promise<Address>;
};
