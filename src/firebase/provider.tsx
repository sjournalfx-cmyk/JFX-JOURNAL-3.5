
'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { FirebaseApp } from 'firebase/app';
import { getAuth, Auth, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, Firestore, DocumentReference, Query, onSnapshot, doc, getDoc, getDocs } from 'firebase/firestore';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: User | null;
  isLoading: boolean;
}

const FirebaseContext = createContext<FirebaseContextValue>({
    firebaseApp: null,
    auth: null,
    firestore: null,
    user: null,
    isLoading: true,
});

interface FirebaseProviderProps {
    children: React.ReactNode;
    firebaseApp: FirebaseApp;
    firestore: Firestore;
    auth: Auth;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children, firebaseApp, firestore, auth }) => {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const value = useMemo(() => ({
    firebaseApp,
    auth,
    firestore,
    user,
    isLoading
  }), [firebaseApp, auth, firestore, user, isLoading]);

  return (
    <FirebaseContext.Provider value={value}>
      {!isLoading && children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};

export const useAuth = () => {
  const { auth, user, isLoading } = useFirebase();
  return { auth, user, isLoading };
};

export const useFirestore = () => {
  const { firestore } = useFirebase();
  return firestore;
};

export function useDoc<T>(ref: DocumentReference | null) {
  const [state, setState] = useState<{ data: T | null; isLoading: boolean; error: Error | null }>({
    data: null,
    isLoading: true,
    error: null,
  });

  const refetch = useCallback(async () => {
    if(!ref) return;
    setState(prev => ({...prev, isLoading: true}));
    try {
        const docSnap = await getDoc(ref);
         setState({
          data: docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null,
          isLoading: false,
          error: null,
        });
    } catch(error: any) {
        setState({data: null, isLoading: false, error});
    }
  }, [ref]);

  useEffect(() => {
    if (!ref) {
      setState({ data: null, isLoading: false, error: null });
      return;
    }
    const unsubscribe = onSnapshot(
      ref,
      (docSnap) => {
        setState({
          data: docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null,
          isLoading: false,
          error: null,
        });
      },
      (error) => {
        console.error(`Error fetching doc:`, error);
        setState({ data: null, isLoading: false, error });
      }
    );
    return () => unsubscribe();
  }, [ref]);

  return {...state, refetch};
}

export function useCollection<T>(queryRef: Query | null) {
  const [state, setState] = useState<{ data: T[] | null; isLoading: boolean; error: Error | null }>({
    data: null,
    isLoading: true,
    error: null,
  });
  
  const refetch = useCallback(async () => {
    if (!queryRef) return;
    setState(prev => ({ ...prev, isLoading: true }));
    try {
        const querySnapshot = await getDocs(queryRef);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        setState({ data, isLoading: false, error: null });
    } catch (error: any) {
        setState({ data: null, isLoading: false, error });
    }
  }, [queryRef]);

  useEffect(() => {
    if (!queryRef) {
      setState({ data: null, isLoading: false, error: null });
      return;
    }
    const unsubscribe = onSnapshot(
      queryRef,
      (querySnapshot) => {
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        setState({ data, isLoading: false, error: null });
      },
      (error) => {
        console.error(`Error fetching collection:`, error);
        setState({ data: null, isLoading: false, error });
      }
    );
    return () => unsubscribe();
  }, [queryRef]);

  return {...state, refetch};
}

export function useMemoFirebase<T>(factory: () => T, deps: any[]): T {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return useMemo(factory, deps);
}
