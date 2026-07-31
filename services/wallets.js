import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapWalletDoc(snapshot) {
  const data = snapshot.data();
  return {
    userId: snapshot.id,
    ...data,
  };
}

function mapWalletTransactionDoc(snapshot) {
  const data = snapshot.data();
  return {
    transactionId: snapshot.id,
    ...data,
  };
}

export async function getWallets() {
  const q = query(
    collection(db, COLLECTIONS.WALLETS),
    orderBy("updatedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapWalletDoc);
}

export async function getWallet(userId) {
  const snapshot = await getDoc(doc(db, COLLECTIONS.WALLETS, userId));
  if (!snapshot.exists()) return null;
  return mapWalletDoc(snapshot);
}

export async function getWalletTransactions(userId, limit = 50) {
  const q = query(
    collection(db, COLLECTIONS.WALLET_TRANSACTIONS),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.slice(0, limit).map(mapWalletTransactionDoc);
}
