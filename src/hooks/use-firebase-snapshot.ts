
'use client';
import { useState, useEffect, useCallback } from 'react';
import { DocumentReference, Query, onSnapshot, doc, getDoc, query, collection, getDocs, Firestore } from 'firebase/firestore';

export function useDoc<T>(ref: DocumentReference<T> | null) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if(!ref) return;
    setIsLoading(true);
    try {
        const docSnap = await getDoc(ref);
         setData(docSnap.exists() ? (docSnap.data() as T) : null);
         setIsLoading(false);
         setError(null);
    } catch(error: any) {
        setData(null);
        setIsLoading(false);
        setError(error);
    }
  }, [ref]);

  useEffect(() => {
    if (!ref) {
      // Don't set loading to false immediately, wait for a valid ref
      setIsLoading(true); 
      setData(null);
      return;
    }

    setIsLoading(true);
    const unsubscribe = onSnapshot(ref, (snapshot) => {
      setData(snapshot.exists() ? (snapshot.data() as T) : null);
      setIsLoading(false);
    }, (error) => {
      console.error("useDoc Error:", error);
      setData(null);
      setIsLoading(false);
      setError(error);
    });

    return () => unsubscribe();
  }, [ref]);

  return { data, isLoading, error, refetch };
}

export function useCollection<T>(queryRef: Query<T> | null) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if (!queryRef) return;
    setIsLoading(true);
    try {
        const querySnapshot = await getDocs(queryRef);
        const result = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setData(result);
        setIsLoading(false);
        setError(null);
    } catch (error: any) {
        setData([]);
        setIsLoading(false);
        setError(error);
    }
  }, [queryRef]);

  useEffect(() => {
    if (!queryRef) {
      // Don't set loading to false immediately, wait for a valid queryRef
      setIsLoading(true);
      setData([]);
      return;
    }

    setIsLoading(true);
    const unsubscribe = onSnapshot(queryRef, (snapshot) => {
      const result = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setData(result);
      setIsLoading(false);
    }, (error) => {
      console.error("useCollection Error:", error);
      setData([]);
      setIsLoading(false);
      setError(error);
    });

    return () => unsubscribe();
  }, [queryRef]);

  return { data, isLoading, error, refetch };
}
