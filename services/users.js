import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapUserDoc(snapshot) {
  const data = snapshot.data();
  return {
    userId: snapshot.id,
    ...data,
  };
}

export async function getUsers() {
  const q = query(
    collection(db, COLLECTIONS.USERS),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapUserDoc);
}

export async function getUser(userId) {
  const snapshot = await getDoc(doc(db, COLLECTIONS.USERS, userId));
  if (!snapshot.exists()) return null;
  return mapUserDoc(snapshot);
}

export async function updateUserStatus(userId, accountStatus) {
  await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
    accountStatus,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserCounts() {
  const users = await getUsers();
  return {
    total: users.length,
    active: users.filter((u) => u.accountStatus === "Active").length,
    suspended: users.filter((u) => u.accountStatus === "Suspended").length,
  };
}
