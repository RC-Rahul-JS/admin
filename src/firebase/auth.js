// admin/src/firebase/auth.js
import {
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, secondaryAuth } from './config';
import { setDocument, getDocumentByField } from './firestore';

// ─── Login admin ──────────────────────────────────────────────────────────────
export const loginAdmin = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

// ─── Logout admin ─────────────────────────────────────────────────────────────
export const logoutAdmin = async () => {
  await signOut(auth);
};

// ─── Change own password (requires recent login) ──────────────────────────────
export const changeOwnPassword = async (currentPassword, newPassword) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  // Re-authenticate first
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
};

// ─── Create new admin user (without losing current session) ───────────────────
export const createAdminUser = async ({ email, password, name, role = 'admin' }) => {
  // Use secondary app to avoid signing out current user
  const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
  const uid = userCredential.user.uid;

  // Sign out from secondary app immediately
  await signOut(secondaryAuth);

  // Save user role to Firestore
  await setDocument('admins', uid, {
    email,
    name,
    role,
    active: true,
    createdAt: new Date().toISOString(),
  });

  return uid;
};

// ─── Send password reset email ────────────────────────────────────────────────
export const sendAdminPasswordReset = async (email) => {
  await sendPasswordResetEmail(auth, email);
};
