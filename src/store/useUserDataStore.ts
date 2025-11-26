
'use client';

import { create } from 'zustand';
import { UserProfile, Trade, AppNotification, Goal, Note } from '@/lib/types';

interface UserDataState {
  profile: UserProfile | null;
  trades: Trade[];
  goals: Goal[];
  notes: Note[];
  notifications: AppNotification[];
  isLoading: boolean;
  error: Error | null;
  setProfile: (profile: UserProfile | null) => void;
}

export const useUserDataStore = create<UserDataState>((set) => ({
  profile: null,
  trades: [],
  goals: [],
  notes: [],
  notifications: [],
  isLoading: true,
  error: null,
  setProfile: (profile) => set({ profile }),
}));

