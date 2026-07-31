import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS } from "@/utils/constants";
import { getUsers } from "@/services/users";

async function createNotification({ userId, title, message, type = "AdminBroadcast" }) {
  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: serverTimestamp(),
  });
}

async function getUsersByTarget(target) {
  const users = await getUsers();

  if (target === "all") return users;
  if (target === "subscribers") {
    return users.filter((user) => user.subscriptionStatus === "Active");
  }
  if (target === "trial") {
    return users.filter((user) => user.subscriptionStatus === "Trial");
  }

  return users;
}

export async function sendNotificationToUser({ userId, title, message }) {
  if (!userId) throw new Error("User ID is required");
  await createNotification({ userId, title, message });
  return { sent: 1 };
}

export async function sendBulkNotification({ target, title, message }) {
  const users = await getUsersByTarget(target);
  await Promise.all(
    users.map((user) =>
      createNotification({ userId: user.userId, title, message })
    )
  );
  return { sent: users.length };
}

export async function searchUsersForNotification(search = "") {
  const users = await getUsers();
  const queryText = search.trim().toLowerCase();
  if (!queryText) return users.slice(0, 20);

  return users
    .filter((user) => {
      const name = (user.fullName || "").toLowerCase();
      const email = (user.email || "").toLowerCase();
      const phone = (user.phoneNumber || "").toLowerCase();
      return (
        name.includes(queryText) ||
        email.includes(queryText) ||
        phone.includes(queryText) ||
        user.userId.toLowerCase().includes(queryText)
      );
    })
    .slice(0, 20);
}
