import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA_29rIcBngQqEYSGthI0f0Z86D374QtBA",
  authDomain: "colaborative-16e02.firebaseapp.com",
  databaseURL: "https://colaborative-16e02-default-rtdb.firebaseio.com",
  projectId: "colaborative-16e02",
  storageBucket: "colaborative-16e02.firebasestorage.app",
  messagingSenderId: "632608121498",
  appId: "1:632608121498:web:2c59eedc27a45e8620b523",
  measurementId: "G-FKRPY0ZXL9"
};

// Initialize Firebase (solo una vez)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firestore
export const db = getFirestore(app);

export default app;
