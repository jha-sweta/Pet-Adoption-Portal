import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Replace with your own Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAb0zVfnN8O6Irrk9T98JAo-ZZiK7YQTVA",
  authDomain: "pet-adoption-app-620c0.firebaseapp.com",
  projectId: "pet-adoption-app-620c0",
  storageBucket: "pet-adoption-app-620c0.firebasestorage.app",
  messagingSenderId: "42182341184",
  appId: "1:42182341184:web:1d58de2f0a1bd9944825a5",
  measurementId: "G-48K9CQEFDT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);