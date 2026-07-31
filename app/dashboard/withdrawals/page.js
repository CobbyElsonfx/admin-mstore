"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  markWithdrawalPaid,
} from "@/services/withdrawals";
import { getUser } from "@/services/users";
import { WITHDRAWAL_STATUSES } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogFooter,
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

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [userNames, setUserNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionWithdrawal, setActionWithdrawal] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadWithdrawals() {
    setLoading(true);
    try {
      const filters = statusFilter !== "all" ? { status: statusFilter } : {};
      const data = await getWithdrawals(filters);
      setWithdrawals(data);

      const names = {};
      await Promise.all(
        data.map(async (withdrawal) => {
          if (names[withdrawal.userId]) return;
          try {
            const user = await getUser(withdrawal.userId);
            names[withdrawal.userId] =
              user?.fullName ||
              [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
              withdrawal.userId;
          } catch {
            names[withdrawal.userId] = withdrawal.userId;
          }
        })
      );
      setUserNames(names);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWithdrawals();
  }, [statusFilter]);

  const filteredWithdrawals = useMemo(() => {
    const query = search.toLowerCase();
    if (!query) return withdrawals;
    return withdrawals.filter((withdrawal) => {
      const name = (userNames[withdrawal.userId] || "").toLowerCase();
      return (
        name.includes(query) ||
        withdrawal.userId.toLowerCase().includes(query) ||
        (withdrawal.paymentNumber || "").toLowerCase().includes(query)
      );
    });
  }, [withdrawals, search, userNames]);

  function openAction(withdrawal, type) {
    setActionWithdrawal(withdrawal);
    setActionType(type);
    setAdminNote(withdrawal.adminNote || "");
  }

  function closeAction() {
    setActionWithdrawal(null);
    setActionType(null);
    setAdminNote("");
  }

  async function handleAction() {
    if (!actionWithdrawal || !actionType) return;
    setSubmitting(true);
    try {
      if (actionType === "approve") {
        await approveWithdrawal(actionWithdrawal.withdrawalId, adminNote || null);
      } else if (actionType === "reject") {
        await rejectWithdrawal(actionWithdrawal.withdrawalId, adminNote || null);
      } else if (actionType === "pay") {
        await markWithdrawalPaid(actionWithdrawal.withdrawalId, adminNote || null);
      }
      closeAction();
      await loadWithdrawals();
    } catch (err) {
      alert(err.message || "Failed to update withdrawal.");
    } finally {
      setSubmitting(false);
    }
  }

  const actionLabels = {
    approve: "Approve Withdrawal",
    reject: "Reject Withdrawal",
    pay: "Mark as Paid",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Withdrawals</h1>
        <p className="text-muted-foreground">
          Review and process agent withdrawal requests.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Withdrawal Requests</CardTitle>
          <CardDescription>
            Approve, reject, or mark withdrawals as paid.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by agent, user ID, or payment number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-md"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="sm:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {WITHDRAWAL_STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading withdrawals...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Payment Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWithdrawals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No withdrawal requests found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredWithdrawals.map((withdrawal) => (
                    <TableRow key={withdrawal.withdrawalId}>
                      <TableCell>
                        <div className="font-medium">
                          {userNames[withdrawal.userId] || "—"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {withdrawal.userId}
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(withdrawal.amount)}</TableCell>
                      <TableCell>{withdrawal.paymentMethod || "—"}</TableCell>
                      <TableCell>{withdrawal.paymentNumber || "—"}</TableCell>
                      <TableCell>
                        <StatusBadge status={withdrawal.status || "Pending"} />
                      </TableCell>
                      <TableCell>{formatDate(withdrawal.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {withdrawal.status === "Pending" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openAction(withdrawal, "approve")}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => openAction(withdrawal, "reject")}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {withdrawal.status === "Approved" && (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => openAction(withdrawal, "pay")}
                            >
                              Mark Paid
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!actionWithdrawal} onOpenChange={closeAction}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionLabels[actionType]}</DialogTitle>
            <DialogDescription>
              {actionWithdrawal &&
                `${formatCurrency(actionWithdrawal.amount)} for ${
                  userNames[actionWithdrawal.userId] || actionWithdrawal.userId
                }`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminNote">Admin Note (optional)</Label>
              <Textarea
                id="adminNote"
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Add a note for this action..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeAction}>
              Cancel
            </Button>
            <Button
              type="button"
              variant={actionType === "reject" ? "destructive" : "default"}
              disabled={submitting}
              onClick={handleAction}
            >
              {submitting ? "Processing..." : actionLabels[actionType]}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
