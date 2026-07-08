/**
 * Firestore database instance and re-exports of commonly used helpers.
 */

import { getFirestore } from 'firebase/firestore';
import app from './firebaseConfig';

const db = getFirestore(app);

export { db };
export {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  writeBatch,
  serverTimestamp,
  Timestamp,
  type DocumentData,
  type QuerySnapshot,
  type DocumentReference,
} from 'firebase/firestore';
