"use client";

import { useEffect, useMemo, useState } from "react";
import { getReferrals, getReferralTree } from "@/services/referrals";
import { getUser } from "@/services/users";
import { formatCurrency, formatDateShort } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Input } from "@/components/ui/input";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function ReferralTreeNode({ node, userNames, depth = 0 }) {
  return (
    <div className={`${depth > 0 ? "ml-6 border-l pl-4" : ""}`}>
      <div className="py-1 text-sm">
        <span className="font-medium">
          {node.referredUserName || userNames[node.referredUserId] || node.referredUserId}
        </span>
        <span className="ml-2 text-xs text-muted-foreground">
          via {userNames[node.referrerUserId] || node.referrerUserId}
        </span>
      </div>
      {(node.children || []).map((child) => (
        <ReferralTreeNode
          key={child.referralId}
          node={child}
          userNames={userNames}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState([]);
  const [referralTree, setReferralTree] = useState([]);
  const [userNames, setUserNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [subscriptionFilter, setSubscriptionFilter] = useState("all");

  async function loadReferrals() {
    setLoading(true);
    try {
      const data = await getReferrals();
      setReferrals(data);
      setReferralTree(await getReferralTree());

      const userIds = new Set();
      data.forEach((referral) => {
        userIds.add(referral.referrerUserId);
        userIds.add(referral.referredUserId);
      });

      const names = {};
      await Promise.all(
        [...userIds].map(async (userId) => {
          try {
            const user = await getUser(userId);
            names[userId] =
              user?.fullName ||
              [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
              userId;
          } catch {
            names[userId] = userId;
          }
        })
      );
      setUserNames(names);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReferrals();
  }, []);

  const filteredReferrals = useMemo(() => {
    const query = search.toLowerCase();
    return referrals.filter((referral) => {
      const referrerName = (userNames[referral.referrerUserId] || "").toLowerCase();
      const referredName =
        (referral.referredUserName || userNames[referral.referredUserId] || "").toLowerCase();
      const matchesSearch =
        !query ||
        referrerName.includes(query) ||
        referredName.includes(query) ||
        (referral.referrerCode || "").toLowerCase().includes(query) ||
        referral.referrerUserId.toLowerCase().includes(query) ||
        referral.referredUserId.toLowerCase().includes(query);
      const matchesSubscription =
        subscriptionFilter === "all" ||
        (subscriptionFilter === "active" && referral.hasActiveSubscription) ||
        (subscriptionFilter === "inactive" && !referral.hasActiveSubscription);
      return matchesSearch && matchesSubscription;
    });
  }, [referrals, search, userNames, subscriptionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Referrals</h1>
        <p className="text-muted-foreground">
          Track referral relationships between agents.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referral Records</CardTitle>
          <CardDescription>
            {referrals.length} referral{referrals.length !== 1 ? "s" : ""} registered
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <Input
              placeholder="Search by referrer, referred user, or referral code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-md"
            />
            <Select value={subscriptionFilter} onValueChange={setSubscriptionFilter}>
              <SelectTrigger className="sm:w-[200px]">
                <SelectValue placeholder="Subscription" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subscriptions</SelectItem>
                <SelectItem value="active">Active Subscription</SelectItem>
                <SelectItem value="inactive">No Subscription</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                List View
              </Button>
              <Button
                variant={viewMode === "tree" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("tree")}
              >
                Referral Tree
              </Button>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading referrals...</p>
          ) : viewMode === "tree" ? (
            <div className="rounded-md border p-4">
              {referralTree.length === 0 ? (
                <p className="text-sm text-muted-foreground">No referral tree data.</p>
              ) : (
                referralTree.map((node) => (
                  <ReferralTreeNode
                    key={node.referralId}
                    node={node}
                    userNames={userNames}
                  />
                ))
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Referrer</TableHead>
                  <TableHead>Referral Code</TableHead>
                  <TableHead>Referred User</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Subscription</TableHead>
                  <TableHead>Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReferrals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No referrals found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReferrals.map((referral) => (
                    <TableRow key={referral.referralId}>
                      <TableCell>
                        <div className="font-medium">
                          {userNames[referral.referrerUserId] || "—"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {referral.referrerUserId}
                        </div>
                      </TableCell>
                      <TableCell>{referral.referrerCode || "—"}</TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {referral.referredUserName ||
                            userNames[referral.referredUserId] ||
                            "—"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {referral.referredUserId}
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDateShort(referral.registrationDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={referral.isActive ? "success" : "secondary"}>
                          {referral.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>{referral.totalOrders ?? 0}</TableCell>
                      <TableCell>
                        <StatusBadge
                          status={
                            referral.hasActiveSubscription ? "Active" : "Expired"
                          }
                        />
                      </TableCell>
                      <TableCell>
                        {formatCurrency(referral.walletEarnings)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
