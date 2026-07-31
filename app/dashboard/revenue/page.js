"use client";

import { useEffect, useState } from "react";
import {
  getRevenueSummary,
  getRevenueTransactions,
} from "@/services/revenue";
import { REVENUE_SOURCES } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { StatCard } from "@/components/shared/StatCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
import { DollarSign, Receipt, TrendingUp } from "lucide-react";

export default function RevenuePage() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");

  async function loadRevenue() {
    setLoading(true);
    try {
      const filters = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        source: sourceFilter !== "all" ? sourceFilter : undefined,
      };

      const [summaryData, transactionData] = await Promise.all([
        getRevenueSummary({
          startDate: filters.startDate,
          endDate: filters.endDate,
        }),
        getRevenueTransactions(filters),
      ]);

      setSummary(summaryData);
      setTransactions(transactionData);
    } catch (err) {
      alert(err.message || "Failed to load revenue data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRevenue();
  }, []);

  function handleApplyFilters(e) {
    e.preventDefault();
    loadRevenue();
  }

  function handleClearFilters() {
    setStartDate("");
    setEndDate("");
    setSourceFilter("all");
    setLoading(true);
    Promise.all([getRevenueSummary(), getRevenueTransactions()])
      .then(([summaryData, transactionData]) => {
        setSummary(summaryData);
        setTransactions(transactionData);
      })
      .catch((err) => {
        alert(err.message || "Failed to load revenue data.");
      })
      .finally(() => setLoading(false));
  }

  const sourceEntries = summary
    ? Object.entries(summary.bySource || {})
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Revenue</h1>
        <p className="text-muted-foreground">
          System revenue summary and transaction history.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Revenue"
          value={summary ? formatCurrency(summary.total) : "—"}
          icon={DollarSign}
        />
        <StatCard
          title="Transactions"
          value={summary?.transactionCount ?? "—"}
          icon={Receipt}
        />
        <StatCard
          title="Revenue Sources"
          value={sourceEntries.length}
          icon={TrendingUp}
        />
      </div>

      {sourceEntries.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sourceEntries.map(([source, amount]) => (
            <StatCard
              key={source}
              title={source}
              value={formatCurrency(amount)}
            />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter revenue transactions by date range and source.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleApplyFilters}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="All sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  {REVENUE_SOURCES.map((source) => (
                    <SelectItem key={source.value} value={source.value}>
                      {source.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button type="submit">Apply</Button>
              <Button type="button" variant="outline" onClick={handleClearFilters}>
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Transactions</CardTitle>
          <CardDescription>
            {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading revenue...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No revenue transactions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((tx) => (
                    <TableRow key={tx.revenueId}>
                      <TableCell>{formatDate(tx.createdAt)}</TableCell>
                      <TableCell>{tx.source || "—"}</TableCell>
                      <TableCell className="max-w-[240px] truncate">
                        {tx.description || "—"}
                      </TableCell>
                      <TableCell className="max-w-[140px] truncate text-xs">
                        {tx.orderId || tx.subscriptionId || "—"}
                      </TableCell>
                      <TableCell>{formatCurrency(tx.amount)}</TableCell>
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
