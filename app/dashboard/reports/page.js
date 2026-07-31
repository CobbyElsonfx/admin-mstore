"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { getReportData } from "@/services/reports";
import { getUser } from "@/services/users";
import { formatCurrency } from "@/utils/formatters";
import { exportToCsv, exportToExcel, exportToPdf } from "@/utils/export";
import { StatCard } from "@/components/shared/StatCard";
import { StatCardSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DollarSign,
  ShoppingCart,
  Users,
  UserX,
  CreditCard,
  Share2,
  Banknote,
  TrendingUp,
} from "lucide-react";
import { REPORT_PERIODS } from "@/utils/constants";

export default function ReportsPage() {
  const [filter, setFilter] = useState("monthly");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [report, setReport] = useState(null);
  const [referrerNames, setReferrerNames] = useState({});
  const [loading, setLoading] = useState(true);

  async function loadReport() {
    setLoading(true);
    try {
      const data = await getReportData(filter, customStart, customEnd);
      setReport(data);

      const names = {};
      await Promise.all(
        (data.topReferrers || []).map(async (referrer) => {
          try {
            const user = await getUser(referrer.userId);
            names[referrer.userId] = user?.fullName || referrer.userId;
          } catch {
            names[referrer.userId] = referrer.userId;
          }
        })
      );
      setReferrerNames(names);
    } catch (err) {
      alert(err.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (filter !== "custom") {
      loadReport();
    }
  }, [filter]);

  function buildExportRows() {
    if (!report) return [];
    return [
      { metric: "Total Sales", value: formatCurrency(report.totalSales) },
      { metric: "Total Orders", value: report.totalOrders },
      { metric: "Total Revenue", value: formatCurrency(report.totalRevenue) },
      { metric: "Subscription Revenue", value: formatCurrency(report.subscriptionRevenue) },
      { metric: "Referral Earnings", value: formatCurrency(report.referralEarnings) },
      { metric: "Withdrawals Paid", value: formatCurrency(report.withdrawalTotal) },
      { metric: "Active Subscriptions", value: report.activeSubscriptions },
      { metric: "Trial Subscriptions", value: report.trialSubscriptions },
      { metric: "Expired Subscriptions", value: report.expiredSubscriptions },
      { metric: "New Referrals", value: report.newReferrals },
      { metric: "Active Users", value: report.activeUsers },
      { metric: "Suspended Users", value: report.suspendedUsers },
    ];
  }

  function handleExport(type) {
    const rows = buildExportRows();
    const headers = [
      { key: "metric", label: "Metric" },
      { key: "value", label: "Value" },
    ];
    const filename = `momo-kotle-report-${filter}`;

    if (type === "csv") exportToCsv(`${filename}.csv`, rows, headers);
    if (type === "excel") exportToExcel(filename, rows, headers);
    if (type === "pdf") exportToPdf(`MoMo Kotle Report (${filter})`, rows, headers);
  }

  const topReferrersChart = (report?.topReferrers || []).map((referrer) => ({
    name: referrerNames[referrer.userId] || referrer.userId,
    earnings: referrer.earnings,
  }));

  const topProductsChart = report?.topProducts || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            Analytics and insights for revenue, subscriptions, referrals, and store sales.
          </p>
        </div>
        {report && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport("csv")}>
              <Download className="h-4 w-4" />
              CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("excel")}>
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("pdf")}>
              <FileText className="h-4 w-4" />
              PDF
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Date Filter</CardTitle>
          <CardDescription>Select a time range for reports.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {REPORT_PERIODS.map((item) => (
              <Button
                key={item.value}
                variant={filter === item.value ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {filter === "custom" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
              <Button onClick={loadReport}>Apply Range</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {loading || !report ? (
        <StatCardSkeleton count={8} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Store Sales"
              value={formatCurrency(report.totalSales)}
              icon={DollarSign}
            />
            <StatCard title="Total Orders" value={report.totalOrders} icon={ShoppingCart} />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(report.totalRevenue)}
              icon={TrendingUp}
            />
            <StatCard
              title="Subscription Revenue"
              value={formatCurrency(report.subscriptionRevenue)}
              icon={CreditCard}
            />
            <StatCard
              title="Referral Earnings"
              value={formatCurrency(report.referralEarnings)}
              icon={Share2}
            />
            <StatCard
              title="Withdrawals Paid"
              value={formatCurrency(report.withdrawalTotal)}
              icon={Banknote}
            />
            <StatCard title="Active Users" value={report.activeUsers} icon={Users} />
            <StatCard title="Suspended Users" value={report.suspendedUsers} icon={UserX} />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Orders by Status</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.ordersByStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" fontSize={12} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Form Submissions by Status</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.submissionsByStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" fontSize={12} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Products</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProductsChart} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} fontSize={12} />
                    <YAxis type="category" dataKey="name" width={120} fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Referrers</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topReferrersChart} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} fontSize={12} />
                    <YAxis type="category" dataKey="name" width={120} fontSize={11} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="earnings" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Form Submissions by Type</CardTitle>
              </CardHeader>
              <CardContent className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report.submissionsByType}
                    layout="vertical"
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} fontSize={12} />
                    <YAxis
                      type="category"
                      dataKey="formType"
                      width={180}
                      fontSize={11}
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
