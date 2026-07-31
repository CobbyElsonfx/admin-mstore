import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS, PAGE_SIZE } from "@/utils/constants";

function mapAuditDoc(snapshot) {
  const data = snapshot.data();
  return {
    auditId: snapshot.id,
    ...data,
  };
}

export async function logAuditAction({
  adminId,
  adminEmail,
  action,
  entityType = null,
  entityId = null,
  oldValue = null,
  newValue = null,
}) {
  await addDoc(collection(db, COLLECTIONS.AUDIT_LOG), {
    adminId: adminId || "unknown",
    adminEmail: adminEmail || "unknown",
    action,
    entityType,
    entityId,
    oldValue: oldValue ?? null,
    newValue: newValue ?? null,
    timestamp: serverTimestamp(),
  });
}

export async function getAuditLogs({
  pageSize = PAGE_SIZE,
  action = null,
} = {}) {
  const constraints = [orderBy("timestamp", "desc"), limit(pageSize)];

  if (action) {
    constraints.unshift(where("action", "==", action));
  }

  const q = query(collection(db, COLLECTIONS.AUDIT_LOG), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapAuditDoc);
}
