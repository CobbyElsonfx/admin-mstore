import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  runTransaction,
  serverTimestamp,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapWithdrawalDoc(snapshot) {
  const data = snapshot.data();
  return {
    withdrawalId: snapshot.id,
    ...data,
  };
}

export async function getWithdrawals(filters = {}) {
  const constraints = [orderBy("createdAt", "desc")];

  if (filters.status) {
    constraints.unshift(where("status", "==", filters.status));
  }

  if (filters.userId) {
    constraints.unshift(where("userId", "==", filters.userId));
  }

  const q = query(collection(db, COLLECTIONS.WITHDRAWAL_REQUESTS), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapWithdrawalDoc);
}

export async function approveWithdrawal(withdrawalId, adminNote = null) {
  const withdrawalRef = doc(db, COLLECTIONS.WITHDRAWAL_REQUESTS, withdrawalId);

  await runTransaction(db, async (transaction) => {
    const withdrawalSnap = await transaction.get(withdrawalRef);
    if (!withdrawalSnap.exists()) {
      throw new Error("Withdrawal request not found");
    }

    const status = withdrawalSnap.data().status;
    if (status !== "Pending") {
      throw new Error(`Cannot approve withdrawal with status: ${status}`);
    }

    transaction.update(withdrawalRef, {
      status: "Approved",
      adminNote: adminNote ?? withdrawalSnap.data().adminNote ?? null,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function rejectWithdrawal(withdrawalId, adminNote = null) {
  const withdrawalRef = doc(db, COLLECTIONS.WITHDRAWAL_REQUESTS, withdrawalId);

  await runTransaction(db, async (transaction) => {
    const withdrawalSnap = await transaction.get(withdrawalRef);
    if (!withdrawalSnap.exists()) {
      throw new Error("Withdrawal request not found");
    }

    const data = withdrawalSnap.data();
    const status = data.status;
    if (status !== "Pending" && status !== "Approved") {
      throw new Error(`Cannot reject withdrawal with status: ${status}`);
    }

    const userId = data.userId;
    const amount = Number(data.amount) || 0;
    const walletRef = doc(db, COLLECTIONS.WALLETS, userId);
    const walletSnap = await transaction.get(walletRef);

    const available = walletSnap.exists()
      ? Number(walletSnap.data().availableBalance) || 0
      : 0;
    const pending = walletSnap.exists()
      ? Number(walletSnap.data().pendingBalance) || 0
      : 0;

    if (walletSnap.exists()) {
      transaction.update(walletRef, {
        availableBalance: available + amount,
        pendingBalance: Math.max(0, pending - amount),
        updatedAt: serverTimestamp(),
      });
    }

    transaction.update(withdrawalRef, {
      status: "Rejected",
      adminNote: adminNote ?? data.adminNote ?? null,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function markWithdrawalPaid(withdrawalId, adminNote = null) {
  const withdrawalRef = doc(db, COLLECTIONS.WITHDRAWAL_REQUESTS, withdrawalId);

  await runTransaction(db, async (transaction) => {
    const withdrawalSnap = await transaction.get(withdrawalRef);
    if (!withdrawalSnap.exists()) {
      throw new Error("Withdrawal request not found");
    }

    const data = withdrawalSnap.data();
    const status = data.status;
    if (status !== "Approved") {
      throw new Error(`Cannot mark as paid: withdrawal status is ${status}`);
    }

    const userId = data.userId;
    const amount = Number(data.amount) || 0;
    const walletRef = doc(db, COLLECTIONS.WALLETS, userId);
    const walletSnap = await transaction.get(walletRef);

    if (!walletSnap.exists()) {
      throw new Error("Wallet not found for withdrawal user");
    }

    const pending = Number(walletSnap.data().pendingBalance) || 0;
    const withdrawn = Number(walletSnap.data().withdrawnBalance) || 0;

    if (amount > pending) {
      throw new Error("Insufficient pending balance for withdrawal payout");
    }

    transaction.update(walletRef, {
      pendingBalance: pending - amount,
      withdrawnBalance: withdrawn + amount,
      updatedAt: serverTimestamp(),
    });

    transaction.update(withdrawalRef, {
      status: "Paid",
      adminNote: adminNote ?? data.adminNote ?? null,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function getWithdrawal(withdrawalId) {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.WITHDRAWAL_REQUESTS, withdrawalId)
  );
  if (!snapshot.exists()) return null;
  return mapWithdrawalDoc(snapshot);
}
