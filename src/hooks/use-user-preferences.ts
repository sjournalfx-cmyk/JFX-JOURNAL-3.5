import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirebase } from '../firebase';

export function useUserPreferences() {
  const { firestore, user } = useFirebase();
  const [currency, setCurrency] = useState('USD');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && firestore) {
      const docRef = doc(firestore, `users/${user.uid}/preferences/general`);
      getDoc(docRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            setCurrency(docSnap.data().currency || 'USD');
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [user, firestore]);

  return { currency, isLoading };
}
