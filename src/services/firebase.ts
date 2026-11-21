import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: "AIzaSyBveLQ8n0-lAgVZW8atEC9KYwdCMSjshP8",
  authDomain: "athenaeum-sanctuary.firebaseapp.com",
  projectId: "athenaeum-sanctuary",
  storageBucket: "athenaeum-sanctuary.firebasestorage.app",
  messagingSenderId: "784416876000",
  appId: "1:784416876000:web:4871a39d23292e2cdaf785",
  measurementId: "G-8BP6Y8QH35"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });
