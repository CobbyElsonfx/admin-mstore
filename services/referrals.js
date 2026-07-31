import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";

function mapReferralDoc(snapshot) {
  const data = snapshot.data();
  return {
    referralId: snapshot.id,
    ...data,
  };
}

export async function getReferrals() {
  const q = query(
    collection(db, COLLECTIONS.REFERRALS),
    orderBy("registrationDate", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapReferralDoc);
}

export async function getReferralsByReferrer(userId) {
  const q = query(
    collection(db, COLLECTIONS.REFERRALS),
    where("referrerUserId", "==", userId),
    orderBy("registrationDate", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapReferralDoc);
}

export async function getReferralTree() {
  const referrals = await getReferrals();
  const childrenByReferrer = new Map();

  referrals.forEach((referral) => {
    const referrerId = referral.referrerUserId;
    if (!childrenByReferrer.has(referrerId)) {
      childrenByReferrer.set(referrerId, []);
    }
    childrenByReferrer.get(referrerId).push({
      ...referral,
      children: [],
    });
  });

  const attachChildren = (node) => {
    const childNodes = childrenByReferrer.get(node.referredUserId) || [];
    node.children = childNodes.map((child) => attachChildren(child));
    return node;
  };

  const referredUserIds = new Set(
    referrals.map((referral) => referral.referredUserId)
  );
  const rootReferrerIds = new Set(
    referrals
      .filter((referral) => !referredUserIds.has(referral.referrerUserId))
      .map((referral) => referral.referrerUserId)
  );

  const roots = [];
  rootReferrerIds.forEach((referrerUserId) => {
    const directReferrals = childrenByReferrer.get(referrerUserId) || [];
    directReferrals.forEach((referral) => {
      roots.push(attachChildren(referral));
    });
  });

  return roots;
}
