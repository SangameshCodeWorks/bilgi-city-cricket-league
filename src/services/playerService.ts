/**
 * Player Service
 * All Firestore operations for player registrations.
 *
 * Collections used:
 *   - players/      : player registration documents
 *   - settings/counter : atomic registration ID counter
 */

import {
  db,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  writeBatch,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type QuerySnapshot,
  type DocumentData,
} from '../firebase/firestore';
import { uploadFile } from './uploadService';
import type { PlayerRegistration } from '../types';

const PLAYERS_COLLECTION = 'players';
const SETTINGS_COLLECTION = 'settings';
const COUNTER_DOC = 'counter';

// ────────────────────────────────────────────────────────────────────────────────
// Registration ID Generation (atomic, no duplicates)
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Atomically increments the registration counter and returns the next ID.
 * Format: BCL-2026-XXXX (zero-padded to 4 digits)
 */
async function generateRegistrationId(): Promise<string> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    const nextNum = mockPlayers.length + 1;
    return `BCL-2026-${String(nextNum).padStart(4, '0')}`;
  }
  try {
    const counterRef = doc(db, SETTINGS_COLLECTION, COUNTER_DOC);

    const newNumber = await runTransaction(db, async (transaction) => {
      const counterSnap = await transaction.get(counterRef);
      const current = counterSnap.exists() ? (counterSnap.data().lastRegistrationNumber as number) : 0;
      const next = current + 1;
      transaction.set(counterRef, { lastRegistrationNumber: next }, { merge: true });
      return next;
    });

    const padded = String(newNumber).padStart(4, '0');
    return `BCL-2026-${padded}`;
  } catch (err: any) {
    console.error('[Firestore Error] generateRegistrationId (settings/counter transaction) failed:', err);
    throw new Error(`Permission denied or database error during Registration ID generation: ${err.message || err}`);
  }
}

// ────────────────────────────────────────────────────────────────────────────────
// Validation Helpers
// ────────────────────────────────────────────────────────────────────────────────

/** Returns true if a player with this mobile already exists */
export async function checkDuplicateMobile(mobile: string): Promise<boolean> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    return mockPlayers.some((p: any) => p.mobile === mobile);
  }
  if (import.meta.env.VITE_BYPASS_DUPLICATE_CHECK === 'true') {
    console.warn('[Local Bypass] checkDuplicateMobile validation bypassed.');
    return false;
  }
  try {
    const docRef = doc(db, 'mobiles', mobile);
    const snap = await getDoc(docRef);
    return snap.exists();
  } catch (err: any) {
    console.error('[Firestore Error] checkDuplicateMobile (mobiles query) failed:', err);
    throw new Error(`Permission denied or database error during Mobile number check: ${err.message || err}`);
  }
}

/** Returns true if a player with this transaction ID already exists */
export async function checkDuplicateTransactionId(transactionId: string): Promise<boolean> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    return mockPlayers.some((p: any) => (p.utrNumber || p.transactionId) === transactionId);
  }
  if (import.meta.env.VITE_BYPASS_DUPLICATE_CHECK === 'true') {
    console.warn('[Local Bypass] checkDuplicateTransactionId validation bypassed.');
    return false;
  }
  try {
    const docRef = doc(db, 'transactions', transactionId);
    const snap = await getDoc(docRef);
    return snap.exists();
  } catch (err: any) {
    console.error('[Firestore Error] checkDuplicateTransactionId (transactions query) failed:', err);
    throw new Error(`Permission denied or database error during Transaction ID check: ${err.message || err}`);
  }
}

// ────────────────────────────────────────────────────────────────────────────────
// Create Player
// ────────────────────────────────────────────────────────────────────────────────

export interface CreatePlayerInput {
  playerName: string;
  dob: string;
  age: number;
  mobile: string;
  village: string;
  playingRole: string;
  paymentApp: string;
  transactionId: string;
  photoFile: File;
  identityProofFile?: File | null;
  paymentScreenshotFile: File;
}

export interface CreatePlayerResult {
  registrationId: string;
}

/**
 * Creates a new player registration:
 * 1. Validates no duplicate mobile or transaction ID
 * 2. Generates unique registration ID
 * 3. Uploads all files to Cloudinary, receives secure_url
 * 4. Saves secure_urls into Firestore document atomically with unique locks
 */
