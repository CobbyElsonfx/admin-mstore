"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { getWallets, getWalletTransactions } from "@/services/wallets";
import { getUser } from "@/services/users";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export default function WalletsPage() {
  const [wallets, setWallets] = useState([]);
  const [userNames, setUserNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewWallet, setViewWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  async function loadWallets() {
    setLoading(true);
    try {
      const data = await getWallets();
      setWallets(data);

      const names = {};
      await Promise.all(
        data.map(async (wallet) => {
          try {
            const user = await getUser(wallet.userId);
            names[wallet.userId] =
              user?.fullName ||
              [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
              wallet.userId;
          } catch {
            names[wallet.userId] = wallet.userId;
          }
        })
      );
      setUserNames(names);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWallets();
  }, []);

  const filteredWallets = useMemo(() => {
    const query = search.toLowerCase();
    if (!query) return wallets;
    return wallets.filter((wallet) => {
      const name = (userNames[wallet.userId] || "").toLowerCase();
      return (
        name.includes(query) ||
        wallet.userId.toLowerCase().includes(query)
      );
    });
  }, [wallets, search, userNames]);

  async function openTransactions(wallet) {
    setViewWallet(wallet);
    setLoadingTransactions(true);
    try {
      const data = await getWalletTransactions(wallet.userId);
      setTransactions(data);
    } catch (err) {
      alert(err.message || "Failed to load wallet transactions.");
      setTransactions([]);
    } finally {
      setLoadingTransactions(false);
    }
  }

  function closeTransactions() {
    setViewWallet(null);
    setTransactions([]);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallets</h1>
        <p className="text-muted-foreground">
          View agent wallet balances and transaction history.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent Wallets</CardTitle>
          <CardDescription>
            Search wallets by agent name or user ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by agent name or user ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:max-w-md"
          />

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading wallets...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Available</TableHead>
                  <TableHead>Pending</TableHead>
                  <TableHead>Withdrawn</TableHead>
                  <TableHead>Lifetime Earnings</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWallets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No wallets found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredWallets.map((wallet) => (
                    <TableRow key={wallet.userId}>
                      <TableCell className="font-medium">
                        {userNames[wallet.userId] || "—"}
                      </TableCell>
                      <TableCell className="max-w-[140px] truncate text-xs">
                        {wallet.userId}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(wallet.availableBalance)}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(wallet.pendingBalance)}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(wallet.withdrawnBalance)}
                      </TableCell>
                      <TableCell>
                        {formatCurrency(wallet.lifetimeEarnings)}
                      </TableCell>
                      <TableCell>{formatDate(wallet.updatedAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openTransactions(wallet)}
                        >
                          <Eye className="h-4 w-4" />
                          Transactions
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!viewWallet} onOpenChange={closeTransactions}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Wallet Transactions — {userNames[viewWallet?.userId] || viewWallet?.userId}
            </DialogTitle>
            <DialogDescription>
              User ID: {viewWallet?.userId}
            </DialogDescription>
          </DialogHeader>

          {viewWallet && (
            <div className="space-y-4">
              <div className="grid gap-2 rounded border p-3 text-sm sm:grid-cols-4">
                <p>
                  <span className="font-medium">Available:</span>{" "}
                  {formatCurrency(viewWallet.availableBalance)}
                </p>
                <p>
                  <span className="font-medium">Pending:</span>{" "}
                  {formatCurrency(viewWallet.pendingBalance)}
                </p>
                <p>
                  <span className="font-medium">Withdrawn:</span>{" "}
                  {formatCurrency(viewWallet.withdrawnBalance)}
                </p>
                <p>
                  <span className="font-medium">Lifetime:</span>{" "}
                  {formatCurrency(viewWallet.lifetimeEarnings)}
                </p>
              </div>

              {loadingTransactions ? (
                <p className="text-sm text-muted-foreground">Loading transactions...</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No transactions found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      transactions.map((tx) => (
                        <TableRow key={tx.transactionId}>
                          <TableCell>{formatDate(tx.createdAt)}</TableCell>
                          <TableCell>{tx.source || "—"}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {tx.description || tx.reference || "—"}
                          </TableCell>
                          <TableCell>{formatCurrency(tx.amount)}</TableCell>
                          <TableCell>
                            <StatusBadge status={tx.status || "Completed"} />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
