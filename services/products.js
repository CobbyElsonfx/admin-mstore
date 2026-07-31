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
import { uploadProductImage, deleteProductImage } from "@/services/storage";

function mapProductDoc(snapshot) {
  const data = snapshot.data();
  return {
    productId: snapshot.id,
    ...data,
  };
}

export async function getProducts() {
  const q = query(
    collection(db, COLLECTIONS.STORE_PRODUCTS),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapProductDoc);
}

export async function getProduct(productId) {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.STORE_PRODUCTS, productId)
  );
  if (!snapshot.exists()) return null;
  return mapProductDoc(snapshot);
}

export async function createProduct(data, imageFile) {
  const docRef = await addDoc(collection(db, COLLECTIONS.STORE_PRODUCTS), {
    productName: data.productName,
    productDescription: data.productDescription,
    category: data.category,
    price: Number(data.price),
    profit: Number(data.profit) || 0,
    referralPercent: Number(data.referralPercent) || 40,
    systemPercent: Number(data.systemPercent) || 60,
    stockQuantity: data.stockQuantity,
    isAvailable: data.isAvailable,
    productImageUrl: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  let productImageUrl = "";
  if (imageFile) {
    productImageUrl = await uploadProductImage(docRef.id, imageFile);
    await updateDoc(docRef, { productImageUrl, updatedAt: serverTimestamp() });
  }

  return { productId: docRef.id, productImageUrl, ...data };
}

export async function updateProduct(productId, data, imageFile) {
  const updates = {
    productName: data.productName,
    productDescription: data.productDescription,
    category: data.category,
    price: Number(data.price),
    profit: Number(data.profit) || 0,
    referralPercent: Number(data.referralPercent) || 40,
    systemPercent: Number(data.systemPercent) || 60,
    stockQuantity: data.stockQuantity,
    isAvailable: data.isAvailable,
    updatedAt: serverTimestamp(),
  };

  if (imageFile) {
    updates.productImageUrl = await uploadProductImage(productId, imageFile);
  }

  await updateDoc(doc(db, COLLECTIONS.STORE_PRODUCTS, productId), updates);
}

export async function deleteProduct(productId) {
  await deleteProductImage(productId);
  await deleteDoc(doc(db, COLLECTIONS.STORE_PRODUCTS, productId));
}

export async function updateProductStock(productId, stockQuantity) {
  await updateDoc(doc(db, COLLECTIONS.STORE_PRODUCTS, productId), {
    stockQuantity,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleProductAvailability(productId, isAvailable) {
  await updateDoc(doc(db, COLLECTIONS.STORE_PRODUCTS, productId), {
    isAvailable,
    updatedAt: serverTimestamp(),
  });
}
