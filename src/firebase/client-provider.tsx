'use client';

import React from 'react';
import {FirebaseProvider} from './provider';
import {initializeFirebase} from './index';

export function FirebaseClientProvider({children}: {children: React.ReactNode}) {
  const firebase = initializeFirebase();
  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
