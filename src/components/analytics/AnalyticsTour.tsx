
import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import Joyride, { Step, CallBackProps } from 'react-joyride-next';
import { useUserDataStore } from '@/store/useUserDataStore';
import { updateUserProfile } from '@/lib/firebase/firestore-service';
import { getFirestore } from 'firebase/firestore';
import { app } from '@/lib/firebase/config';

export interface AnalyticsTourHandle {
  start: () => void;
}

const AnalyticsTour = forwardRef<AnalyticsTourHandle>((props, ref) => {
  const { profile, setProfile } = useUserDataStore();
  const [run, setRun] = useState(false);
  const firestore = app ? getFirestore(app) : undefined;

  useEffect(() => {
    if (profile && !profile.hasCompletedAnalyticsTour && profile.analyticsLayout !== undefined) {
      setRun(true);
    }
  }, [profile]);

  useImperativeHandle(ref, () => ({
    start: () => setRun(true),
  }));

  const steps: Step[] = [
    {
        target: '.add-widget-button', 
        content: "Welcome to your new customizable dashboard! Click here to add your first widget and start building your layout.",
        disableBeacon: true,
    },
    {
      target: '.edit-layout-button',
      content: 'You can always customize your dashboard layout by clicking here.',
      disableBeacon: true,
    },
    {
      target: '.reset-layout-button',
      content: 'This button will reset your layout to the default configuration.',
    },
    {
      target: '.save-layout-button',
      content: 'Once you are happy with your layout, save it here.',
    },
    {
      target: '.drag-handle',
      content: 'You can move widgets around by dragging them from the header.',
    },
    {
      target: '.react-resizable-handle',
      content: 'You can resize widgets by dragging this handle.',
    },
  ];

  const handleJoyrideCallback = async (data: CallBackProps) => {
    const { status } = data;
    if (['finished', 'skipped'].includes(status)) {
      setRun(false);
      if (profile && !profile.hasCompletedAnalyticsTour && firestore) {
        try {
          await updateUserProfile(firestore, profile.uid, { hasCompletedAnalyticsTour: true });
          setProfile({ ...profile, hasCompletedAnalyticsTour: true });
        } catch (error) {
          console.error("Failed to update user profile", error);
        }
      }
    }
  };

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

AnalyticsTour.displayName = 'AnalyticsTour';

export default AnalyticsTour;
