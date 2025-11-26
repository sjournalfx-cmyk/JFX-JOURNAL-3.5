

'use client';

import {
  collection,
  query,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
  Firestore,
  orderBy,
  getDocs,
  deleteDoc,
  collectionGroup,
  FirestoreDataConverter,
  DocumentData,
  QueryDocumentSnapshot,
  writeBatch,
  where,
  Timestamp,
} from 'firebase/firestore';
import { Announcement, Feedback, announcementSchema, feedbackSchema, UserProfile, Trade, FeatureUsage } from '@/lib/types';
import { createNotification } from './notification-service';
import { getAllUsersQuery, updateUserPlan } from './trading-service';
import { tradeConverter } from './converters';

const announcementConverter: FirestoreDataConverter<Announcement> = {
  toFirestore: (announcement: Announcement): DocumentData => {
    const { id, ...data } = announcement;
    return data;
  },
  fromFirestore: (snapshot: QueryDocumentSnapshot, options): Announcement => {
    const data = snapshot.data(options);
    return { ...data, id: snapshot.id } as Announcement;
  },
};

const feedbackConverter: FirestoreDataConverter<Feedback> = {
  toFirestore: (feedback: Feedback): DocumentData => {
    const { id, ...data } = feedback;
    return data;
  },
  fromFirestore: (snapshot: QueryDocumentSnapshot, options): Feedback => {
    const data = snapshot.data(options);
    return { ...data, id: snapshot.id } as Feedback;
  },
};

const featureUsageConverter: FirestoreDataConverter<FeatureUsage> = {
    toFirestore: (usage: FeatureUsage): DocumentData => {
        const { id, ...data } = usage as any;
        return data;
    },
    fromFirestore: (snapshot: QueryDocumentSnapshot): FeatureUsage => {
        const data = snapshot.data();
        return { ...data, id: snapshot.id } as FeatureUsage;
    },
};

export const getAnnouncementsQuery = (firestore: Firestore) => {
  return query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')).withConverter(announcementConverter);
};

export const createAnnouncementAndNotifyUsers = async (firestore: Firestore, data: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>) => {
  const validatedData = announcementSchema.parse(data);
  const announcementsCollection = collection(firestore, 'announcements');
  const announcementRef = await addDoc(announcementsCollection, {
    ...validatedData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (validatedData.status === 'published') {
    const usersQuery = getAllUsersQuery(firestore);
    if (!usersQuery) return;
    const usersSnapshot = await getDocs(usersQuery);

    if (usersSnapshot.empty) {
        console.log("No users to notify.");
        return announcementRef;
    }
    
    const notificationPromises = usersSnapshot.docs.map(userDoc => {
        const user = userDoc.data() as UserProfile;
        return createNotification(firestore, user.uid, {
            title: validatedData.title,
            message: validatedData.content,
            type: 'info',
            category: 'system',
            icon: 'Megaphone',
        });
    });

    await Promise.all(notificationPromises);
  }

  return announcementRef;
};


export const updateAnnouncement = async (firestore: Firestore, id: string, data: Partial<Announcement>) => {
  const announcementRef = doc(firestore, 'announcements', id);
  return await updateDoc(announcementRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const getFeedbackQuery = (firestore: Firestore) => {
  return query(collection(firestore, 'feedback'), orderBy('createdAt', 'desc')).withConverter(feedbackConverter);
};

export const updateFeedback = async (firestore: Firestore, id: string, data: Partial<Feedback>) => {
  const feedbackRef = doc(firestore, 'feedback', id);
  return await updateDoc(feedbackRef, data);
};

export const deleteFeedback = async (firestore: Firestore, id: string) => {
    const feedbackRef = doc(firestore, 'feedback', id);
    return await deleteDoc(feedbackRef);
};

export const getAllTrades = async (firestore: Firestore): Promise<Trade[]> => {
    const tradesQuery = query(collectionGroup(firestore, 'trades')).withConverter(tradeConverter);
    const snapshot = await getDocs(tradesQuery);
    return snapshot.docs.map(doc => doc.data());
}

export const getFeatureUsageQuery = (firestore: Firestore) => {
    return query(collection(firestore, 'feature_usage')).withConverter(featureUsageConverter);
};

export const deleteAllFeatureUsage = async (firestore: Firestore): Promise<void> => {
    const usageCollectionRef = collection(firestore, 'feature_usage');
    const snapshot = await getDocs(usageCollectionRef);
    if (snapshot.empty) {
      return;
    }
  
    const batch = writeBatch(firestore);
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
  
    await batch.commit();
};


async function deleteSubcollection(firestore: Firestore, userDocRef: DocumentData, subcollectionName: string) {
    const subcollectionRef = collection(userDocRef as any, subcollectionName);
    const snapshot = await getDocs(subcollectionRef);
    if (snapshot.empty) {
      return;
    }
  
    const batch = writeBatch(firestore);
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
  
    await batch.commit();
}

export const deleteUserAndSubcollections = async (firestore: Firestore, userId: string): Promise<void> => {
    const userDocRef = doc(firestore, 'users', userId);
    if (!userId) {
        throw new Error("User ID is required to delete a user.");
    }

    const subcollections = ['trades', 'goals', 'notes', 'notifications', 'accountEvents', 'annotations'];

    await Promise.all(subcollections.map(sub => deleteSubcollection(firestore, userDocRef, sub)));

    await deleteDoc(userDocRef);
};

export const getUsersRegisteredOverTime = (firestore: Firestore, startDate: Date) => {
    return query(
        collection(firestore, 'users'),
        where('createdAt', '>=', startDate)
    ).withConverter(feedbackConverter);
};
