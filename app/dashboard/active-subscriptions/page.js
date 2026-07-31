"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Ban, Clock } from "lucide-react";
import {
  getSubscriptions,
  renewSubscription,
  expireSubscription,
  suspendSubscription,
} from "@/services/subscriptions";
import { getUser } from "@/services/users";
import { getSubscriptionPlan } from "@/services/subscriptionPlans";
import { logAuditAction } from "@/services/auditLog";
import { useAuth } from "@/hooks/useAuth";
import { SUBSCRIPTION_STATUSES } from "@/utils/constants";
import { formatDateShort } from "@/utils/formatters";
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

export default function ActiveSubscriptionsPage() {
  const { user: adminUser } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [userNames, setUserNames] = useState({});
  const [planNames, setPlanNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState(null);

  async function loadSubscriptions() {
    setLoading(true);
    try {
      const data = await getSubscriptions();
      setSubscriptions(data);

      const names = {};
      const plans = {};
      await Promise.all(
        data.map(async (subscription) => {
          if (!names[subscription.userId]) {
            try {
              const user = await getUser(subscription.userId);
              names[subscription.userId] = user?.fullName || subscription.userId;
            } catch {
              names[subscription.userId] = subscription.userId;
            }
          }
          if (subscription.planId && !plans[subscription.planId]) {
            try {
              const plan = await getSubscriptionPlan(subscription.planId);
              plans[subscription.planId] = plan?.planName || subscription.planName || "—";
            } catch {
              plans[subscription.planId] = subscription.planName || "—";
            }
          }
        })
      );
      setUserNames(names);
      setPlanNames(plans);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const filteredSubscriptions = useMemo(() => {
    const query = search.toLowerCase();
    return subscriptions.filter((subscription) => {
      const matchesStatus =
        statusFilter === "all" || subscription.status === statusFilter;
      const userName = (userNames[subscription.userId] || "").toLowerCase();
      const planName = (
        planNames[subscription.planId] ||
        subscription.planName ||
        ""
      ).toLowerCase();
      const matchesSearch =
        !query ||
        userName.includes(query) ||
        planName.includes(query) ||
        subscription.userId.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [subscriptions, search, statusFilter, userNames, planNames]);

  async function handleAction(subscription, action) {
    setActionLoading(subscription.subscriptionId);
    try {
      if (action === "renew") {
        await renewSubscription(subscription.subscriptionId, subscription.durationDays || 30);
      } else if (action === "expire") {
        await expireSubscription(subscription.subscriptionId);
      } else if (action === "suspend") {
        await suspendSubscription(subscription.subscriptionId);
      }

      await logAuditAction({
        adminId: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: "SubscriptionChange",
        entityType: "subscription",
        entityId: subscription.subscriptionId,
        oldValue: subscription.status,
        newValue: action,
      });

      await loadSubscriptions();
    } catch (err) {
      alert(err.message || "Failed to update subscription.");
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Active Subscriptions</h1>
        <p className="text-muted-foreground">
          Manage user subscription records synced with the mobile app.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscriptions</CardTitle>
          <CardDescription>
            {subscriptions.length} subscription record{subscriptions.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by user or plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-md"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="sm:w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {SUBSCRIPTION_STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <TableSkeleton rows={6} columns={7} />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Purchase Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No subscriptions found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions.map((subscription) => (
                      <TableRow key={subscription.subscriptionId}>
                        <TableCell>
                          <div className="font-medium">
                            {userNames[subscription.userId] || "—"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {subscription.userId}
                          </div>
                        </TableCell>
                        <TableCell>
                          {planNames[subscription.planId] ||
                            subscription.planName ||
                            "—"}
                        </TableCell>
                        <TableCell>
                          {formatDateShort(subscription.purchaseDate)}
                        </TableCell>
                        <TableCell>
                          {formatDateShort(subscription.expiryDate)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={subscription.status || "Expired"} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === subscription.subscriptionId}
                              onClick={() => handleAction(subscription, "renew")}
                            >
                              <RefreshCw className="h-4 w-4" />
                              Renew
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={actionLoading === subscription.subscriptionId}
                              onClick={() => handleAction(subscription, "expire")}
                            >
                              <Clock className="h-4 w-4" />
                              Expire
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={actionLoading === subscription.subscriptionId}
                              onClick={() => handleAction(subscription, "suspend")}
                            >
                              <Ban className="h-4 w-4" />
                              Suspend
                            </Button>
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
    </div>
  );
}
