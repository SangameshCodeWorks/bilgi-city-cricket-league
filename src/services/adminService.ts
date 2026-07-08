/**
 * Admin Authentication Service
 * Wraps Firebase Auth for admin login/logout operations.
 */

import {
  auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from '../firebase/auth';

/**
 * Log in an admin with email and password.
 * Throws on invalid credentials — caller should handle the error.
 */
export async function loginAdmin(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/**
 * Sign out the currently authenticated admin.
 */
export async function logoutAdmin(): Promise<void> {
  await signOut(auth);
}

/**
 * Subscribe to auth state changes.
 * Returns an unsubscribe function — call it in useEffect cleanup.
 */
export function onAdminAuthChange(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Get the currently signed-in user (synchronous, may be null before auth resolves).
 */
export function getCurrentAdmin(): User | null {
  return auth.currentUser;
}
