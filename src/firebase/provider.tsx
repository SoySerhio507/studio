'use client';

import React, {createContext, useContext} from 'react';
import type {FirebaseApp} from 'firebase/app';
import type {Auth} from 'firebase/auth';
import type {Firestore} from 'firebase/firestore';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: FirebaseContextValue;
}) {
  return (
    <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>
  );
}

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};

export const useFirebaseApp = () => {
    const context = useFirebase();
    if (!context || !context.firebaseApp) {
        throw new Error("Firebase app not initialized. Make sure you have FirebaseProvider setup.");
    }
    return context.firebaseApp;
}

export const useAuth = () => {
    const context = useFirebase();
    if (!context || !context.auth) {
        throw new Error("Firebase Auth not initialized. Make sure you have FirebaseProvider setup.");
    }
    return context.auth;
};

export const useFirestore = () => {
    const context = useFirebase();
    if (!context || !context.firestore) {
        throw new Error("Firestore not initialized. Make sure you have FirebaseProvider setup.");
    }
    return context.firestore;
};
