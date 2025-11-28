
import { create } from 'zustand';
import { UserProfile, Trade } from '@/lib/types';
import { getUserProfile } from '@/lib/firebase/firestore-service';
import { getFirestore } from 'firebase/firestore';
import { app } from '@/lib/firebase/config';

interface UserDataState {
  profile: UserProfile | null;
  trades: Trade[];
  isLoading: boolean;
  error: string | null;
  setProfile: (profile: UserProfile | null) => void;
  fetchUserProfile: (uid: string) => Promise<void>;
  updateTrade: (updatedTrade: Trade) => void;
}

export const useUserDataStore = create<UserDataState>((set) => ({
  profile: null,
  trades: [],
  isLoading: true,
  error: null,
  setProfile: (profile) => set({ profile }),
  fetchUserProfile: async (uid) => {
    set({ isLoading: true, error: null });
    try {
      const firestore = getFirestore(app);
      const userProfile = await getUserProfile(firestore, uid);
      set({ profile: userProfile, isLoading: false });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      set({ error: 'Failed to fetch user profile.', isLoading: false });
    }
  },
  updateTrade: (updatedTrade) => set((state) => ({
    trades: state.trades.map((trade) =>
      trade.id === updatedTrade.id ? updatedTrade : trade
    ),
  })),
}));