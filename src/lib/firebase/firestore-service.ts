

import {
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  getDoc,
  getDocs,
  query,
  where,
  FirestoreDataConverter,
  DocumentData,
  QueryDocumentSnapshot,
  Query,
  Firestore,
  onSnapshot,
} from 'firebase/firestore';
import { accountEventSchema, userProfileSchema, UserProfile, Trade, Goal, Note, AccountEvent, AnnotationData } from '@/lib/types';
import { FirebaseError } from 'firebase/app';


export const timeframes: Record<string, number> = {
    ALL: Infinity,
    '1D': 86400000,
    '7D': 604800000,
    '1M': 2592000000,
    '3M': 7776000000,
    '1Y': 31536000000,
};

// Firestore data converter for the Note type
const noteConverter: FirestoreDataConverter<Note> = {
  toFirestore: (note: Note): DocumentData => {
    const { id, ...data } = note;
    return data;
  },
  fromFirestore: (snapshot: QueryDocumentSnapshot): Note => {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as Note;
  },
};

const annotationConverter: FirestoreDataConverter<AnnotationData> = {
  toFirestore: (annotation: AnnotationData): DocumentData => {
    const { id, ...data } = annotation;
    return data;
  },
  fromFirestore: (snapshot: QueryDocumentSnapshot): AnnotationData => {
    const data = snapshot.data();
    // Convert Firestore Timestamps to JS Date objects
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as AnnotationData;
  },
};

const tradeConverter: FirestoreDataConverter<Trade> = {
    toFirestore(trade: Trade): DocumentData {
      const { id, ...data } = trade;
      return data;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): Trade {
      const data = snapshot.data();
      return { ...data, id: snapshot.id } as Trade;
    },
  };
  
const userProfileConverter: FirestoreDataConverter<UserProfile> = {
  toFirestore(profile: UserProfile): DocumentData {
    const { uid, ...data } = profile;
    return data;
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): UserProfile {
    const data = snapshot.data();
    return { ...data, uid: snapshot.id } as UserProfile;
  },
};

export const getUserTradesQuery = (firestore: Firestore, userId: string): Query<Trade> => {
    return query(collection(firestore, 'users', userId, 'trades')).withConverter(tradeConverter);
}

export const getUserProfileDocRef = (firestore: Firestore, userId: string) => {
    return doc(firestore, 'users', userId).withConverter(userProfileConverter);
}

export const getUserNotesQuery = (firestore: Firestore, userId: string): Query<Note> => {
    return query(collection(firestore, 'users', userId, 'notes')).withConverter(noteConverter);
}


export const addInitialAccountEvent = async (
  firestore: Firestore,
  userId: string,
  balance: number,
  currency: string,
  country: string,
  fullName: string,
) => {
  try {
    const eventData = {
      type: 'DEPOSIT' as const,
      amount: balance,
      currency: currency,
      timestamp: serverTimestamp(),
      notes: 'Initial account funding.',
    };
    const validatedEvent = accountEventSchema.omit({ timestamp: true } as any).parse(eventData);
    await addDoc(
      collection(firestore, 'users', userId, 'accountEvents'),
      validatedEvent
    );

    const userProfileUpdate = {
      fullName: fullName,
      currency: currency,
      accountBalance: balance,
      country: country,
    };
    const validatedUpdate = userProfileSchema.partial().parse(userProfileUpdate);
    const userProfileRef = doc(firestore, 'users', userId);
    const docSnap = await getDoc(userProfileRef);
    if (docSnap.exists()) {
        await updateDoc(userProfileRef, validatedUpdate);
    } else {
        await setDoc(userProfileRef, validatedUpdate, { merge: true });
    }
  } catch (error) {
    console.error('Error setting up initial account balance:', error);
    throw error;
  }
};


export const getUserProfile = async (firestore: Firestore, userId: string): Promise<UserProfile | null> => {
  try {
    const userProfileRef = doc(firestore, 'users', userId);
    const docSnap = await getDoc(userProfileRef);
    if (docSnap.exists()) {
      return { uid: userId, ...docSnap.data() } as UserProfile;
    }
    return null;
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'permission-denied') {
      console.warn('Permission denied while fetching user profile. This can happen if the user is new.');
      return null;
    }
    console.error('Error getting user profile:', error);
    throw error;
  }
};

