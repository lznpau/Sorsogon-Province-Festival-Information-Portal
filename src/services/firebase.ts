import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBLa_OPG9-yZ3VlSIFb_gF3q4ZC7ETqRSM",
  authDomain: "sorsogon-festival-portal.firebaseapp.com",
  databaseURL: "https://sorsogon-festival-portal-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sorsogon-festival-portal",
  storageBucket: "sorsogon-festival-portal.firebasestorage.app",
  messagingSenderId: "601293346744",
  appId: "1:601293346744:web:ff4b1f33a4058cc425a14d",
  measurementId: "G-JYVS6Y0D65"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();