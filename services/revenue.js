import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapRevenueDoc(snapshot) {
  const data = snapshot.data();
  return {
    revenueId: snapshot.id,
    ...data,
  };
}

function toTimestamp(value) {
  if (!value) return null;
  if (value instanceof Timestamp) return value;
  if (value?.toDate) return value;
  if (value instanceof Date) return Timestamp.fromDate(value);
  return Timestamp.fromDate(new Date(value));
}

function buildDateConstraints(startDate, endDate) {
  const constraints = [];
  const start = toTimestamp(startDate);
  const end = toTimestamp(endDate);

  if (start) {
    constraints.push(where("createdAt", ">=", start));
  }
  if (end) {
    constraints.push(where("createdAt", "<=", end));
  }

  return constraints;
}

export async function getRevenueTransactions({ startDate, endDate, source } = {}) {
  const constraints = [
    ...buildDateConstraints(startDate, endDate),
    orderBy("createdAt", "desc"),
  ];

  if (source) {
    constraints.unshift(where("source", "==", source));
  }

  const q = query(collection(db, COLLECTIONS.REVENUE_TRANSACTIONS), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapRevenueDoc);
}

export async function getRevenueSummary({ startDate, endDate } = {}) {
  const transactions = await getRevenueTransactions({ startDate, endDate });

  const bySource = {};
  let total = 0;

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount) || 0;
    const source = transaction.source || "Unknown";
    total += amount;
    bySource[source] = (bySource[source] || 0) + amount;
  });

  return {
    total: Math.round(total * 100) / 100,
    transactionCount: transactions.length,
    bySource: Object.fromEntries(
      Object.entries(bySource).map(([key, value]) => [
        key,
        Math.round(value * 100) / 100,
      ])
    ),
    startDate: startDate ?? null,
    endDate: endDate ?? null,
  };
}
