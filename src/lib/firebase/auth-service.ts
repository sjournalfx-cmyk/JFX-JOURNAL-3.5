
import { 
    User as FirebaseUser, 
    GoogleAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    Auth
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, Firestore, updateDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';

const googleProvider = new GoogleAuthProvider();

const isMobileDevice = () => {
    if (typeof window === 'undefined') return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};


/**
 * Creates a new user with email and password and sets up their profile.
 */
export const signUpWithEmail = async (auth: Auth, db: Firestore, email: string, password: string, displayName: string): Promise<{user: FirebaseUser, isNewUser: boolean}> => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const isMobile = isMobileDevice();

        // Create a user profile in Firestore
        const userProfileRef = doc(db, 'users', user.uid);
        const newUserProfile: Omit<UserProfile, 'uid'> = {
            email: user.email!,
            displayName: displayName,
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLogin: serverTimestamp(),
            accountBalance: 0,
            currency: 'USD',
            plan: 'free',
            preferences: {
                darkMode: false,
                tradeAlerts: true,
                weeklySummary: true,
                aiInsights: false,
                fontSize: isMobile ? 12 : 16,
            },
        };
        
        await setDoc(userProfileRef, newUserProfile);
        return { user, isNewUser: true };
    } catch (error) {
        console.error("Error signing up:", error);
        throw error;
    }
};

/**
 * Signs in a user with email and password.
 */
export const signInWithEmail = async (auth: Auth, db: Firestore, email: string, password: string): Promise<FirebaseUser> => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const userProfileRef = doc(db, 'users', user.uid);
        await updateDoc(userProfileRef, { lastLogin: serverTimestamp() });
        return userCredential.user;
    } catch (error) {
        console.error("Error signing in:", error);
        throw error;
    }
};

/**
 * Signs in or signs up a user with their Google account.
 */
export const signInWithGoogle = async (auth: Auth, db: Firestore): Promise<{ user: FirebaseUser, isNewUser: boolean }> => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        const isMobile = isMobileDevice();

        const userProfileRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userProfileRef);

        let isNewUser = false;
        if (!docSnap.exists()) {
            isNewUser = true;
            const newUserProfile: Omit<UserProfile, 'uid'> = {
                email: user.email!,
                displayName: user.displayName || 'Google User',
                photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                accountBalance: 0,
                currency: 'USD',
                plan: 'free',
                preferences: {
                    darkMode: false,
                    tradeAlerts: true,
                    weeklySummary: true,
                    aiInsights: false,
                    fontSize: isMobile ? 12 : 16,
                },
            };
            await setDoc(userProfileRef, newUserProfile);
        } else {
             await updateDoc(userProfileRef, { lastLogin: serverTimestamp() });
        }
        
        return { user, isNewUser };
    } catch (error) {
        console.error("Error with Google sign-in:", error);
        throw error;
    }
};

/**
 * Signs out the current user.
 */
export const logout = async (auth: Auth): Promise<void> => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Error signing out:", error);
        throw error;
    }
};
