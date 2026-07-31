import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapPlanDoc(snapshot) {
  const data = snapshot.data();
  return {
    planId: snapshot.id,
    ...data,
  };
}

export async function getSubscriptionPlans() {
  const q = query(
    collection(db, COLLECTIONS.SUBSCRIPTION_PLANS),
    orderBy("sortOrder", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapPlanDoc);
}

export async function getSubscriptionPlan(planId) {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId)
  );
  if (!snapshot.exists()) return null;
  return mapPlanDoc(snapshot);
}

export async function createSubscriptionPlan(data) {
  const docRef = await addDoc(collection(db, COLLECTIONS.SUBSCRIPTION_PLANS), {
    planName: data.planName,
    price: Number(data.price),
    durationDays: Number(data.durationDays),
    status: data.status || "Active",
    sortOrder: Number(data.sortOrder) || 0,
    benefits: data.benefits || "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { planId: docRef.id, ...data };
}

export async function updateSubscriptionPlan(planId, data) {
  await updateDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId), {
    planName: data.planName,
    price: Number(data.price),
    durationDays: Number(data.durationDays),
    status: data.status,
    sortOrder: Number(data.sortOrder) || 0,
    benefits: data.benefits || "",
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSubscriptionPlan(planId) {
  await deleteDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId));
}
