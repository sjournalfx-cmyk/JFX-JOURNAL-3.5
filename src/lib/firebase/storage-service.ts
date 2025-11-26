import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './config';

/**
 * Uploads an avatar for a user and returns the public URL.
 * @param userId The user's ID.
 * @param file The image file to upload.
 * @returns The public URL of the uploaded image.
 */
export const uploadAvatar = async (userId: string, file: File): Promise<string> => {
  if (!userId) {
    throw new Error('User ID is required to upload an avatar.');
  }
  if (!file) {
    throw new Error('File is required to upload an avatar.');
  }
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  const filePath = `avatars/${userId}/${file.name}`;
  const storageRef = ref(storage, filePath);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    throw new Error('Failed to upload avatar.');
  }
};

/**
 * Uploads a before screenshot for a trade and returns the public URL.
 * @param userId The user's ID.
 * @param tradeId The trade's ID.
 * @param file The image file to upload.
 * @returns The public URL of the uploaded image.
 */
export const uploadBeforeScreenshot = async (userId: string, tradeId: string, file: File): Promise<string> => {
  if (!userId) {
    throw new Error('User ID is required to upload a screenshot.');
  }
  if (!tradeId) {
    throw new Error('Trade ID is required to upload a screenshot.');
  }
  if (!file) {
    throw new Error('File is required to upload a screenshot.');
  }
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  const filePath = `trades/${userId}/${tradeId}/before/${file.name}`;
  const storageRef = ref(storage, filePath);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading before screenshot:', error);
    throw new Error('Failed to upload before screenshot.');
  }
};

/**
 * Uploads an after screenshot for a trade and returns the public URL.
 * @param userId The user's ID.
 * @param tradeId The trade's ID.
 * @param file The image file to upload.
 * @returns The public URL of the uploaded image.
 */
export const uploadAfterScreenshot = async (userId: string, tradeId: string, file: File): Promise<string> => {
  if (!userId) {
    throw new Error('User ID is required to upload a screenshot.');
  }
  if (!tradeId) {
    throw new Error('Trade ID is required to upload a screenshot.');
  }
  if (!file) {
    throw new Error('File is required to upload a screenshot.');
  }
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  const filePath = `trades/${userId}/${tradeId}/after/${file.name}`;
  const storageRef = ref(storage, filePath);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading after screenshot:', error);
    throw new Error('Failed to upload after screenshot.');
  }
};

/**
 * Uploads an image for the annotation feature and returns the public URL.
 * @param userId The user's ID.
 * @param file The image file to upload.
 * @returns The public URL of the uploaded image.
 */
export const uploadAnnotationImage = async (userId: string, file: File): Promise<string> => {
  if (!userId) {
    throw new Error('User ID is required to upload an image.');
  }
  if (!file) {
    throw new Error('File is required to upload an image.');
  }
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  const filePath = `annotations/${userId}/${file.name}`;
  const storageRef = ref(storage, filePath);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading annotation image:', error);
    throw new Error('Failed to upload annotation image.');
  }
};