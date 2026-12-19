import { auth } from '../config/firebase';
import { apiRequest } from './apiService';

export const getMyProfile = async () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('User is not logged in.');
  }

  const token = await user.getIdToken();

  return apiRequest(
    '/users/me',
    { method: 'GET' },
    token,
  );
};

export const updateMyProfile = async (
  name: string,
  phone: string,
) => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('User is not logged in.');
  }

  const token = await user.getIdToken();

  return apiRequest(
    '/users/me',
    {
      method: 'PATCH',
      body: JSON.stringify({ name, phone }),
    },
    token,
  );
};