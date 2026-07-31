import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function calculateCommission(profit, referralPercent, systemPercent) {
  const referralShare = roundMoney((profit * referralPercent) / 100);
  const systemShare = roundMoney((profit * systemPercent) / 100);
  return {
    productProfit: roundMoney(profit),
    referralShare,
    systemShare,
    referralPercent,
    systemPercent,
  };
}

async function loadProductForOrder(order) {
  if (order.productId) {
    const productSnap = await getDoc(
      doc(db, COLLECTIONS.STORE_PRODUCTS, order.productId)
    );
    if (productSnap.exists()) {
      return productSnap.data();
    }
  }

  const productsSnap = await getDocs(collection(db, COLLECTIONS.STORE_PRODUCTS));
  const match = productsSnap.docs.find(
    (productDoc) => productDoc.data().productName === order.itemName
  );
  return match?.data() ?? null;
}

export async function processOrderCommission(orderId) {
  const orderRef = doc(db, COLLECTIONS.STORE_ORDERS, orderId);
  const orderSnap = await getDoc(orderRef);

  if (!orderSnap.exists()) {
    throw new Error("Order not found");
  }

  const order = { orderId: orderSnap.id, ...orderSnap.data() };

  if (order.status !== "Delivered") {
    throw new Error("Commission can only be processed for Delivered orders");
  }

  if (order.commissionProcessed === true) {
    return { skipped: true, reason: "Commission already processed" };
  }

  const product = await loadProductForOrder(order);
  if (!product) {
    throw new Error("Product not found for order");
  }

  const quantity = Number(order.quantity) || 1;
  const profit = roundMoney((Number(product.profit) || 0) * quantity);
  const referralPercent = Number(product.referralPercent) || 40;
  const systemPercent = Number(product.systemPercent) || 60;
  const breakdown = calculateCommission(profit, referralPercent, systemPercent);

  const userSnap = await getDoc(doc(db, COLLECTIONS.USERS, order.userId));
  const referredByUserId = userSnap.exists()
    ? userSnap.data().referredByUserId
    : null;

  return runTransaction(db, async (transaction) => {
    const freshOrderSnap = await transaction.get(orderRef);
    if (!freshOrderSnap.exists()) {
      throw new Error("Order not found");
    }

    const freshOrder = freshOrderSnap.data();
    if (freshOrder.status !== "Delivered") {
      throw new Error("Commission can only be processed for Delivered orders");
    }

    if (freshOrder.commissionProcessed === true) {
      return { skipped: true, reason: "Commission already processed" };
    }

    const commissionId = crypto.randomUUID();
    const walletTxId = crypto.randomUUID();
    const revenueId = crypto.randomUUID();
    const notificationId = crypto.randomUUID();

    if (referredByUserId && breakdown.referralShare > 0) {
      const walletRef = doc(db, COLLECTIONS.WALLETS, referredByUserId);
      const walletSnap = await transaction.get(walletRef);

      const available = walletSnap.exists()
        ? Number(walletSnap.data().availableBalance) || 0
        : 0;
      const lifetime = walletSnap.exists()
        ? Number(walletSnap.data().lifetimeEarnings) || 0
        : 0;

      if (walletSnap.exists()) {
        transaction.update(walletRef, {
          availableBalance: available + breakdown.referralShare,
          lifetimeEarnings: lifetime + breakdown.referralShare,
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.set(walletRef, {
          userId: referredByUserId,
          availableBalance: breakdown.referralShare,
          pendingBalance: 0,
          withdrawnBalance: 0,
          lifetimeEarnings: breakdown.referralShare,
          updatedAt: serverTimestamp(),
        });
      }

      transaction.set(doc(db, COLLECTIONS.WALLET_TRANSACTIONS, walletTxId), {
        transactionId: walletTxId,
        userId: referredByUserId,
        amount: breakdown.referralShare,
        source: "OrderCommission",
        description: `Commission for order ${orderId}`,
        reference: orderId,
        status: "Completed",
        createdAt: serverTimestamp(),
      });

      transaction.set(
        doc(db, COLLECTIONS.COMMISSION_TRANSACTIONS, commissionId),
        {
          commissionId,
          orderId,
          referrerUserId: referredByUserId,
          referredUserId: order.userId,
          productProfit: breakdown.productProfit,
          referralShare: breakdown.referralShare,
          systemShare: breakdown.systemShare,
          referralPercent: breakdown.referralPercent,
          systemPercent: breakdown.systemPercent,
          status: "Completed",
          createdAt: serverTimestamp(),
        }
      );

      transaction.set(doc(db, COLLECTIONS.NOTIFICATIONS, notificationId), {
        userId: referredByUserId,
        title: "Commission Earned",
        message: `You earned GHS ${breakdown.referralShare.toFixed(2)} from a referral order`,
        type: "CommissionEarned",
        referenceId: orderId,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    }

    if (breakdown.systemShare > 0) {
      transaction.set(doc(db, COLLECTIONS.REVENUE_TRANSACTIONS, revenueId), {
        revenueId,
        source: "OrderCommission",
        amount: breakdown.systemShare,
        orderId,
        subscriptionId: null,
        description: `System share for order ${orderId}`,
        createdAt: serverTimestamp(),
      });
    }

    transaction.update(orderRef, {
      commissionProcessed: true,
      updatedAt: serverTimestamp(),
    });

    return {
      skipped: false,
      orderId,
      commissionId,
      breakdown,
      referrerUserId: referredByUserId ?? null,
    };
  });
}

export { roundMoney, calculateCommission };