export async function createPlayer(
  input: CreatePlayerInput,
  onProgress?: (stage: string, pct: number) => void
): Promise<CreatePlayerResult> {
  // Duplicate checks
  const [dupMobile, dupTxn] = await Promise.all([
    checkDuplicateMobile(input.mobile),
    checkDuplicateTransactionId(input.transactionId),
  ]);

  if (dupMobile) throw new Error('This mobile number is already registered. Please contact admin if this is an error.');
  if (dupTxn) throw new Error('This Transaction ID is already used. Each registration requires a unique payment.');

  // Generate ID first
  const registrationId = await generateRegistrationId();

  // Upload files (Cloudinary uploads happen before Firestore write to ensure valid URLs)
  onProgress?.('Uploading player photo...', 10);
  const photoURL = await uploadFile(
    input.photoFile,
    'player-photos',
    registrationId,
    (pct) => onProgress?.('Uploading player photo...', 10 + pct * 0.3)
  );

  let identityProofURL = '';
  if (input.identityProofFile) {
    onProgress?.('Uploading identity proof...', 40);
    identityProofURL = await uploadFile(
      input.identityProofFile,
      'identity-proofs',
      registrationId,
      (pct) => onProgress?.('Uploading identity proof...', 40 + pct * 0.3)
    );
  }

  onProgress?.('Uploading payment screenshot...', 70);
  const paymentScreenshotURL = await uploadFile(
    input.paymentScreenshotFile,
    'payment-screenshots',
    registrationId,
    (pct) => onProgress?.('Uploading payment screenshot...', 70 + pct * 0.25)
  );

  // Write Firestore documents atomically
  onProgress?.('Saving registration...', 96);
  const playerData = {
    registrationId,
    playerName: input.playerName,
    dob: input.dob,
    age: input.age,
    mobile: input.mobile,
    village: input.village,
    playingRole: input.playingRole,
    photoURL,
    identityProofURL,
    paymentScreenshotURL,
    paymentApp: input.paymentApp,
    transactionId: input.transactionId,
    registrationStatus: 'Pending',
    paymentStatus: 'Pending',
    createdAt: serverTimestamp(),
  };

  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    const mockPlayer = {
      ...playerData,
      id: registrationId,
      role: input.playingRole,
      photoUrl: photoURL,
      aadhaarUrl: identityProofURL,
      screenshotUrl: paymentScreenshotURL,
      utrNumber: input.transactionId,
      status: 'Pending',
      timestamp: new Date().toISOString(),
      createdAt: { toDate: () => new Date() }, // Mock timestamp
    };
    mockPlayers.push(mockPlayer);
    localStorage.setItem('bcl_mock_players', JSON.stringify(mockPlayers));
    window.dispatchEvent(new Event('storage'));
    
    onProgress?.('Done!', 100);
    return { registrationId };
  }

  try {
    const batch = writeBatch(db);

    // 1. Create player document
    const playerRef = doc(db, PLAYERS_COLLECTION, registrationId);
    batch.set(playerRef, playerData);

    // 2. Create mobile uniqueness lock document
    const mobileRef = doc(db, 'mobiles', input.mobile);
    batch.set(mobileRef, { registrationId, createdAt: serverTimestamp() });

    // 3. Create transaction uniqueness lock document
    const transactionRef = doc(db, 'transactions', input.transactionId);
    batch.set(transactionRef, { registrationId, createdAt: serverTimestamp() });

    await batch.commit();
  } catch (err: any) {
    console.error('[Firestore Error] createPlayer (atomic write batch) failed:', err);
    throw new Error(`Permission denied or database error during registration save: ${err.message || err}`);
  }

  onProgress?.('Done!', 100);
  return { registrationId };
}

// ────────────────────────────────────────────────────────────────────────────────
// Real-time Listener
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Subscribe to all players ordered by creation time (newest first).
 * Requires admin authentication (per Firestore rules).
 * Returns an unsubscribe function.
 */
export function subscribeToPlayers(
  callback: (players: PlayerRegistration[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const handleStorageChange = () => {
      const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
      const mockPlayers = JSON.parse(mockPlayersStr);
      mockPlayers.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(mockPlayers);
    };

    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }

  const q = query(
    collection(db, PLAYERS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const players = snapshot.docs.map(docSnap => firestoreDocToPlayer(docSnap.id, docSnap.data()));
      callback(players);
    },
    (err) => {
      console.error('[Firestore Error] subscribeToPlayers listener failed:', err);
      onError?.(err);
    }
  );
}

/**
 * Subscribe to only Approved/Verified players (for public roster — no auth required if rules allow it).
 */
export function subscribeToApprovedPlayers(
  callback: (players: PlayerRegistration[]) => void
): () => void {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const handleStorageChange = () => {
      const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
      const mockPlayers = JSON.parse(mockPlayersStr);
      const approved = mockPlayers.filter((p: any) => p.status === 'Verified' || p.registrationStatus === 'Approved');
      approved.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(approved);
    };

    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }

  const q = query(
    collection(db, PLAYERS_COLLECTION),
    where('registrationStatus', '==', 'Approved'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const players = snapshot.docs.map(docSnap => firestoreDocToPlayer(docSnap.id, docSnap.data()));
    callback(players);
  });
}

// ────────────────────────────────────────────────────────────────────────────────
// Update Status
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Approve a player — sets registrationStatus = Approved, paymentStatus = Verified
 */
