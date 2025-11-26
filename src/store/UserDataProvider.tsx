
'use client';

import { create } from 'zustand';
import React, { useEffect, useReducer } from 'react';
import { useFirebase } from '../firebase/provider';
import { UserProfile, Trade, AppNotification, Goal, Note } from '../lib/types';
import { onSnapshot, collection, query, doc, Unsubscribe, DocumentSnapshot, QuerySnapshot, QueryDocumentSnapshot, orderBy } from 'firebase/firestore';
import { tradeConverter, userProfileConverter, noteConverter, goalConverter } from '../lib/firebase/converters';
import { getUserNotificationsQuery } from '../lib/firebase/notification-service';
import { useUserDataStore } from './useUserDataStore';

const loadingReducer = (state: Record<string, boolean>, action: { type: string; payload: boolean }) => {
  return { ...state, [action.type]: action.payload };
};

export const UserDataProvider = ({ children }: { children: React.ReactNode }) => {
  const { firestore, user } = useFirebase();
  const [loadingStates, dispatchLoading] = useReducer(loadingReducer, {
      profile: true,
      trades: true,
      goals: true,
      notes: true,
      notifications: true,
  });

  useEffect(() => {
    const allLoaded = Object.values(loadingStates).every(status => status === false);
    useUserDataStore.setState({ isLoading: !allLoaded });
  }, [loadingStates]);

  useEffect(() => {
    if (!user || !firestore) {
      useUserDataStore.setState({ 
        isLoading: false, 
        profile: null, 
        trades: [], 
        goals: [], 
        notes: [], 
        notifications: [] 
      });
      Object.keys(loadingStates).forEach(key => dispatchLoading({ type: key, payload: false }));
      return;
    }

    useUserDataStore.setState({ isLoading: true, error: null });
    Object.keys(loadingStates).forEach(key => dispatchLoading({ type: key, payload: true }));

    const subscriptions: Unsubscribe[] = [];

    const setupListener = (
        name: string, 
        ref: any, 
        setData: (data: any) => void
    ) => {
        const unsubscribe = onSnapshot(ref,
            (snapshot: QuerySnapshot | DocumentSnapshot) => {
                if ('docs' in snapshot) { // Collection
                    setData(snapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data()));
                } else { // Document
                    setData(snapshot.data() || null);
                }
                dispatchLoading({ type: name, payload: false });
            },
            (error) => {
                const errorMessage = `Error fetching ${name}: ${error.message}`;
                console.error(errorMessage, error);
                useUserDataStore.setState({ error: new Error(errorMessage), isLoading: false });
                dispatchLoading({ type: name, payload: false });
            }
        );
        subscriptions.push(unsubscribe);
    };

    // Profile
    setupListener(
        'profile',
        doc(firestore, 'users', user.uid).withConverter(userProfileConverter),
        (data) => useUserDataStore.setState({ profile: data })
    );
    
    // Trades
    setupListener(
        'trades',
        query(collection(firestore, 'users', user.uid, 'trades'), orderBy('dateTime', 'desc')).withConverter(tradeConverter),
        (data) => useUserDataStore.setState({ trades: data })
    );

    // Goals
    setupListener(
        'goals',
        query(collection(firestore, 'users', user.uid, 'goals')).withConverter(goalConverter),
        (data) => useUserDataStore.setState({ goals: data })
    );

    // Notes
    setupListener(
        'notes',
        query(collection(firestore, 'users', user.uid, 'notes'), orderBy('updatedAt', 'desc')).withConverter(noteConverter),
        (data) => useUserDataStore.setState({ notes: data })
    );
    
    // Notifications
    const notificationsQuery = getUserNotificationsQuery(firestore, user.uid);
    if (notificationsQuery) {
        setupListener(
            'notifications',
            notificationsQuery,
            (data) => useUserDataStore.setState({ notifications: data as AppNotification[] })
        );
    } else {
        dispatchLoading({ type: 'notifications', payload: false });
    }

    return () => {
      subscriptions.forEach((unsubscribe) => unsubscribe());
    };
  }, [user, firestore]);

  return <>{children}</>;
};

export { useUserDataStore };
