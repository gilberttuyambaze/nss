import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

import fs from 'fs';

// Parse .env if not loaded
if (!process.env.VITE_FIREBASE_API_KEY && fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  envContent.split('\n').forEach((line) => {
    const [k, ...v] = line.split('=');
    if (k && v.length) process.env[k.trim()] = v.join('=').trim();
  });
}

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function testAuth() {
  try {
    const cred = await signInAnonymously(auth);
    console.log("Anonymous Auth Succeeded! User UID:", cred.user.uid);
    await setDoc(doc(db, 'reb_books', 'test_probe'), { test: true });
    console.log("Write with Anonymous Auth Succeeded!");
  } catch (e) {
    console.log("Anonymous Auth failed:", e.message);
  }
}

testAuth().then(() => process.exit(0)).catch(() => process.exit(1));

