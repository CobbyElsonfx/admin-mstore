import { getOrders } from "@/services/orders";
import { getSubmissions } from "@/services/submissions";
import { getUsers } from "@/services/users";
import { getRevenueSummary, getRevenueTransactions } from "@/services/revenue";
import { getCommissionTransactions } from "@/services/commissions";
import { getWithdrawals } from "@/services/withdrawals";
import { getWallets } from "@/services/wallets";
import { getReferrals } from "@/services/referrals";
import { getProducts } from "@/services/products";
import { getSubscriptions } from "@/services/subscriptions";
import { getTimestampMs } from "@/utils/formatters";

function isWithinRange(timestamp, startDate, endDate) {
  const ms = getTimestampMs(timestamp);
  if (!ms) return false;
  return ms >= startDate.getTime() && ms <= endDate.getTime();
}

export function getDateRangeFilter(filter, customStart, customEnd) {
  const now = new Date();
  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  if (filter === "today") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return { start, end };
  }

  if (filter === "7days" || filter === "weekly") {
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }

  if (filter === "30days" || filter === "monthly") {
    const start = new Date(end);
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }

  if (filter === "yearly") {
    const start = new Date(now.getFullYear(), 0, 1);
    return { start, end };
  }

  if (filter === "custom" && customStart && customEnd) {
    const start = new Date(customStart);
    start.setHours(0, 0, 0, 0);
    const customEndDate = new Date(customEnd);
    customEndDate.setHours(23, 59, 59, 999);
    return { start, end: customEndDate };
  }

  return null;
}

function getTodayRange() {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    end: new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    ),
  };
}

function getMonthRange() {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end: new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    ),
  };
}

function sumRevenueInRange(transactions, range) {
  return transactions
    .filter((transaction) =>
      range ? isWithinRange(transaction.createdAt, range.start, range.end) : true
    )
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);
}

export async function getDashboardStats() {
  const [orders, submissions, users] = await Promise.all([
    getOrders(),
    getSubmissions({ pageSize: 200 }),
    getUsers(),
  ]);

  const submissionItems = submissions.items || submissions;

  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
  const totalSales = orders
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  return {
    totalUsers: users.length,
    totalOrders: orders.length,
    pendingOrders,
    completedOrders: deliveredOrders,
    totalSubmissions: submissionItems.length,
    totalSales,
    recentOrders: orders.slice(0, 5),
    recentSubmissions: submissionItems.slice(0, 5),
  };
}

export async function getBusinessDashboardStats() {
  const [
    users,
    orders,
    submissions,
    wallets,
    pendingWithdrawals,
    revenueTransactions,
    commissionTransactions,
    subscriptions,
  ] = await Promise.all([
    getUsers(),
    getOrders(),
    getSubmissions({ pageSize: 200 }),
    getWallets(),
    getWithdrawals({ status: "Pending" }),
    getRevenueTransactions(),
    getCommissionTransactions(),
    getSubscriptions().catch(() => []),
  ]);

  const submissionItems = submissions.items || submissions;
  const todayRange = getTodayRange();
  const monthRange = getMonthRange();

  const activeSubscribers = users.filter(
    (user) => user.subscriptionStatus === "Active"
  ).length;
  const trialUsers = users.filter(
    (user) => user.subscriptionStatus === "Trial"
  ).length;
  const expiredSubscriptions =
    subscriptions.filter((s) => s.status === "Expired").length ||
    users.filter((user) => user.subscriptionStatus === "Expired").length;

  const todayRevenue = sumRevenueInRange(revenueTransactions, todayRange);
  const monthlyRevenue = sumRevenueInRange(revenueTransactions, monthRange);

  const storeRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);

  const referralCommissionsPaid = commissionTransactions
    .filter((c) => c.status === "Completed")
    .reduce((sum, c) => sum + (Number(c.referralShare) || 0), 0);

  const pendingWithdrawalAmount = pendingWithdrawals.reduce(
    (sum, withdrawal) => sum + (Number(withdrawal.amount) || 0),
    0
  );

  const totalWalletBalance = wallets.reduce(
    (sum, wallet) => sum + (Number(wallet.availableBalance) || 0),
    0
  );

  const pendingAgentApplications = submissionItems.filter(
    (submission) => submission.status === "Pending"
  ).length;

  return {
    activeSubscribers,
    trialUsers,
    expiredSubscriptions,
    todayRevenue,
    monthlyRevenue,
    storeRevenue,
    referralCommissionsPaid,
    pendingWithdrawals: pendingWithdrawals.length,
    pendingWithdrawalAmount,
    totalWalletBalance,
    pendingAgentApplications,
    totalReferrals: (await getReferrals().catch(() => [])).length,
  };
}

