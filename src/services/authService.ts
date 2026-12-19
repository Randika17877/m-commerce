
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User,
} from 'firebase/auth';

import { auth } from '../config/firebase';

// Register a new user
export const registerUser = async (
  email: string,
  password: string,
) => {
  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  return result.user;
};

// Login existing user
export const loginUser = async (
  email: string,
  password: string,
) => {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  return result.user;
};

// Logout user
export const logoutUser = async () => {
  await signOut(auth);
};

// Reset password
export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email.trim());
};

// Get current logged-in user
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};
