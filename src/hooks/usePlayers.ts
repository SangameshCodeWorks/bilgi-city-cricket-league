/**
 * usePlayers hook
 * Subscribes to all player registrations from Firestore with real-time updates.
 * Only works when the user is authenticated (admin).
 */

import { useState, useEffect } from 'react';
import { subscribeToPlayers } from '../services/playerService';
import type { PlayerRegistration } from '../types';

interface UsePlayersResult {
  players: PlayerRegistration[];
  loading: boolean;
  error: string | null;
}

export function usePlayers(isAuthenticated: boolean): UsePlayersResult {
  const [players, setPlayers] = useState<PlayerRegistration[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only subscribe when admin is logged in
    if (!isAuthenticated) {
      setPlayers([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeToPlayers(
      (fetchedPlayers) => {
        setPlayers(fetchedPlayers);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError('Failed to load players. Please check your connection and try again.');
        setLoading(false);
        console.error('usePlayers error:', err);
      }
    );

    return () => unsubscribe();
  }, [isAuthenticated]);

  return { players, loading, error };
}
