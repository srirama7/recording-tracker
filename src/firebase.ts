import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBM4HGkHf8U7J0p2kd-55oQ9MGh1Wuxaz8",
  authDomain: "recording-database.firebaseapp.com",
  projectId: "recording-database",
  storageBucket: "recording-database.firebasestorage.app",
  messagingSenderId: "189078065581",
  appId: "1:189078065581:web:cf2ed03935c2877db9d124",
  measurementId: "G-K3C353VGSG"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
