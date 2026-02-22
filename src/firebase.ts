import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyCDz26qxcQszW2KPWMIxroNg2f0zj-YuSE",
    authDomain: "braincode-da700.firebaseapp.com",
    projectId: "braincode-da700",
    storageBucket: "braincode-da700.firebasestorage.app",
    messagingSenderId: "955151748088",
    appId: "1:955151748088:web:57173621aa50dd028c640d",
    measurementId: "G-K7GQWRE55L"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
