/**
 * useAdminAuth hook
 * Subscribes to Firebase Auth state and exposes the current admin user.
 * Handles the loading state during the initial auth resolution.
 */

import { useState, useEffect } from 'react';
import { onAdminAuthChange } from '../services/adminService';
import type { User } from 'firebase/auth';

interface UseAdminAuthResult {
  user: User | null;
  isAuthenticated: boolean;
  authLoading: boolean;
}

export function useAdminAuth(): UseAdminAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAdminAuthChange((firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    authLoading,
  };
}
