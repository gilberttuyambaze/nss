import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDocs, writeBatch } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

// Parse .env if not loaded
if (!process.env.VITE_FIREBASE_API_KEY && fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  envContent.split('\n').forEach((line) => {
    const [k, ...v] = line.split('=');
    if (k && v.length) process.env[k.trim()] = v.join('=').trim();
  });
}

// Firebase configuration from environment / .env
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Read verified SQLite or JSON data
const resourcesPath = '/home/gilbert/.gemini/antigravity/brain/36daa784-1723-44cf-b089-6bb0974db455/scratch/data_data-resources.json';
const classesPath = '/home/gilbert/.gemini/antigravity/brain/36daa784-1723-44cf-b089-6bb0974db455/scratch/data_data-classes.json';
const categoriesPath = '/home/gilbert/.gemini/antigravity/brain/36daa784-1723-44cf-b089-6bb0974db455/scratch/data_data-categories.json';
const levelsPath = '/home/gilbert/.gemini/antigravity/brain/36daa784-1723-44cf-b089-6bb0974db455/scratch/data_data-levels.json';
const sublevelsPath = '/home/gilbert/.gemini/antigravity/brain/36daa784-1723-44cf-b089-6bb0974db455/scratch/data_data-sublevels.json';

const resources = JSON.parse(fs.readFileSync(resourcesPath, 'utf8'));
const classes = JSON.parse(fs.readFileSync(classesPath, 'utf8'));
const categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf8'));
const levels = JSON.parse(fs.readFileSync(levelsPath, 'utf8'));
const sublevels = JSON.parse(fs.readFileSync(sublevelsPath, 'utf8'));

console.log(`Loaded ${resources.length} resources, ${classes.length} classes, ${categories.length} categories.`);

const classMap = new Map(classes.map(c => [String(c.id), c]));
const categoryMap = new Map(categories.map(c => [String(c.id), c]));
const levelMap = new Map(levels.map(l => [String(l.id), l]));
const sublevelMap = new Map(sublevels.map(s => [String(s.id), s]));

// Fallback for missing category 23 (SET)
categoryMap.set("23", { id: "23", category_name: "Science and Elementary Technology (SET)", parent_category_id: null, description: "REB Curriculum" });

async function uploadToFirestore() {
  console.log("Starting Firebase Firestore upload to collection 'reb_books'...");
  const batch = writeBatch(db);

  let count = 0;
  for (const r of resources) {
    const docId = `reb-${r.id}`;
    const docRef = doc(db, 'reb_books', docId);

    // Map classes and levels
    const classIds = (r.class_ids || []).map(String);
    const categoryIds = (r.category_ids || []).map(String);

    const classObjects = classIds.map(cid => classMap.get(cid)).filter(Boolean);
    const categoryObjects = categoryIds.map(catId => categoryMap.get(catId)).filter(Boolean);

    const classNames = classObjects.map(c => c.class_name);
    const classCodes = classObjects.map(c => c.class_code);
    const levelNames = [...new Set(classObjects.map(c => c.level_name).filter(Boolean))];
    const sublevelNames = [...new Set(classObjects.map(c => c.sublevel_name).filter(Boolean))];
    const categoryNames = categoryObjects.map(c => c.category_name);

    // Main subject
    const primarySubject = categoryNames.length > 0 ? categoryNames[0] : (r.title.split(' ')[0] || 'General');

    const formattedPayload = {
      id: docId,
      reb_id: parseInt(r.id),
      title: r.title ? r.title.trim() : 'Untitled Resource',
      isbn: r.isbn || '',
      author_id: r.author_id ? parseInt(r.author_id) : 1,
      author_name: r.author_name || 'Rwanda Basic Education Board (REB)',
      description: r.description || '',
      file_url: r.file_url || '',
      cover_image_url: r.cover_image_url || '',
      class_ids: classIds.map(Number),
      class_names: classNames,
      class_codes: classCodes,
      category_ids: categoryIds.map(Number),
      category_names: categoryNames,
      levels: levelNames.length > 0 ? levelNames : ['General'],
      sublevels: sublevelNames,
      subject: primarySubject,
      resourceType: 'textbook',
      digitalAccess: 'open_access',
      source: 'Rwanda Basic Education Board (REB)',
      created_at: r.created_at ? new Date(parseInt(r.created_at) * 1000).toISOString() : new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
    };

    batch.set(docRef, formattedPayload, { merge: true });
    count++;
  }

  // Also store taxonomy document
  const taxonomyRef = doc(db, 'reb_metadata', 'taxonomy');
  batch.set(taxonomyRef, {
    levels,
    sublevels,
    classes,
    categories: Array.from(categoryMap.values()),
    total_resources: resources.length,
    last_synced_at: new Date().toISOString(),
  }, { merge: true });

  console.log(`Committing batch write of ${count} book records + taxonomy metadata...`);
  await batch.commit();
  console.log(`Successfully committed ${count} REB books to Firebase Firestore!`);
}

uploadToFirestore()
  .then(() => {
    console.log("All REB books and metadata successfully sent to Firebase!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Firestore upload failed:", err);
    process.exit(1);
  });

