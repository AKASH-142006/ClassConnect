import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAdVcNm_QddJkXiAp32_otCxbnqEQ65B5o",
  authDomain: "classconnect-104bc.firebaseapp.com",
  projectId: "classconnect-104bc",
  storageBucket: "classconnect-104bc.firebasestorage.app",
  messagingSenderId: "104129290670",
  appId: "1:104129290670:web:8b611e2936561368cda83f",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
