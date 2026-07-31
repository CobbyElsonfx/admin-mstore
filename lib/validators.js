import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const productSchema = z
  .object({
    productName: z.string().min(2, "Product name is required"),
    productDescription: z.string().min(5, "Description is required"),
    category: z.enum(["SIM Cards", "Agent Materials"], {
      required_error: "Select a category",
    }),
    price: z.coerce.number().min(0, "Price must be 0 or greater"),
    profit: z.coerce.number().min(0, "Profit must be 0 or greater"),
    referralPercent: z.coerce
      .number()
      .min(0, "Referral percent must be 0 or greater")
      .max(100, "Referral percent cannot exceed 100"),
    systemPercent: z.coerce
      .number()
      .min(0, "System percent must be 0 or greater")
      .max(100, "System percent cannot exceed 100"),
    stockQuantity: z.coerce.number().int().min(0, "Stock must be 0 or greater"),
    isAvailable: z.boolean().default(true),
  })
  .refine((data) => data.referralPercent + data.systemPercent === 100, {
    message: "Referral and system percentages must total 100%",
    path: ["systemPercent"],
  });

export const orderStatusSchema = z.object({
  status: z.enum(["Pending", "Paid", "Processing", "Delivered", "Cancelled"]),
});

export const businessSettingsSchema = z
  .object({
    referralCommissionPercent: z.coerce
      .number()
      .min(0)
      .max(100, "Referral commission cannot exceed 100%"),
    systemCommissionPercent: z.coerce
      .number()
      .min(0)
      .max(100, "System commission cannot exceed 100%"),
    monthlySubscriptionBonus: z.coerce.number().min(0),
    minimumWithdrawal: z.coerce.number().min(0),
    trialDays: z.coerce.number().int().min(0),
    currency: z.string().min(1, "Currency is required"),
    taxRate: z.coerce.number().min(0).max(100),
    storeEnabled: z.boolean(),
    subscriptionEnabled: z.boolean(),
    maintenanceMode: z.boolean().default(false),
    supportContact: z.string().optional(),
    referralShareLinkBase: z
      .string()
      .url("Enter a valid referral link base URL")
      .or(z.literal("")),
  })
  .refine(
    (data) =>
      data.referralCommissionPercent + data.systemCommissionPercent === 100,
    {
      message: "Referral and system commission percentages must total 100%",
      path: ["systemCommissionPercent"],
    }
  );

export const subscriptionPlanSchema = z.object({
  planName: z.string().min(2, "Plan name is required"),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  durationDays: z.coerce
    .number()
    .int()
    .min(1, "Duration must be at least 1 day"),
  status: z.enum(["Active", "Disabled"]),
  sortOrder: z.coerce.number().int().min(0),
  benefits: z.string().optional(),
});

export const notificationSchema = z.object({
  target: z.enum(["all", "subscribers", "trial", "specific"]),
  userId: z.string().optional(),
  title: z.string().min(2, "Title is required"),
  message: z.string().min(5, "Message is required"),
});

export const submissionStatusSchema = z.object({
  status: z.enum(["Pending", "Approved", "Rejected", "ResubmissionRequired"]),
  adminNote: z.string().optional(),
});

export const settingsSchema = z.object({
  storeEnabled: z.boolean(),
  formsEnabled: z.boolean(),
  supportPhone: z.string().min(10, "Enter a valid support phone number"),
  supportEmail: z.string().email("Enter a valid support email"),
  appShareLink: z.string().url("Enter a valid URL").or(z.literal("")),
});

const BUSINESS_NAME_PATTERN = /^[\p{L}\p{N} .'&\-/()]+$/u;
const UNSAFE_BUSINESS_NAME = /<|>|javascript:|on\w+=/i;

/** Matches mobile BusinessNameValidator rules for admin-side checks. */
export function validateBusinessName(value, label = "Business Name") {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (!normalized) return `${label} is required`;
  if (normalized.length > 100) return `${label} must be at most 100 characters`;
  const meaningful = (normalized.match(/[\p{L}\p{N}]/gu) || []).length;
  if (meaningful < 2) {
    return `${label} must contain at least 2 letters or numbers`;
  }
  if (UNSAFE_BUSINESS_NAME.test(normalized) || !BUSINESS_NAME_PATTERN.test(normalized)) {
    return `Enter a valid ${label}`;
  }
  return null;
}

export const businessNameSchema = z
  .string()
  .trim()
  .min(1, "Business name is required")
  .max(100, "Business name must be at most 100 characters")
  .refine(
    (value) => {
      const normalized = value.replace(/\s+/g, " ");
      const meaningful = (normalized.match(/[\p{L}\p{N}]/gu) || []).length;
      return meaningful >= 2;
    },
    { message: "Business name must contain at least 2 letters or numbers" }
  )
  .refine((value) => !UNSAFE_BUSINESS_NAME.test(value), {
    message: "Enter a valid business name",
  })
  .refine((value) => BUSINESS_NAME_PATTERN.test(value.trim()), {
    message: "Enter a valid business name",
  });
