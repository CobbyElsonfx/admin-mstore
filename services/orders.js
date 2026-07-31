import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";
import { processOrderCommission } from "@/services/commissionEngine";

function mapOrderDoc(snapshot) {
  const data = snapshot.data();
  return {
    orderId: snapshot.id,
    ...data,
  };
}

export async function getOrders() {
  const q = query(
    collection(db, COLLECTIONS.STORE_ORDERS),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapOrderDoc);
}

export async function getOrder(orderId) {
  const snapshot = await getDoc(doc(db, COLLECTIONS.STORE_ORDERS, orderId));
  if (!snapshot.exists()) return null;
  return mapOrderDoc(snapshot);
}

export async function getOrdersByUser(userId) {
  const q = query(
    collection(db, COLLECTIONS.STORE_ORDERS),
    where("userId", "==", userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(mapOrderDoc)
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? a.createdAt ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? b.createdAt ?? 0;
      return bTime - aTime;
    });
}

export async function updateOrderStatus(orderId, status) {
  const order = await getOrder(orderId);
  const previousStatus = order?.status;

  await updateDoc(doc(db, COLLECTIONS.STORE_ORDERS, orderId), {
    status,
    updatedAt: serverTimestamp(),
  });

  if (status === "Delivered" && previousStatus !== "Delivered") {
    await processOrderCommission(orderId);
  }
}

export async function getRecentOrders(limit = 5) {
  const orders = await getOrders();
  return orders.slice(0, limit);
}

export async function getDeliveredOrdersTotal() {
  const orders = await getOrders();
  return orders
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
}
