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

function mapSubscriptionDoc(snapshot) {
  const data = snapshot.data();
  return {
    subscriptionId: snapshot.id,
    ...data,
  };
}

export async function getSubscriptions(filters = {}) {
  const constraints = [orderBy("purchaseDate", "desc")];

  if (filters.status) {
    constraints.unshift(where("status", "==", filters.status));
  }

  if (filters.userId) {
    constraints.unshift(where("userId", "==", filters.userId));
  }

  const q = query(collection(db, COLLECTIONS.SUBSCRIPTIONS), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapSubscriptionDoc);
}

export async function getSubscription(subscriptionId) {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.SUBSCRIPTIONS, subscriptionId)
  );
  if (!snapshot.exists()) return null;
  return mapSubscriptionDoc(snapshot);
}

async function syncUserSubscriptionStatus(userId, status, expiryDate = null) {
  if (!userId) return;
  const payload = {
    subscriptionStatus: status,
    updatedAt: serverTimestamp(),
  };
  if (expiryDate !== null) {
    payload.subscriptionExpiry = expiryDate;
  }
  await updateDoc(doc(db, COLLECTIONS.USERS, userId), payload);
}

export async function updateSubscriptionStatus(subscriptionId, status) {
  const subscription = await getSubscription(subscriptionId);
  if (!subscription) throw new Error("Subscription not found");

  await updateDoc(doc(db, COLLECTIONS.SUBSCRIPTIONS, subscriptionId), {
    status,
    updatedAt: serverTimestamp(),
  });

  await syncUserSubscriptionStatus(subscription.userId, status, subscription.expiryDate);
}

export async function renewSubscription(subscriptionId, durationDays) {
  const subscription = await getSubscription(subscriptionId);
  if (!subscription) throw new Error("Subscription not found");

  const days = Number(durationDays) || 30;
  const now = new Date();
  const expiryDate = new Date(now);
  expiryDate.setDate(expiryDate.getDate() + days);

  await updateDoc(doc(db, COLLECTIONS.SUBSCRIPTIONS, subscriptionId), {
    status: "Active",
    purchaseDate: serverTimestamp(),
    expiryDate,
    updatedAt: serverTimestamp(),
  });

  await syncUserSubscriptionStatus(subscription.userId, "Active", expiryDate);
}

export async function expireSubscription(subscriptionId) {
  await updateSubscriptionStatus(subscriptionId, "Expired");
}

export async function suspendSubscription(subscriptionId) {
  await updateSubscriptionStatus(subscriptionId, "Suspended");
}

export async function getSubscriptionCounts() {
  const subscriptions = await getSubscriptions();
  return {
    active: subscriptions.filter((s) => s.status === "Active").length,
    trial: subscriptions.filter((s) => s.status === "Trial").length,
    expired: subscriptions.filter((s) => s.status === "Expired").length,
    suspended: subscriptions.filter((s) => s.status === "Suspended").length,
    total: subscriptions.length,
  };
}
