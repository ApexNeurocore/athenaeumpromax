import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfileName: (name: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<User> => {
    const cred = await signInWithPopup(auth, googleProvider);
    setCurrentUser(cred.user);
    return cred.user;
  };

  const signInWithEmail = async (email: string, password: string): Promise<User> => {
    const res = await signInWithEmailAndPassword(auth, email, password);
    setCurrentUser(res.user);
    return res.user;
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string): Promise<User> => {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const trimmed = displayName.trim();
    if (res.user && trimmed) {
      await updateProfile(res.user, { displayName: trimmed });
      // Create a shallow copy with updated displayName to force re-render
      const updatedUser = Object.assign(Object.create(Object.getPrototypeOf(res.user)), res.user, {
        displayName: trimmed,
      });
      setCurrentUser(updatedUser);
      return updatedUser;
    }
    setCurrentUser(res.user);
    return res.user;
  };

  const resetPassword = async (email: string): Promise<void> => {
    const trimmed = email.trim();
    if (!trimmed) {
      throw new Error('Please enter an email address.');
    }
    await sendPasswordResetEmail(auth, trimmed);
  };

  const updateUserProfileName = async (name: string): Promise<void> => {
    const trimmed = name.trim();
    if (!trimmed || !auth.currentUser) return;
    await updateProfile(auth.currentUser, { displayName: trimmed });
    const updatedUser = Object.assign(Object.create(Object.getPrototypeOf(auth.currentUser)), auth.currentUser, {
      displayName: trimmed,
    });
    setCurrentUser(updatedUser);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        updateUserProfileName,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
