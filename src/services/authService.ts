import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  User
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/client';

export interface AdminAuthUser {
  uid: string;
  email: string;
  isAdmin: boolean;
  isDemoMode: boolean;
}

const DEMO_SESSION_KEY = 'ab_demo_preview_session';

export async function loginAdmin(email: string, password: string): Promise<AdminAuthUser> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Use Demo Preview Mode or add Firebase keys in .env.');
  }

  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const tokenResult = await cred.user.getIdTokenResult(true);
  const isAdmin = tokenResult.claims.admin === true;

  if (!isAdmin) {
    await signOut(auth);
    throw new Error('Access denied: this account does not have administrator custom claims.');
  }

  return {
    uid: cred.user.uid,
    email: cred.user.email || email,
    isAdmin: true,
    isDemoMode: false
  };
}

export function enterDemoPreviewSession(): AdminAuthUser {
  if (isFirebaseConfigured) {
    throw new Error('Demo preview is disabled when live Firebase credentials are configured.');
  }
  sessionStorage.setItem(DEMO_SESSION_KEY, 'active');
  return {
    uid: 'demo-admin',
    email: 'demo-preview@local',
    isAdmin: true,
    isDemoMode: true
  };
}

export async function logoutAdmin(): Promise<void> {
  sessionStorage.removeItem(DEMO_SESSION_KEY);
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

export async function changeAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
  if (!isFirebaseConfigured || !auth || !auth.currentUser || !auth.currentUser.email) {
    throw new Error('Password changes require live Firebase Authentication.');
  }
  const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
  await reauthenticateWithCredential(auth.currentUser, cred);
  await updatePassword(auth.currentUser, newPassword);
}

export function subscribeAuthState(callback: (user: AdminAuthUser | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    const active = sessionStorage.getItem(DEMO_SESSION_KEY) === 'active';
    callback(
      active
        ? { uid: 'demo-admin', email: 'demo-preview@local', isAdmin: true, isDemoMode: true }
        : null
    );
    return () => {};
  }

  return onAuthStateChanged(auth, async (fbUser: User | null) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    try {
      const token = await fbUser.getIdTokenResult();
      const isAdmin = token.claims.admin === true;
      callback({
        uid: fbUser.uid,
        email: fbUser.email || '',
        isAdmin,
        isDemoMode: false
      });
    } catch {
      callback(null);
    }
  });
}
