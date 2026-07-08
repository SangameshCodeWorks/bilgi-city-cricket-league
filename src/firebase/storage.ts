/**
 * Firebase Storage instance and re-exports.
 */

import { getStorage } from 'firebase/storage';
import app from './firebaseConfig';

const storage = getStorage(app);

export { storage };
export {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  type StorageReference,
  type UploadTaskSnapshot,
} from 'firebase/storage';
