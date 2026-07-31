"use client";

import { useEffect, useMemo, useState } from "react";
import { getCommissionTransactions } from "@/services/commissions";
import { getOrder } from "@/services/orders";
import { formatCurrency, formatDateShort } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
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

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState([]);
  const [productNames, setProductNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadCommissions() {
    setLoading(true);
    try {
      const data = await getCommissionTransactions();
      setCommissions(data);

      const products = {};
      await Promise.all(
        data.map(async (commission) => {
          if (commission.orderId && !products[commission.orderId]) {
            try {
              const order = await getOrder(commission.orderId);
              products[commission.orderId] = order?.itemName || commission.orderId;
            } catch {
              products[commission.orderId] = commission.orderId;
            }
          }
        })
      );
      setProductNames(products);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommissions();
  }, []);

  const filteredCommissions = useMemo(() => {
    const query = search.toLowerCase();
    return commissions.filter((commission) => {
      const matchesStatus =
        statusFilter === "all" || commission.status === statusFilter;
      const product = (productNames[commission.orderId] || "").toLowerCase();
      const matchesSearch =
        !query ||
        product.includes(query) ||
        (commission.orderId || "").toLowerCase().includes(query) ||
        (commission.referrerUserId || "").toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [commissions, search, statusFilter, productNames]);

  const totals = useMemo(() => {
    return filteredCommissions.reduce(
      (acc, commission) => {
        acc.profit += Number(commission.productProfit) || 0;
        acc.referral += Number(commission.referralShare) || 0;
        acc.system += Number(commission.systemShare) || 0;
        return acc;
      },
      { profit: 0, referral: 0, system: 0 }
    );
  }, [filteredCommissions]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Commission Management</h1>
        <p className="text-muted-foreground">
          View all commission records generated from delivered store orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totals.profit)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Referral Commissions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totals.referral)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">System Commissions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totals.system)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Commission Records</CardTitle>
          <CardDescription>
            Commissions are generated only when orders reach Delivered status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by product, order, or referrer..."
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
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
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
                    <TableHead>Product</TableHead>
                    <TableHead>Profit</TableHead>
                    <TableHead>Referral %</TableHead>
                    <TableHead>Referral Commission</TableHead>
                    <TableHead>System Commission</TableHead>
                    <TableHead>Generated Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCommissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No commission records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCommissions.map((commission) => (
                      <TableRow key={commission.commissionId}>
                        <TableCell>
                          {productNames[commission.orderId] || commission.orderId || "—"}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(commission.productProfit)}
                        </TableCell>
                        <TableCell>{commission.referralPercent ?? "—"}%</TableCell>
                        <TableCell>
                          {formatCurrency(commission.referralShare)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(commission.systemShare)}
                        </TableCell>
                        <TableCell>
                          {formatDateShort(commission.createdAt)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={commission.status || "Completed"} />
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
