// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCpJhK1ZTEYzZXSogHe7XiO7NFlrEoiwL8",
  authDomain: "retain-wall-app-9f18e.firebaseapp.com",
  projectId: "retain-wall-app-9f18e",
  storageBucket: "retain-wall-app-9f18e.firebasestorage.app",
  messagingSenderId: "223987612336",
  appId: "1:223987612336:web:b37178ffc2332b9020d975",
  measurementId: "G-34DMQ9WJ2H"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
