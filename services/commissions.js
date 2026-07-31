import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapCommissionDoc(snapshot) {
  const data = snapshot.data();
  return {
    commissionId: snapshot.id,
    ...data,
  };
}

export async function getCommissionTransactions(filters = {}) {
  const constraints = [orderBy("createdAt", "desc")];

  if (filters.referrerUserId) {
    constraints.unshift(where("referrerUserId", "==", filters.referrerUserId));
  }

  if (filters.orderId) {
    constraints.unshift(where("orderId", "==", filters.orderId));
  }

  const q = query(collection(db, COLLECTIONS.COMMISSION_TRANSACTIONS), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapCommissionDoc);
}
