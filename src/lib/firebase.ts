import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "quizwiz-ljvh5",
  "appId": "1:415561013973:web:153ab8dd5631b386d6605c",
  "storageBucket": "quizwiz-ljvh5.firebasestorage.app",
  "apiKey": "AIzaSyCRDAWJz52oUBJVV7HWVNUO0eew4-xLDkA",
  "authDomain": "quizwiz-ljvh5.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "415561013973"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