export const getUserAccountEvents = async (firestore: Firestore, userId: string): Promise<AccountEvent[]> => {
  try {
    const eventsQuery = query(collection(firestore, 'users', userId, 'accountEvents'));
    const snapshot = await getDocs(eventsQuery);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AccountEvent));
  } catch (error) {
    console.error('Error getting account events:', error);
    return [];
  }
};

export const getUserTrades = async (firestore: Firestore, userId: string): Promise<Trade[]> => {
    try {
        const tradesQuery = query(collection(firestore, 'users', userId, 'trades'));
        const snapshot = await getDocs(tradesQuery);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trade));
    } catch (error) {
        console.error('Error getting trades:', error);
        return [];
    }
}

export const getRules = async (firestore: Firestore, userId: string): Promise<Note[]> => {
    try {
        const notesQuery = query(
            collection(firestore, 'users', userId, 'notes'),
            where('type', '==', 'rule')
        ).withConverter(noteConverter);
        const snapshot = await getDocs(notesQuery);
        return snapshot.docs.map(doc => doc.data());
    } catch (error) {
        console.error('Error getting rules:', error);
        return [];
    }
}

export const getChecklists = async (firestore: Firestore, userId: string): Promise<Note[]> => {
    try {
        const notesQuery = query(
            collection(firestore, 'users', userId, 'notes'),
            where('type', '==', 'checklist')
        ).withConverter(noteConverter);
        const snapshot = await getDocs(notesQuery);
        return snapshot.docs.map(doc => doc.data());
    } catch (error) {
        console.error('Error getting checklists:', error);
        return [];
    }
}

export const getUserAnnotationsQuery = (firestore: Firestore, userId: string) => {
    return query(collection(firestore, 'users', userId, 'annotations')).withConverter(annotationConverter);
}

export const saveAnnotation = async (firestore: Firestore, userId: string, annotationData: Omit<AnnotationData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
        const data = {
            ...annotationData,
            userId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(firestore, 'users', userId, 'annotations'), data);
        return docRef.id;
    } catch (error) {
        console.error('Error saving annotation:', error);
        throw error;
    }
}

export const updateAnnotation = async (firestore: Firestore, userId: string, annotationId: string, annotationData: Partial<AnnotationData>) => {
    try {
        const data = {
            ...annotationData,
            updatedAt: serverTimestamp(),
        };
        const annotationRef = doc(firestore, 'users', userId, 'annotations', annotationId);
        await updateDoc(annotationRef, data);
    } catch (error) {
        console.error('Error updating annotation:', error);
        throw error;
    }
}

export const deleteAnnotation = async (firestore: Firestore, userId: string, annotationId: string) => {
    try {
        await deleteDoc(doc(firestore, 'users', userId, 'annotations', annotationId));
    } catch (error) {
        console.error('Error deleting annotation:', error);
        throw error;
    }
}

export const getUserAnnotations = async (firestore: Firestore, userId: string): Promise<AnnotationData[]> => {
    try {
        const annotationsQuery = query(collection(firestore, 'users', userId, 'annotations')).withConverter(annotationConverter);
        const snapshot = await getDocs(annotationsQuery);
        return snapshot.docs.map(doc => doc.data());
    } catch (error) {
        console.error('Error getting annotations:', error);
        return [];
    }
}

export const updateUserProfile = async (firestore: Firestore, userId: string, data: Partial<UserProfile>) => {
    try {
        const userProfileRef = doc(firestore, 'users', userId);
        await updateDoc(userProfileRef, data);
    } catch (error) {
        console.error('Error updating user profile:', error);
        throw error;
    }
};

// Collaboration Session Functions
export const createCollaborationSession = async (firestore: Firestore, ownerId: string, initialCanvasData: any) => {
    const sessionRef = await addDoc(collection(firestore, 'collaborationSessions'), {
        ownerId,
        participants: [ownerId],
        canvasData: initialCanvasData,
        createdAt: serverTimestamp(),
    });
    return sessionRef.id;
};

export const getCollaborationSession = async (firestore: Firestore, sessionId: string, onUpdate: (data: any) => void) => {
    const sessionRef = doc(firestore, 'collaborationSessions', sessionId);
    const unsubscribe = onSnapshot(sessionRef, (docSnap) => {
        if (docSnap.exists()) {
            onUpdate(docSnap.data());
        } else {
            console.error('Collaboration session not found.');
        }
    });
    return unsubscribe;
};

export const updateCollaborationSession = async (firestore: Firestore, sessionId: string, data: any) => {
    const sessionRef = doc(firestore, 'collaborationSessions', sessionId);
    await updateDoc(sessionRef, data);
};
