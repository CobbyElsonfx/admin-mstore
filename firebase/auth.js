import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

export async function loginAdmin(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const isAdmin = await checkIsAdmin(credential.user.uid);

  if (!isAdmin) {
    await signOut(auth);
    throw new Error("Access denied. This account is not authorized as admin.");
  }

  return credential.user;
}

export async function logoutAdmin() {
  await signOut(auth);
}

export async function checkIsAdmin(uid) {
  if (!uid) return false;
  const adminDoc = await getDoc(doc(db, COLLECTIONS.ADMINS, uid));
  return adminDoc.exists();
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
