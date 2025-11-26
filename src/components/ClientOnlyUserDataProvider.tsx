'use client';

import React from 'react';
import { UserDataProvider } from '@/store/UserDataProvider';

interface ClientUserDataProviderProps {
  children: React.ReactNode;
}

const ClientUserDataProvider: React.FC<ClientUserDataProviderProps> = ({ children }) => {
  return <UserDataProvider>{children}</UserDataProvider>;
};

export default ClientUserDataProvider;