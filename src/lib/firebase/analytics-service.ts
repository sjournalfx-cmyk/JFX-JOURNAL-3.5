
'use client';

import {
    collection,
    addDoc,
    serverTimestamp,
    Firestore,
} from 'firebase/firestore';

export const logFeatureUsage = async (
    firestore: Firestore,
    userId: string,
    feature: string
) => {
    try {
        await addDoc(collection(firestore, 'feature_usage'), {
            userId,
            feature,
            timestamp: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error logging feature usage:', error);
        // We can fail silently here, as this is a non-critical analytics event.
    }
};
