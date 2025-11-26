import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import Joyride, { Step, CallBackProps } from 'react-joyride-next';
import { useUserDataStore } from '@/store/useUserDataStore';
import { updateUserProfile } from '@/lib/firebase/firestore-service';
import { getFirestore, Firestore } from 'firebase/firestore';
import { app } from '@/lib/firebase/config';

export interface TourHandle {
  start: () => void;
}

interface TourProps {
  steps: Step[];
  tourFlag: string;
}

const Tour = forwardRef<TourHandle, TourProps>(({ steps, tourFlag }, ref) => {
  const { profile, setProfile } = useUserDataStore();
  const [run, setRun] = useState(false);
  const [firestore, setFirestore] = useState<Firestore | null>(null);

  useEffect(() => {
    if (app) {
      setFirestore(getFirestore(app));
    } else {
      console.error("Firebase app is not initialized.");
      // Optionally, handle this error more gracefully, e.g., show a message or prevent tour from running
    }
  }, []);

  useEffect(() => {
    if (profile && !profile[tourFlag] && firestore) { // Ensure firestore is available before running the tour
      setRun(true);
    }
  }, [profile, tourFlag, firestore]); // Add firestore to dependency array

  useImperativeHandle(ref, () => ({
    start: () => setRun(true),
  }));

  const handleJoyrideCallback = async (data: CallBackProps) => {
    const { status } = data;
    if (['finished', 'skipped'].includes(status)) {
      setRun(false);
      if (profile && !profile[tourFlag] && firestore) { // Ensure firestore is available
        try {
          await updateUserProfile(firestore, profile.uid, { [tourFlag]: true });
          setProfile({ ...profile, [tourFlag]: true });
        } catch (error) {
          console.error("Failed to update user profile", error);
        }
      }
    }
  };

  if (!firestore) {
    // Render nothing or a loading indicator if firestore is not yet initialized
    return null; 
  }

  return (
    <Joyride
      steps={steps}
      run={run}
      callback={handleJoyrideCallback}
      continuous={true}
      showProgress={true}
      showSkipButton={true}
      scrollOffset={100}
      disableScrollParentFix={true}
      styles={{
        options: {
          zIndex: 10000,
        },
      }}
    />
  );
});

Tour.displayName = 'Tour';

export default Tour;