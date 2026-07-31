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
  limit,
  startAfter,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS, PAGE_SIZE } from "@/utils/constants";

function normalizeDocuments(data) {
  if (data.documents && typeof data.documents === "object") {
    return data.documents;
  }
  if (data.uploadedDocuments && typeof data.uploadedDocuments === "object") {
    return data.uploadedDocuments;
  }
  return {};
}

function mapSubmissionDoc(snapshot) {
  const data = snapshot.data();
  const documents = normalizeDocuments(data);
  return {
    submissionId: data.submissionId || snapshot.id,
    ...data,
    documents,
    uploadedDocuments: documents,
  };
}

async function fetchFromCollection(collectionName, constraints = []) {
  const q = query(collection(db, collectionName), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapSubmissionDoc);
}

export async function getSubmissions({ pageSize = PAGE_SIZE, lastDoc = null } = {}) {
  const constraints = [orderBy("createdAt", "desc"), limit(pageSize)];
  if (lastDoc) constraints.push(startAfter(lastDoc));

  try {
    const snapshot = await getDocs(
      query(collection(db, COLLECTIONS.FORM_SUBMISSIONS), ...constraints)
    );
    return {
      items: snapshot.docs.map(mapSubmissionDoc),
      lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
    };
  } catch {
    const legacy = await fetchFromCollection(COLLECTIONS.LEGACY_FORM_SUBMISSIONS, [
      orderBy("createdAt", "desc"),
      limit(pageSize),
    ]);
    return { items: legacy, lastDoc: null };
  }
}

export async function getSubmission(submissionId) {
  for (const collectionName of [COLLECTIONS.FORM_SUBMISSIONS, COLLECTIONS.LEGACY_FORM_SUBMISSIONS]) {
    const snapshot = await getDoc(doc(db, collectionName, submissionId));
    if (snapshot.exists()) return mapSubmissionDoc(snapshot);
  }
  return null;
}

export async function getSubmissionsByFormType(formType, { pageSize = PAGE_SIZE } = {}) {
  try {
    const q = query(
      collection(db, COLLECTIONS.FORM_SUBMISSIONS),
      where("formType", "==", formType),
      orderBy("createdAt", "desc"),
      limit(pageSize)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(mapSubmissionDoc);
  } catch {
    const all = await getSubmissions({ pageSize: 200 });
    return all.items.filter((item) => item.formType === formType);
  }
}

export async function searchSubmissions({ search = "", formType, status, pageSize = PAGE_SIZE } = {}) {
  const { items } = await getSubmissions({ pageSize: 200 });
  const queryText = search.trim().toLowerCase();

  return items
    .filter((submission) => {
      const matchesType = !formType || submission.formType === formType;
      const matchesStatus = !status || submission.status === status;
      const matchesSearch =
        !queryText ||
        (submission.submissionId || "").toLowerCase().includes(queryText) ||
        (submission.applicantName || "").toLowerCase().includes(queryText) ||
        (submission.phoneNumber || "").toLowerCase().includes(queryText);
      return matchesType && matchesStatus && matchesSearch;
    })
    .slice(0, pageSize);
}

async function syncUserApplicationStatus(submission) {
  const userId = submission.userId;
  if (!userId) return;

  const applicationStatusMap = {
    Approved: "Approved",
    Rejected: "Rejected",
    ResubmissionRequired: "Resubmission Required",
    Pending: "Pending",
  };

  const applicationStatus = applicationStatusMap[submission.status] || submission.status;

  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
      applicationStatus,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // User document may not exist for legacy submissions.
  }
}

export async function getSubmissionsByUser(userId) {
  try {
    const q = query(
      collection(db, COLLECTIONS.FORM_SUBMISSIONS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    if (snapshot.docs.length > 0) {
      return snapshot.docs.map(mapSubmissionDoc);
    }
  } catch {
    // Fall back to client-side filtering below.
  }

  const { items } = await getSubmissions({ pageSize: 200 });
  return items.filter(
    (submission) =>
      submission.userId === userId ||
      submission.applicantUserId === userId
  );
}

export async function updateSubmissionStatus(submissionId, status, adminNote = "") {
  const payload = {
    status,
    adminNote: adminNote || "",
    updatedAt: serverTimestamp(),
  };

  for (const collectionName of [COLLECTIONS.FORM_SUBMISSIONS, COLLECTIONS.LEGACY_FORM_SUBMISSIONS]) {
    const ref = doc(db, collectionName, submissionId);
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) {
      await updateDoc(ref, payload);
      const submission = mapSubmissionDoc(snapshot);
      await syncUserApplicationStatus({ ...submission, status });
      return;
    }
  }
  throw new Error("Submission not found");
}

export async function getRecentSubmissions(limitCount = 5) {
  const { items } = await getSubmissions({ pageSize: limitCount });
  return items;
}
