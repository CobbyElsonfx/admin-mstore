import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebase/config";
import { COLLECTIONS, BUSINESS_SETTINGS_DOC_ID } from "@/utils/constants";

const DEFAULT_BUSINESS_SETTINGS = {
  referralCommissionPercent: 40,
  systemCommissionPercent: 60,
  monthlySubscriptionBonus: 1,
  minimumWithdrawal: 10,
  trialDays: 7,
  currency: "GHS",
  taxRate: 0,
  storeEnabled: true,
  subscriptionEnabled: true,
  maintenanceMode: false,
  supportContact: "",
  referralShareLinkBase: "https://momokotle.app/ref/",
};

export async function getBusinessSettings() {
  const snapshot = await getDoc(
    doc(db, COLLECTIONS.BUSINESS_SETTINGS, BUSINESS_SETTINGS_DOC_ID)
  );

  if (!snapshot.exists()) {
    return DEFAULT_BUSINESS_SETTINGS;
  }

  return { ...DEFAULT_BUSINESS_SETTINGS, ...snapshot.data() };
}

export async function saveBusinessSettings(settings) {
  await setDoc(
    doc(db, COLLECTIONS.BUSINESS_SETTINGS, BUSINESS_SETTINGS_DOC_ID),
    {
      referralCommissionPercent: Number(settings.referralCommissionPercent),
      systemCommissionPercent: Number(settings.systemCommissionPercent),
      monthlySubscriptionBonus: Number(settings.monthlySubscriptionBonus),
      minimumWithdrawal: Number(settings.minimumWithdrawal),
      trialDays: Number(settings.trialDays),
      currency: settings.currency,
      taxRate: Number(settings.taxRate),
      storeEnabled: Boolean(settings.storeEnabled),
      subscriptionEnabled: Boolean(settings.subscriptionEnabled),
      maintenanceMode: Boolean(settings.maintenanceMode),
      supportContact: settings.supportContact || "",
      referralShareLinkBase: settings.referralShareLinkBase,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
