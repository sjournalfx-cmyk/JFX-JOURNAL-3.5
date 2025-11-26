
import 'dotenv/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator, Functions } from 'firebase/functions';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  paypalClientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
  paypalClientSecret: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_SECRET,
};

// AI Credit Limits per plan
export const AI_CREDIT_LIMITS = {
  free: 1,
  pro: 15,
  premium: Infinity,
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;
let functions: Functions | undefined;
let emulatorsConnected = false; // Flag to prevent reconnecting

// This function initializes Firebase services and connects to emulators if in a development environment.
export function getFirebaseServices() {
  if (typeof window === 'undefined') {
    // For server-side rendering, return un-initialized services or handle as needed
    // In this app structure, client-side initialization is what matters.
    if (!app || !getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }
    if (!auth) auth = getAuth(app);
    if (!db) db = getFirestore(app);
    if (!storage) storage = getStorage(app);
    if (!functions) functions = getFunctions(app);

    return {
      app: app,
      auth: auth,
      db: db,
      storage: storage,
      functions: functions,
    };
  }

  if (!app || !getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }

  if (!auth) auth = getAuth(app);
  if (!db) db = getFirestore(app);
  if (!storage) storage = getStorage(app);
  if (!functions) functions = getFunctions(app);

  if (process.env.NEXT_PUBLIC_EMULATOR_HOST && !emulatorsConnected) {
    const host = process.env.NEXT_PUBLIC_EMULATOR_HOST;
    console.log(`Connecting to Firebase emulators at ${host}`);
    
    // It's important to only connect emulators once.
    try {
        connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
        connectFirestoreEmulator(db, host, 8080);
        connectFunctionsEmulator(functions, host, 5001);
        emulatorsConnected = true;
    } catch (e) {
        // This can happen with Next.js fast refresh.
        // If it fails, it usually means it's already connected.
        console.warn('Emulator connection error (might be due to hot-reload):', e);
    }
  }

  return { app, auth, db, storage, functions };
}

// Initial call to get services, primarily for server-side if needed, but getFirebaseServices is the main function.
const services = getFirebaseServices();
app = services.app;
auth = services.auth;
db = services.db;
storage = services.storage;
functions = services.functions;

export { app, auth, db, storage, functions };