export async function getReportData(filter, customStart, customEnd) {
  const [
    orders,
    submissions,
    users,
    revenueTransactions,
    commissionTransactions,
    withdrawals,
    referrals,
    products,
    subscriptions,
  ] = await Promise.all([
    getOrders(),
    getSubmissions({ pageSize: 500 }),
    getUsers(),
    getRevenueTransactions(),
    getCommissionTransactions(),
    getWithdrawals(),
    getReferrals(),
    getProducts(),
    getSubscriptions().catch(() => []),
  ]);

  const submissionItems = submissions.items || submissions;
  const range = getDateRangeFilter(filter, customStart, customEnd);

  const filteredOrders = range
    ? orders.filter((o) => isWithinRange(o.createdAt, range.start, range.end))
    : orders;

  const filteredSubmissions = range
    ? submissionItems.filter((s) =>
        isWithinRange(s.createdAt, range.start, range.end)
      )
    : submissionItems;

  const filteredUsers = range
    ? users.filter((u) => isWithinRange(u.createdAt, range.start, range.end))
    : users;

  const filteredRevenue = range
    ? revenueTransactions.filter((t) =>
        isWithinRange(t.createdAt, range.start, range.end)
      )
    : revenueTransactions;

  const filteredCommissions = range
    ? commissionTransactions.filter((t) =>
        isWithinRange(t.createdAt, range.start, range.end)
      )
    : commissionTransactions;

  const filteredWithdrawals = range
    ? withdrawals.filter((w) =>
        isWithinRange(w.createdAt, range.start, range.end)
      )
    : withdrawals;

  const filteredReferrals = range
    ? referrals.filter((r) =>
        isWithinRange(r.registrationDate, range.start, range.end)
      )
    : referrals;

  const filteredSubscriptions = range
    ? subscriptions.filter((s) =>
        isWithinRange(s.purchaseDate, range.start, range.end)
      )
    : subscriptions;

  const ordersByStatus = ["Pending", "Paid", "Processing", "Delivered", "Cancelled"].map(
    (status) => ({
      status,
      count: filteredOrders.filter((o) => o.status === status).length,
    })
  );

  const submissionsByType = [
    "Agent Card Request",
    "EVD Agent and Sim Conversion Form",
    "Dynamic SIM Cards Bulk Purchase Form",
    "Telecel Agent Details Form",
    "AirtelTigo Agent Details Form",
  ].map((formType) => ({
    formType,
    count: filteredSubmissions.filter((s) => s.formType === formType).length,
  }));

  const submissionsByStatus = [
    "Pending",
    "Approved",
    "Rejected",
    "ResubmissionRequired",
  ].map((status) => ({
    status,
    count: filteredSubmissions.filter((s) => s.status === status).length,
  }));

  const totalSales = filteredOrders
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  const subscriptionRevenue = filteredRevenue
    .filter((t) => t.source === "Subscription")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const referralEarnings = filteredCommissions.reduce(
    (sum, c) => sum + (Number(c.referralShare) || 0),
    0
  );

  const withdrawalTotal = filteredWithdrawals
    .filter((w) => w.status === "Paid")
    .reduce((sum, w) => sum + (Number(w.amount) || 0), 0);

  const productOrderCounts = {};
  filteredOrders
    .filter((o) => o.status === "Delivered")
    .forEach((order) => {
      const key = order.itemName || order.productId || "Unknown";
      productOrderCounts[key] = (productOrderCounts[key] || 0) + (Number(order.quantity) || 1);
    });

  const topProducts = Object.entries(productOrderCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const referrerEarnings = {};
  filteredCommissions.forEach((commission) => {
    const id = commission.referrerUserId;
    if (!id) return;
    referrerEarnings[id] = (referrerEarnings[id] || 0) + (Number(commission.referralShare) || 0);
  });

  const topReferrers = Object.entries(referrerEarnings)
    .map(([userId, earnings]) => ({ userId, earnings }))
    .sort((a, b) => b.earnings - a.earnings)
    .slice(0, 10);

  const revenueSummary = await getRevenueSummary(
    range ? { startDate: range.start, endDate: range.end } : {}
  );

  return {
    totalSales,
    totalOrders: filteredOrders.length,
    ordersByStatus,
    submissionsByType,
    submissionsByStatus,
    activeUsers: filteredUsers.filter((u) => u.accountStatus === "Active").length,
    suspendedUsers: filteredUsers.filter((u) => u.accountStatus === "Suspended").length,
    subscriptionRevenue,
    totalRevenue: revenueSummary.total,
    revenueBySource: revenueSummary.bySource,
    referralEarnings,
    withdrawalTotal,
    activeSubscriptions: filteredSubscriptions.filter((s) => s.status === "Active").length,
    trialSubscriptions: filteredSubscriptions.filter((s) => s.status === "Trial").length,
    expiredSubscriptions: filteredSubscriptions.filter((s) => s.status === "Expired").length,
    newReferrals: filteredReferrals.length,
    topProducts,
    topReferrers,
    products,
  };
}
