import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  connectFirestoreEmulator,
  doc,
  getDocFromServer
} from 'firebase/firestore';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, Functions, connectFunctionsEmulator } from 'firebase/functions';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';

function isPlaceholderValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed === '12345') return true;
  if (/^(MY_|your-|placeholder|example|test-|demo-|G-X+$)/i.test(trimmed)) return true;
  return false;
}

function isValidFirebaseConfig(cfg: {
  apiKey: string;
  projectId: string;
  appId: string;
}): boolean {
  if (isPlaceholderValue(cfg.apiKey) || isPlaceholderValue(cfg.projectId) || isPlaceholderValue(cfg.appId)) {
    return false;
  }
  const hasValidApiKey = cfg.apiKey.trim().length >= 20;
  const hasValidProjectId = /^[a-z][a-z0-9-]{3,}$/.test(cfg.projectId.trim());
  const hasValidAppId = cfg.appId.includes(':') && cfg.appId.trim().length >= 15;
  return hasValidApiKey && hasValidProjectId && hasValidAppId;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ''
};

const databaseIdRaw = import.meta.env.VITE_FIREBASE_DATABASE_ID || '';
const firestoreDatabaseId = isPlaceholderValue(databaseIdRaw) ? undefined : databaseIdRaw.trim();

export const isFirebaseConfigured = isValidFirebaseConfig(firebaseConfig);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;
let analyticsInstance: Analytics | null = null;

async function testConnection(firestoreDb: Firestore) {
  try {
    await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = firestoreDatabaseId ? getFirestore(app, firestoreDatabaseId) : getFirestore(app);
  storage = getStorage(app);
  functions = getFunctions(app);

  if (import.meta.env.VITE_USE_EMULATORS === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  } else {
    void testConnection(db);
  }

  const recaptchaKey = import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY || '';
  if (typeof window !== 'undefined' && !isPlaceholderValue(recaptchaKey) && recaptchaKey.trim().length >= 20) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaKey.trim()),
      isTokenAutoRefreshEnabled: true
    });
  }
}

export async function initFirebaseAnalyticsIfConsented(enabled: boolean): Promise<Analytics | null> {
  if (!app || !enabled || !/^G-[A-Z0-9]{6,}$/i.test(firebaseConfig.measurementId.trim())) return null;
  if (analyticsInstance) return analyticsInstance;
  if (await isAnalyticsSupported()) {
    analyticsInstance = getAnalytics(app);
    return analyticsInstance;
  }
  return null;
}

export { app, auth, db, storage, functions };
