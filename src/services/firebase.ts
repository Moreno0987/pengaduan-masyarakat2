// services/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Konfigurasi Firebase
const firebaseConfig = {
  apiKey: "AIzaSyC-yvxOMGK-eVeNgT0cEI_0m8EVkSiGojo",
  authDomain: "pengaduan-masyarakat-mobile.firebaseapp.com",
  databaseURL:
    "https://pengaduan-masyarakat-mobile-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pengaduan-masyarakat-mobile",

  // 🔥 FIX PALING PENTING (WAJIB)
  storageBucket: "pengaduan-masyarakat-mobile.firebasestorage.app",
  messagingSenderId: "586616742834",
  appId: "1:586616742834:web:8e9264fd84f493831f3aab",
};

// ✅ Init sekali (AMAN untuk Expo / Fast Refresh)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// =======================
// EXPORT SERVICE
// =======================
export const auth = getAuth(app); // 🔐 Auth
export const db = getDatabase(app); // 🟢 Realtime DB
export const firestore = getFirestore(app); // 🔥 Firestore
export const storage = getStorage(app); // 🖼️ Storage
