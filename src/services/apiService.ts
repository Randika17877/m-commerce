
import { API_BASE_URL } from '../config/api';

export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {},
  token?: string,
) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `API request failed: ${response.status}`,
    );
  }

  return data;
};
