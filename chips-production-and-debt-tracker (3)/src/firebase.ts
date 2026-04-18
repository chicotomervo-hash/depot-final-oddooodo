import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCRvt8yyNHezGtaWwkxs_ojaqu-t5-HWYo",
  authDomain: "chips-gestion.firebaseapp.com",
  projectId: "chips-gestion",
  storageBucket: "chips-gestion.firebasestorage.app",
  messagingSenderId: "492893867744",
  appId: "1:492893867744:web:da82bdb07f424b62778a85",
  measurementId: "G-XK0B59EVJ8"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