export async function approvePlayer(registrationId: string): Promise<void> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    const updated = mockPlayers.map((p: any) => {
      if (p.id === registrationId) {
        return {
          ...p,
          status: 'Verified',
          registrationStatus: 'Approved',
          paymentStatus: 'Verified',
        };
      }
      return p;
    });
    localStorage.setItem('bcl_mock_players', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
    return;
  }

  try {
    const playerRef = doc(db, PLAYERS_COLLECTION, registrationId);
    await updateDoc(playerRef, {
      registrationStatus: 'Approved',
      paymentStatus: 'Verified',
    });
  } catch (err: any) {
    console.error('[Firestore Error] approvePlayer failed:', err);
    throw new Error(`Failed to approve player status: ${err.message || err}`);
  }
}

/**
 * Reject a player — sets registrationStatus = Rejected, paymentStatus = Rejected
 */
export async function rejectPlayer(registrationId: string): Promise<void> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    const updated = mockPlayers.map((p: any) => {
      if (p.id === registrationId) {
        return {
          ...p,
          status: 'Rejected',
          registrationStatus: 'Rejected',
          paymentStatus: 'Rejected',
        };
      }
      return p;
    });
    localStorage.setItem('bcl_mock_players', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
    return;
  }

  try {
    const playerRef = doc(db, PLAYERS_COLLECTION, registrationId);
    await updateDoc(playerRef, {
      registrationStatus: 'Rejected',
      paymentStatus: 'Rejected',
    });
  } catch (err: any) {
    console.error('[Firestore Error] rejectPlayer failed:', err);
    throw new Error(`Failed to reject player status: ${err.message || err}`);
  }
}

// ────────────────────────────────────────────────────────────────────────────────
// Delete Player
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Permanently deletes a player's Firestore document.
 *
 * NOTE: Cloudinary assets (photos, proofs, screenshots) are NOT deleted here
 * because Cloudinary's destroy API requires a server-side signed request.
 * To clean up orphaned Cloudinary assets, use the Cloudinary Media Library
 * console and filter by tag "bcl-2026" or the specific registrationId tag.
 */
export async function deletePlayer(registrationId: string): Promise<void> {
  if (import.meta.env.VITE_BYPASS_FIRESTORE === 'true') {
    const mockPlayersStr = localStorage.getItem('bcl_mock_players') || '[]';
    const mockPlayers = JSON.parse(mockPlayersStr);
    const updated = mockPlayers.filter((p: any) => p.id !== registrationId);
    localStorage.setItem('bcl_mock_players', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
    return;
  }

  try {
    const playerRef = doc(db, PLAYERS_COLLECTION, registrationId);
    const playerSnap = await getDoc(playerRef);

    if (playerSnap.exists()) {
      const data = playerSnap.data();
      const mobile = data.mobile;
      const transactionId = data.transactionId;

      const batch = writeBatch(db);
      
      // 1. Delete player document
      batch.delete(playerRef);

      // 2. Delete unique mobile lock doc
      if (mobile) {
        batch.delete(doc(db, 'mobiles', mobile));
      }

      // 3. Delete unique transaction ID lock doc
      if (transactionId) {
        batch.delete(doc(db, 'transactions', transactionId));
      }

      await batch.commit();
    } else {
      await deleteDoc(playerRef);
    }
  } catch (err: any) {
    console.error('[Firestore Error] deletePlayer failed:', err);
    throw new Error(`Permission denied or database error during player deletion: ${err.message || err}`);
  }
}

// ────────────────────────────────────────────────────────────────────────────────
// Data Mapper
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Maps a Firestore document to our PlayerRegistration type.
 * Handles Firestore Timestamp → ISO string conversion.
 */
function firestoreDocToPlayer(id: string, data: DocumentData): PlayerRegistration {
  return {
    id: data.registrationId || id,
    playerName: data.playerName || '',
    dob: data.dob || '',
    age: data.age || 0,
    mobile: data.mobile || '',
    village: data.village || '',
    role: data.playingRole || '',
    photoUrl: data.photoURL || '',
    aadhaarUrl: data.identityProofURL || '',
    paymentApp: data.paymentApp || 'GPay',
    utrNumber: data.transactionId || '',
    screenshotUrl: data.paymentScreenshotURL || '',
    status: mapStatus(data.registrationStatus),
    timestamp: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
    // Extended fields
    registrationId: data.registrationId || id,
    playingRole: data.playingRole || '',
    photoURL: data.photoURL || '',
    identityProofURL: data.identityProofURL || '',
    paymentScreenshotURL: data.paymentScreenshotURL || '',
    transactionId: data.transactionId || '',
    registrationStatus: data.registrationStatus || 'Pending',
    paymentStatus: data.paymentStatus || 'Pending',
    createdAt: data.createdAt,
  };
}

/** Map Firestore status values to the legacy UI status type */
function mapStatus(firestoreStatus: string): 'Pending' | 'Verified' | 'Rejected' {
  if (firestoreStatus === 'Approved') return 'Verified';
  if (firestoreStatus === 'Rejected') return 'Rejected';
  return 'Pending';
}
