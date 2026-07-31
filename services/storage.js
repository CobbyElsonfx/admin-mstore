import { ref, getDownloadURL } from "firebase/storage";
import { storage } from "@/firebase/config";

export async function uploadProductImage(productId, file) {
  const { uploadBytes } = await import("firebase/storage");
  const storageRef = ref(storage, `products/${productId}/image`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function deleteProductImage(productId) {
  const { deleteObject } = await import("firebase/storage");
  const storageRef = ref(storage, `products/${productId}/image`);
  try {
    await deleteObject(storageRef);
  } catch {
    // Image may not exist
  }
}

export async function getDocumentDownloadUrl(submissionId, documentName, userId) {
  if (documentName?.startsWith("http")) return documentName;

  const paths = [
    userId ? `agent_uploads/${userId}/${submissionId}/${documentName}` : null,
    `agent_uploads/${submissionId}/${documentName}`,
    `submissions/${submissionId}/${documentName}`,
  ].filter(Boolean);

  for (const path of paths) {
    try {
      return await getDownloadURL(ref(storage, path));
    } catch {
      // try next path
    }
  }

  throw new Error("Document not found in storage");
}
