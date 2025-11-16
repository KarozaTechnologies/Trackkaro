import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { getAnalytics, type Analytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Firebase configuration generated in the Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyA89hqm85xo1JoGj16VVwifA4JM-DkSYlM",
  authDomain: "trackdash-46765.firebaseapp.com",
  projectId: "trackdash-46765",
  storageBucket: "trackdash-46765.firebasestorage.app",
  messagingSenderId: "37687250444",
  appId: "1:37687250444:web:794f408e001b650b69e829",
  measurementId: "G-ZH0QTYTNW8",
};

// Reuse an existing app instance when the module is imported multiple times
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const firestore = getFirestore(app);
const database = getDatabase(app);

// Analytics is optional and only available in supported browser environments
let analytics: Analytics | null = null;
if (typeof window !== "undefined") {
  try {
    analytics = getAnalytics(app);
  } catch (_err) {
    analytics = null;
  }
}

export { app, auth, firestore, database, analytics };
