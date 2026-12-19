import { Platform } from 'react-native';

const API_HOST = Platform.select({
  android: 'https://d11c-2402-4000-13c5-7452-190f-bfeb-1a29-5ac0.ngrok-free.app',
  ios: 'http://localhost:3000',
  default: 'http://localhost:3000',
});

export const API_BASE_URL = `${API_HOST}/api/v1`;
