
import * as admin from 'firebase-admin';
import { NextRequest } from 'next/server';

// Initialize Firebase Admin SDK only once
if (!admin.apps.length) {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    // Use service account key from environment variable (JSON string)
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  } else if (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    // Fallback for deployments that automatically use GOOGLE_APPLICATION_CREDENTIALS
    // or rely on default project ID for Google Cloud environments.
    admin.initializeApp({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  } else {
    console.error("Firebase Admin SDK not initialized: Missing FIREBASE_SERVICE_ACCOUNT_KEY or NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variables.");
  }
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();

export async function getAuthenticatedUser(request: NextRequest): Promise<string | null> {
  const authorizationHeader = request.headers.get('Authorization');

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }

  const idToken = authorizationHeader.split('Bearer ')[1];

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    return decodedToken.uid;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return null;
  }
}
