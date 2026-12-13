
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
  getStorage
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDq0puWl2VBWe3JsfruT4WB4vhSs7xPmEA",
  authDomain: "avenzo-daf59.firebaseapp.com",
  projectId: "avenzo-daf59",
  storageBucket: "avenzo-daf59.firebasestorage.app",
  messagingSenderId: "181832116983",
  appId: "1:181832116983:web:e66851f5ebd7fb95ba41f2",
  measurementId: "G-06R0Z63N5X"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
