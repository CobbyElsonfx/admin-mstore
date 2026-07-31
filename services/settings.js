import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS, SETTINGS_DOC_ID } from "@/utils/constants";

const DEFAULT_SETTINGS = {
  storeEnabled: true,
  formsEnabled: true,
  supportPhone: "",
  supportEmail: "",
  appShareLink: "",
};

export async function getSettings() {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.APP_SETTINGS, SETTINGS_DOC_ID)
  );

  if (!snapshot.exists()) {
    return DEFAULT_SETTINGS;
  }

  return { ...DEFAULT_SETTINGS, ...snapshot.data() };
}

export async function saveSettings(settings) {
  await setDoc(
    doc(db, COLLECTIONS.APP_SETTINGS, SETTINGS_DOC_ID),
    {
      ...settings,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
