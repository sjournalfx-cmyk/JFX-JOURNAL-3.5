

'use client';

import {
  auth,
  db,
} from './config';
import {
  onAuthStateChanged as onFirebaseAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  DocumentReference,
  Query,
  onSnapshot,
  runTransaction,
  orderBy,
} from 'firebase/firestore';
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Trade,
  UserProfile,
  Goal,
  Note,
  tradeSchema,
  goalSchema,
  noteSchema,
  feedbackSchema,
  Feedback,
} from '@/lib/types';
import { useSyncExternalStore } from 'react';
import { userProfileConverter, tradeConverter, goalConverter, noteConverter } from './converters';


// Functions to get specific queries or references
export const getUserTradesQuery = (
  firestore: any,
  userId: string
): Query<Trade> | null => {
  if (!firestore) return null;
  return query(collection(firestore, 'users', userId, 'trades'), orderBy('dateTime', 'desc')).withConverter(tradeConverter);
};

export const getUserTradeDocRef = (
  firestore: any,
  userId: string,
  tradeId: string
): DocumentReference<Trade> | null => {
  if (!firestore) return null;
  return doc(firestore, 'users', userId, 'trades', tradeId).withConverter(tradeConverter);
};

export const getUserProfileDocRef = (
  firestore: any,
  userId: string
): DocumentReference<UserProfile> | null => {
  if (!firestore) return null;
  return doc(firestore, 'users', userId).withConverter(userProfileConverter);
};

export const getAllUsersQuery = (firestore: any): Query<UserProfile> | null => {
    if (!firestore) return null;
    return query(collection(firestore, 'users')).withConverter(userProfileConverter);
};

export const getUserGoalsQuery = (
  firestore: any,
  userId: string
): Query<Goal> | null => {
  if (!firestore) return null;
  return query(collection(firestore, 'users', userId, 'goals')).withConverter(goalConverter);
};

export const getUserNotesQuery = (
  firestore: any,
  userId: string
): Query<Note> | null => {
  if (!firestore) return null;
  return query(collection(firestore, 'users', userId, 'notes')).withConverter(noteConverter);
};

// CRUD operations
export const createTrade = async (
  firestore: any,
  userId: string,
  tradeData: Omit<Trade, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const validatedTrade = tradeSchema.omit({userId: true, createdAt: true, updatedAt: true} as any).parse(tradeData);
  
  const tradesCollection = collection(firestore, 'users', userId, 'trades');
  const docRef = await addDoc(tradesCollection, {
      ...validatedTrade,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateTrade = async (
  firestore: any,
  userId: string,
  tradeId: string,
  tradeData: Partial<Trade>
): Promise<void> => {
  const tradeRef = doc(firestore, 'users', userId, 'trades', tradeId);
  await updateDoc(tradeRef, { ...tradeData, updatedAt: serverTimestamp() });
};

export const deleteTrade = async (
  firestore: any,
  userId: string,
  tradeId: string
): Promise<void> => {
  const tradeRef = doc(firestore, 'users', userId, 'trades', tradeId);
  await deleteDoc(tradeRef);
};

export const createGoal = async (
  firestore: any,
  userId: string,
  goalData: Omit<Goal, 'id'>
): Promise<string> => {
  const validatedGoal = goalSchema.parse(goalData as any);
  const goalsCollection = collection(firestore, 'users', userId, 'goals');
  const docRef = await addDoc(goalsCollection, {
      ...validatedGoal,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateGoal = async (
  firestore: any,
  userId: string,
  goalId: string,
  goalData: Partial<Goal>
): Promise<void> => {
  const goalRef = doc(firestore, 'users', userId, 'goals', goalId);
  await updateDoc(goalRef, { ...goalData, updatedAt: serverTimestamp() });
};

export const deleteGoal = async (
  firestore: any,
  userId: string,
  goalId: string
): Promise<void> => {
  const goalRef = doc(firestore, 'users', userId, 'goals', goalId);
  await deleteDoc(goalRef);
};

export const createNote = async (
  firestore: any,
  userId: string,
  noteData: Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const validatedNote = noteSchema.omit({ userId: true, createdAt: true, updatedAt: true } as any).parse(noteData as any);
  const notesCollection = collection(firestore, 'users', userId, 'notes');
  const docRef = await addDoc(notesCollection, {
      ...validatedNote,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateNote = async (
  firestore: any,
  userId: string,
  noteId: string,
  noteData: Partial<Note>
): Promise<void> => {
  const noteRef = doc(firestore, 'users', userId, 'notes', noteId);
  await updateDoc(noteRef, { ...noteData, updatedAt: serverTimestamp() });
};

export const deleteNote = async (
  firestore: any,
  userId: string,
  noteId: string
): Promise<void> => {
  const noteRef = doc(firestore, 'users', userId, 'notes', noteId);
  await deleteDoc(noteRef);
};

export const updateUserProfile = async (
  firestore: any,
  userId: string,
  profileData: Partial<UserProfile>
): Promise<void> => {
  const profileRef = doc(firestore, 'users', userId);
  const docSnap = await getDoc(profileRef);
  if (docSnap.exists()) {
    await updateDoc(profileRef, { ...profileData, updatedAt: serverTimestamp() });
  } else {
    await setDoc(profileRef, { ...profileData, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  }
};

export const updateUserProfileAvatar = async (
  firestore: any,
  userId: string,
  photoURL: string
): Promise<void> => {
  await updateUserProfile(firestore, userId, { photoURL });
};

export const createFeedback = async (
  firestore: any,
  feedbackData: Omit<Feedback, 'id' | 'createdAt'>
): Promise<void> => {
  const validatedFeedback = feedbackSchema.parse(feedbackData);
  const feedbackCollection = collection(firestore, 'feedback');
  await addDoc(feedbackCollection, {
    ...validatedFeedback,
    createdAt: serverTimestamp(),
  });
};

export const updateUserPlan = async (firestore: any, userId: string, plan: 'free' | 'pro' | 'premium'): Promise<void> => {
  if (!firestore || !userId) {
    throw new Error('Firestore and User ID must be provided to update a plan.');
  }
  const userDocRef = doc(firestore, 'users', userId);
  await updateDoc(userDocRef, { plan: plan });
};
