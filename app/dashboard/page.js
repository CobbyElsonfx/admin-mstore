"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShoppingCart,
  Clock,
  CheckCircle2,
  FileText,
  DollarSign,
  CreditCard,
  Share2,
  Banknote,
  TrendingUp,
  Wallet,
  UserCheck,
  UserMinus,
  Store,
  Percent,
  ClipboardList,
} from "lucide-react";
import { getDashboardStats, getBusinessDashboardStats } from "@/services/reports";
import { StatCard } from "@/components/shared/StatCard";
import { StatCardSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrency, formatDate } from "@/utils/formatters";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function DashboardHomePage() {
  const [stats, setStats] = useState(null);
  const [businessStats, setBusinessStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const [dashboardData, businessData] = await Promise.all([
          getDashboardStats(),
          getBusinessDashboardStats(),
        ]);

        setStats(dashboardData);
        setBusinessStats(businessData);
      } catch (err) {
        setError(err.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your MoMo Agent Automation platform.
          </p>
        </div>
        <StatCardSkeleton count={12} />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your MoMo Agent Automation platform.
        </p>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Key Performance Indicators</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
          <StatCard
            title="Active Subscribers"
            value={businessStats.activeSubscribers}
            icon={CreditCard}
          />
          <StatCard title="Trial Users" value={businessStats.trialUsers} icon={UserCheck} />
          <StatCard
            title="Expired Subscriptions"
            value={businessStats.expiredSubscriptions}
            icon={UserMinus}
          />
          <StatCard
            title="Today's Revenue"
            value={formatCurrency(businessStats.todayRevenue)}
            icon={DollarSign}
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(businessStats.monthlyRevenue)}
            icon={TrendingUp}
          />
          <StatCard
            title="Store Revenue"
            value={formatCurrency(businessStats.storeRevenue)}
            icon={Store}
          />
          <StatCard
            title="Referral Commissions Paid"
            value={formatCurrency(businessStats.referralCommissionsPaid)}
            icon={Percent}
          />
          <StatCard
            title="Pending Withdrawals"
            value={businessStats.pendingWithdrawals}
            description={formatCurrency(businessStats.pendingWithdrawalAmount)}
            icon={Banknote}
          />
          <StatCard
            title="Wallet Balances"
            value={formatCurrency(businessStats.totalWalletBalance)}
            icon={Wallet}
          />
          <StatCard
            title="Pending Agent Applications"
            value={businessStats.pendingAgentApplications}
            icon={ClipboardList}
          />
          <StatCard
            title="Total Orders"
            value={stats.totalOrders}
            icon={ShoppingCart}
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Platform Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Pending Orders"
            value={stats.pendingOrders}
            icon={Clock}
          />
          <StatCard
            title="Delivered Orders"
            value={stats.completedOrders}
            icon={CheckCircle2}
          />
          <StatCard
            title="Form Submissions"
            value={stats.totalSubmissions}
            icon={FileText}
          />
          <StatCard
            title="Total Sales"
            value={formatCurrency(stats.totalSales)}
            icon={DollarSign}
          />
          <StatCard
            title="Total Referrals"
            value={businessStats.totalReferrals}
            icon={Share2}
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest store orders from agents.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No orders yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.recentOrders.map((order) => (
                    <TableRow key={order.orderId}>
                      <TableCell>{order.agentName || "—"}</TableCell>
                      <TableCell>{order.itemName}</TableCell>
                      <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Form Submissions</CardTitle>
            <CardDescription>Latest agent registration forms.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Form Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentSubmissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No submissions yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.recentSubmissions.map((submission) => (
                    <TableRow key={submission.submissionId}>
                      <TableCell>{submission.applicantName || "—"}</TableCell>
                      <TableCell className="max-w-[180px] truncate">
                        {submission.formType}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={submission.status} />
                      </TableCell>
                      <TableCell>{formatDate(submission.createdAt)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
