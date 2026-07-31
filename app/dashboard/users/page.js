"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, UserCheck, UserX } from "lucide-react";
import { getUsers, updateUserStatus, getUser } from "@/services/users";
import { getOrdersByUser } from "@/services/orders";
import { getSubmissionsByUser } from "@/services/submissions";
import { getWallet } from "@/services/wallets";
import { getReferralsByReferrer } from "@/services/referrals";
import { logAuditAction } from "@/services/auditLog";
import { useAuth } from "@/hooks/useAuth";
import { ACCOUNT_STATUSES } from "@/utils/constants";
import { formatCurrency, formatDate, formatDateShort } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UsersPage() {
  const { user: adminUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [referrerNames, setReferrerNames] = useState({});
  const [walletBalances, setWalletBalances] = useState({});
  const [referralCounts, setReferralCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewUser, setViewUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [userSubmissions, setUserSubmissions] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);

      const referrerIds = [
        ...new Set(data.map((u) => u.referredByUserId).filter(Boolean)),
      ];
      const names = {};
      await Promise.all(
        referrerIds.map(async (userId) => {
          try {
            const referrer = await getUser(userId);
            names[userId] = referrer?.fullName || userId;
          } catch {
            names[userId] = userId;
          }
        })
      );
      setReferrerNames(names);

      const balances = {};
      const counts = {};
      await Promise.all(
        data.map(async (user) => {
          try {
            const wallet = await getWallet(user.userId);
            balances[user.userId] = wallet?.availableBalance ?? 0;
          } catch {
            balances[user.userId] = 0;
          }
          try {
            const referrals = await getReferralsByReferrer(user.userId);
            counts[user.userId] = referrals.length;
          } catch {
            counts[user.userId] = 0;
          }
        })
      );
      setWalletBalances(balances);
      setReferralCounts(counts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesStatus =
        statusFilter === "all" || user.accountStatus === statusFilter;
      const query = search.toLowerCase();
      const matchesSearch =
        !query ||
        (user.fullName || "").toLowerCase().includes(query) ||
        (user.email || "").toLowerCase().includes(query) ||
        (user.phoneNumber || "").toLowerCase().includes(query) ||
        (user.location || "").toLowerCase().includes(query) ||
        (user.referralCode || "").toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [users, search, statusFilter]);

  async function handleStatusChange(user, accountStatus) {
    try {
      await updateUserStatus(user.userId, accountStatus);
      await logAuditAction({
        adminId: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: accountStatus === "Suspended" ? "UserSuspension" : "UserActivation",
        entityType: "user",
        entityId: user.userId,
        oldValue: user.accountStatus,
        newValue: accountStatus,
      });
      await loadUsers();
    } catch (err) {
      alert(err.message || "Failed to update user status.");
    }
  }

  async function openUserDetails(user) {
    setViewUser(user);
    setLoadingDetails(true);
    try {
      const [orders, submissions] = await Promise.all([
        getOrdersByUser(user.userId).catch(() => []),
        getSubmissionsByUser(user.userId).catch(() => []),
      ]);
      setUserOrders(orders);
      setUserSubmissions(submissions);
    } finally {
      setLoadingDetails(false);
    }
  }

  function closeUserDetails() {
    setViewUser(null);
    setUserOrders([]);
    setUserSubmissions([]);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users / Agents</h1>
        <p className="text-muted-foreground">
          Manage registered agents and their account status.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            Search and filter by account status. Includes referral, subscription, and wallet data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by name, email, phone, referral code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-md"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="sm:w-[200px]">
                <SelectValue placeholder="Account status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {ACCOUNT_STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <TableSkeleton rows={6} columns={8} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Referral Code</TableHead>
                    <TableHead>Referred By</TableHead>
                    <TableHead>Subscription</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Wallet</TableHead>
                    <TableHead>Referrals</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-muted-foreground">
                        No users found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.userId}>
                        <TableCell className="font-medium">
                          {user.fullName || "—"}
                        </TableCell>
                        <TableCell>{user.email || "—"}</TableCell>
                        <TableCell>{user.referralCode || "—"}</TableCell>
                        <TableCell>
                          {user.referredByUserId
                            ? referrerNames[user.referredByUserId] || user.referredByUserId
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={user.subscriptionStatus || "Expired"} />
                        </TableCell>
                        <TableCell>
                          {formatDateShort(user.subscriptionExpiry)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(walletBalances[user.userId] ?? 0)}
                        </TableCell>
                        <TableCell>{referralCounts[user.userId] ?? 0}</TableCell>
                        <TableCell>
                          <StatusBadge status={user.accountStatus || "Active"} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openUserDetails(user)}
                            >
                              <Eye className="h-4 w-4" />
                              View
                            </Button>
                            {user.accountStatus !== "Active" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusChange(user, "Active")}
                              >
                                <UserCheck className="h-4 w-4" />
                                Activate
                              </Button>
                            )}
                            {user.accountStatus !== "Suspended" && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() =>
                                  handleStatusChange(user, "Suspended")
                                }
                              >
                                <UserX className="h-4 w-4" />
                                Suspend
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!viewUser} onOpenChange={closeUserDetails}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewUser?.fullName || "User Details"}</DialogTitle>
            <DialogDescription>User ID: {viewUser?.userId}</DialogDescription>
          </DialogHeader>
          {viewUser && (
            <div className="space-y-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="font-medium">Email:</span>{" "}
                  {viewUser.email || "—"}
                </p>
                <p>
                  <span className="font-medium">Phone:</span>{" "}
                  {viewUser.phoneNumber || "—"}
                </p>
                <p>
                  <span className="font-medium">Location:</span>{" "}
                  {viewUser.location || "—"}
                </p>
                <p>
                  <span className="font-medium">Account Status:</span>{" "}
                  <StatusBadge status={viewUser.accountStatus || "Active"} />
                </p>
                <p>
                  <span className="font-medium">Referral Code:</span>{" "}
                  {viewUser.referralCode || "—"}
                </p>
                <p>
                  <span className="font-medium">Referred By:</span>{" "}
                  {viewUser.referredByUserId
                    ? referrerNames[viewUser.referredByUserId] || viewUser.referredByUserId
                    : "—"}
                </p>
                <p>
                  <span className="font-medium">Trial Status:</span>{" "}
                  {viewUser.subscriptionStatus === "Trial" ? "Active Trial" : "—"}
                </p>
                <p>
                  <span className="font-medium">Subscription Status:</span>{" "}
                  <StatusBadge status={viewUser.subscriptionStatus || "Expired"} />
                </p>
                <p>
                  <span className="font-medium">Subscription Expiry:</span>{" "}
                  {formatDate(viewUser.subscriptionExpiry)}
                </p>
                <p>
                  <span className="font-medium">Wallet Balance:</span>{" "}
                  {formatCurrency(walletBalances[viewUser.userId] ?? 0)}
                </p>
                <p>
                  <span className="font-medium">Lifetime Earnings:</span>{" "}
                  {formatCurrency(viewUser.lifetimeEarnings ?? 0)}
                </p>
                <p>
                  <span className="font-medium">Referral Count:</span>{" "}
                  {referralCounts[viewUser.userId] ?? 0}
                </p>
                <p>
                  <span className="font-medium">Joined:</span>{" "}
                  {formatDate(viewUser.createdAt)}
                </p>
              </div>

              <div>
                <p className="mb-2 font-medium">Store Orders ({userOrders.length})</p>
                {loadingDetails ? (
                  <p className="text-muted-foreground">Loading...</p>
                ) : userOrders.length === 0 ? (
                  <p className="text-muted-foreground">No orders.</p>
                ) : (
                  <div className="space-y-1 rounded border p-3">
                    {userOrders.slice(0, 10).map((order) => (
                      <p key={order.orderId}>
                        {order.itemName} — {formatCurrency(order.totalAmount)} —{" "}
                        <StatusBadge status={order.status} />
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="mb-2 font-medium">
                  Agent Applications ({userSubmissions.length})
                </p>
                {loadingDetails ? (
                  <p className="text-muted-foreground">Loading...</p>
                ) : userSubmissions.length === 0 ? (
                  <p className="text-muted-foreground">No applications.</p>
                ) : (
                  <div className="space-y-1 rounded border p-3">
                    {userSubmissions.map((submission) => (
                      <p key={submission.submissionId}>
                        {submission.formType} —{" "}
                        <StatusBadge status={submission.status} />
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
