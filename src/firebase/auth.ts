/**
 * Firebase Authentication instance and helpers.
 */

import { getAuth } from 'firebase/auth';
import app from './firebaseConfig';

const auth = getAuth(app);

export { auth };
export {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
