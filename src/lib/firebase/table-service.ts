
'use client';

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDocs,
  query,
  Firestore,
  orderBy,
} from 'firebase/firestore';
import { TableData } from '@/lib/types';
import { tableConverter } from './converters';

export const getTables = async (firestore: Firestore, userId: string): Promise<TableData[]> => {
  const tablesCollection = collection(firestore, 'users', userId, 'tables').withConverter(tableConverter);
  const q = query(tablesCollection, orderBy('updatedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data());
};

export const createTable = async (firestore: Firestore, userId: string, tableData: Omit<TableData, 'id' | 'createdAt' | 'updatedAt' | 'userId'>): Promise<string> => {
  const tablesCollection = collection(firestore, 'users', userId, 'tables');
  const docRef = await addDoc(tablesCollection, {
    ...tableData,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateTable = async (firestore: Firestore, userId: string, tableId: string, tableData: Partial<TableData>): Promise<void> => {
  const tableRef = doc(firestore, 'users', userId, 'tables', tableId);
  await updateDoc(tableRef, {
    ...tableData,
    updatedAt: serverTimestamp(),
  });
};

export const deleteTable = async (firestore: Firestore, userId: string, tableId: string): Promise<void> => {
  const tableRef = doc(firestore, 'users', userId, 'tables', tableId);
  await deleteDoc(tableRef);
};
