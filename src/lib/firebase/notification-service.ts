
'use client';

import {
  collection,
  query,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
  FirestoreDataConverter,
  DocumentData,
  Firestore,
  getDocs,
  writeBatch,
  where,
  deleteDoc,
} from 'firebase/firestore';
import { AppNotification } from '@/lib/types';

const notificationConverter: FirestoreDataConverter<AppNotification> = {
  toFirestore(notification: AppNotification): DocumentData {
    const { id, ...data } = notification;
    return data;
  },
  fromFirestore(snapshot, options): AppNotification {
    const data = snapshot.data(options);
    return { ...data, id: snapshot.id } as AppNotification;
  },
};

// Function to create a new notification
export const createNotification = async (
  firestore: Firestore,
  userId: string,
  notification: Omit<AppNotification, 'id' | 'createdAt' | 'read' | 'userId' | 'description' > & { message: string }
) => {
  if (!userId) throw new Error('User ID is required to create a notification.');

  const notificationData = {
    ...notification,
    description: notification.message.substring(0, 100) + (notification.message.length > 100 ? '...' : ''),
    userId,
    createdAt: serverTimestamp(),
    read: false,
  };

  const notificationsCollectionRef = collection(
    firestore,
    'users',
    userId,
    'notifications'
  );
  return await addDoc(notificationsCollectionRef, notificationData);
};


export const updateNotificationAsRead = async (
  firestore: Firestore,
  userId: string,
  notificationId: string,
) => {
    const notificationRef = doc(firestore, 'users', userId, 'notifications', notificationId);
    await updateDoc(notificationRef, { read: true });
}

export const markAllNotificationsAsRead = async (
  firestore: Firestore,
  userId: string,
) => {
  const notificationsCollectionRef = collection(firestore, 'users', userId, 'notifications');
  const q = query(notificationsCollectionRef, where('read', '==', false));
  const querySnapshot = await getDocs(q);

  const batch = writeBatch(firestore);
  querySnapshot.forEach((document) => {
    batch.update(document.ref, { read: true });
  });

  await batch.commit();
}


export const getUserNotificationsQuery = (firestore: Firestore, userId: string) => {
    return query(collection(firestore, 'users', userId, 'notifications')).withConverter(notificationConverter);
}

export const deleteNotification = async (
  firestore: Firestore,
  userId: string,
  notificationId: string,
) => {
    const notificationRef = doc(firestore, 'users', userId, 'notifications', notificationId);
    await deleteDoc(notificationRef);
}
