
'use client';
import { useState, useEffect } from 'react';
import { getFirebaseServices } from '@/lib/firebase/config';
import { FirebaseProvider } from './provider';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [services, setServices] = useState<FirebaseServices | null>(null);

  useEffect(() => {
    // This effect runs only on the client, after the initial render.
    if (typeof window !== 'undefined' && !services) {
      setServices(getFirebaseServices());
    }
  }, [services]);

  if (!services) {
    // Render a loading state or the children without the provider on the server
    // and during the initial client render. Returning children is better to avoid layout shifts.
    return <>{children}</>;
  }

  return (
    <FirebaseProvider firebaseApp={services.app} auth={services.auth} firestore={services.db}>
      {children}
    </FirebaseProvider>
  );
}
