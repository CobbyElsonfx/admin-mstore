export const PRODUCT_CATEGORIES = [
  { value: "SIM Cards", label: "SIM Cards" },
  { value: "Agent Materials", label: "Agent Materials" },
];

export const ORDER_STATUSES = [
  { value: "Pending", label: "Pending" },
  { value: "Paid", label: "Paid" },
  { value: "Processing", label: "Processing" },
  { value: "Delivered", label: "Delivered" },
  { value: "Cancelled", label: "Cancelled" },
];

export const FORM_TYPES = [
  { value: "Agent Card Request", label: "Agent Card Request", slug: "agent-card" },
  { value: "EVD Agent and Sim Conversion Form", label: "EVD SIM Conversion", slug: "evd-sim" },
  {
    value: "Dynamic SIM Cards Bulk Purchase Form",
    label: "Dynamic SIM Bulk Purchase",
    slug: "dynamic-sim",
  },
  { value: "Telecel Agent Details Form", label: "Telecel Agent", slug: "telecel" },
  { value: "AirtelTigo Agent Details Form", label: "AirtelTigo Agent", slug: "airteltigo" },
];

export const SUBMISSION_STATUSES = [
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
  { value: "ResubmissionRequired", label: "Resubmission Required" },
];

export const ACCOUNT_STATUSES = [
  { value: "Active", label: "Active" },
  { value: "Suspended", label: "Suspended" },
];

export const SUBSCRIPTION_PLAN_STATUSES = [
  { value: "Active", label: "Active" },
  { value: "Disabled", label: "Disabled" },
];

export const WITHDRAWAL_STATUSES = [
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
  { value: "Paid", label: "Paid" },
];

export const REVENUE_SOURCES = [
  { value: "OrderCommission", label: "Order Commission" },
  { value: "Subscription", label: "Subscription" },
];

export const SUBSCRIPTION_STATUSES = [
  { value: "Active", label: "Active" },
  { value: "Trial", label: "Trial" },
  { value: "Expired", label: "Expired" },
  { value: "Suspended", label: "Suspended" },
];

export const NOTIFICATION_TARGETS = [
  { value: "all", label: "All Users" },
  { value: "subscribers", label: "Subscribers" },
  { value: "trial", label: "Trial Users" },
  { value: "specific", label: "Specific User" },
];

export const AUDIT_ACTIONS = [
  { value: "AdminLogin", label: "Admin Login" },
  { value: "ApplicationApproval", label: "Application Approval" },
  { value: "ApplicationRejection", label: "Application Rejection" },
  { value: "SubscriptionChange", label: "Subscription Change" },
  { value: "ProductUpdate", label: "Product Update" },
  { value: "BusinessSettingsChange", label: "Business Settings Change" },
  { value: "WithdrawalApproval", label: "Withdrawal Approval" },
  { value: "UserSuspension", label: "User Suspension" },
];

export const REPORT_PERIODS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "custom", label: "Custom Range" },
];

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/dashboard/store", label: "Store Management", icon: "Package" },
  { href: "/dashboard/forms", label: "Form Management", icon: "FileText" },
  { href: "/dashboard/document-center", label: "Document Center", icon: "FolderOpen" },
  { href: "/dashboard/users", label: "Users / Agents", icon: "Users" },
  { href: "/dashboard/referrals", label: "Referrals", icon: "Share2" },
  { href: "/dashboard/wallets", label: "Wallets", icon: "Wallet" },
  { href: "/dashboard/subscription-plans", label: "Subscription Plans", icon: "CreditCard" },
  { href: "/dashboard/active-subscriptions", label: "Active Subscriptions", icon: "BadgeCheck" },
  { href: "/dashboard/commissions", label: "Commissions", icon: "Percent" },
  { href: "/dashboard/withdrawals", label: "Withdrawals", icon: "Banknote" },
  { href: "/dashboard/revenue", label: "Revenue", icon: "TrendingUp" },
  { href: "/dashboard/business-settings", label: "Business Settings", icon: "SlidersHorizontal" },
  { href: "/dashboard/reports", label: "Reports", icon: "BarChart3" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "Bell" },
  { href: "/dashboard/audit-log", label: "Audit Log", icon: "ScrollText" },
  { href: "/dashboard/settings", label: "Settings", icon: "Settings" },
];

export const FORM_MANAGEMENT_ITEMS = [
  { href: "/dashboard/forms/agent-card", label: "Agent Card Requests", formType: "Agent Card Request" },
  { href: "/dashboard/forms/evd-sim", label: "EVD SIM Conversion", formType: "EVD Agent and Sim Conversion Form" },
  {
    href: "/dashboard/forms/dynamic-sim",
    label: "Dynamic SIM Requests",
    formType: "Dynamic SIM Cards Bulk Purchase Form",
  },
  { href: "/dashboard/forms/telecel", label: "Telecel Agents", formType: "Telecel Agent Details Form" },
  { href: "/dashboard/forms/airteltigo", label: "AirtelTigo Agents", formType: "AirtelTigo Agent Details Form" },
  { href: "/dashboard/forms/all", label: "All Submissions", formType: null },
];

export const DOCUMENT_LABELS = {
  ghanaCardFrontUrl: "Ghana Card Front",
  ghanaCardBackUrl: "Ghana Card Back",
  businessCertificateUrl: "Business Certificate",
  formAUrl: "Form A",
  formBUrl: "Form B",
  formCUrl: "Form C",
  signatureUrl: "Signature",
  applicantFrontUrl: "Applicant Holding Front",
  applicantBackUrl: "Applicant Holding Back",
  ghanaCardUrl: "Ghana Card",
  birthProofUrl: "Birth Proof",
};

export const COLLECTIONS = {
  ADMINS: "admins",
  USERS: "users",
  COUNTERS: "counters",
  STORE_PRODUCTS: "storeProducts",
  STORE_ORDERS: "storeOrders",
  FORM_SUBMISSIONS: "form_submissions",
  LEGACY_FORM_SUBMISSIONS: "formSubmissions",
  APP_SETTINGS: "appSettings",
  BUSINESS_SETTINGS: "business_settings",
  SUBSCRIPTION_PLANS: "subscription_plans",
  SUBSCRIPTIONS: "subscriptions",
  WALLETS: "wallets",
  WALLET_TRANSACTIONS: "wallet_transactions",
  COMMISSION_TRANSACTIONS: "commission_transactions",
  REFERRALS: "referrals",
  WITHDRAWAL_REQUESTS: "withdrawal_requests",
  REVENUE_TRANSACTIONS: "revenue_transactions",
  NOTIFICATIONS: "notifications",
  PAYMENTS: "payments",
  AUDIT_LOG: "audit_log",
};

export const SETTINGS_DOC_ID = "global";
export const BUSINESS_SETTINGS_DOC_ID = "global";

export const PAGE_SIZE = 25;
