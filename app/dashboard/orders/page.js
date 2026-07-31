"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye } from "lucide-react";
import { orderStatusSchema } from "@/lib/validators";
import { getOrders, updateOrderStatus } from "@/services/orders";
import { ORDER_STATUSES } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewOrder, setViewOrder] = useState(null);
  const [statusOrder, setStatusOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orderStatusSchema),
    defaultValues: { status: "Pending" },
  });

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      const query = search.toLowerCase();
      const matchesSearch =
        !query ||
        (order.agentName || "").toLowerCase().includes(query) ||
        (order.phoneNumber || "").toLowerCase().includes(query) ||
        (order.itemName || "").toLowerCase().includes(query) ||
        (order.location || "").toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  function openStatusDialog(order) {
    setStatusOrder(order);
    reset({ status: order.status || "Pending" });
  }

  async function onUpdateStatus(data) {
    if (!statusOrder) return;
    setSubmitting(true);
    try {
      await updateOrderStatus(statusOrder.orderId, data.status);
      setStatusOrder(null);
      await loadOrders();
    } catch (err) {
      alert(err.message || "Failed to update order status.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Store Orders</h1>
        <p className="text-muted-foreground">
          View and manage agent store orders.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>
            Search and filter orders by status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by agent, phone, product, location..."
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
                {ORDER_STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Loading orders...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground">
                      No orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.orderId}>
                      <TableCell>{order.agentName || "ΓÇö"}</TableCell>
                      <TableCell>{order.phoneNumber}</TableCell>
                      <TableCell>{order.itemName}</TableCell>
                      <TableCell>{order.quantity}</TableCell>
                      <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                      <TableCell>{order.location}</TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewOrder(order)}
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openStatusDialog(order)}
                          >
                            Update Status
                          </Button>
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

      <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>Order ID: {viewOrder?.orderId}</DialogDescription>
          </DialogHeader>
          {viewOrder && (
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Agent:</span>{" "}
                {viewOrder.agentName || "ΓÇö"}
              </p>
              <p>
                <span className="font-medium">Phone:</span>{" "}
                {viewOrder.phoneNumber}
              </p>
              <p>
                <span className="font-medium">Product:</span> {viewOrder.itemName}
              </p>
              <p>
                <span className="font-medium">Quantity:</span> {viewOrder.quantity}
              </p>
              <p>
                <span className="font-medium">Total:</span>{" "}
                {formatCurrency(viewOrder.totalAmount)}
              </p>
              <p>
                <span className="font-medium">Location:</span> {viewOrder.location}
              </p>
              <p>
                <span className="font-medium">Status:</span>{" "}
                <StatusBadge status={viewOrder.status} />
              </p>
              <p>
                <span className="font-medium">Created:</span>{" "}
                {formatDate(viewOrder.createdAt)}
              </p>
              <p>
                <span className="font-medium">Updated:</span>{" "}
                {formatDate(viewOrder.updatedAt)}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!statusOrder} onOpenChange={() => setStatusOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>
              Change status for order {statusOrder?.orderId}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onUpdateStatus)} className="space-y-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={watch("status")}
                onValueChange={(value) => setValue("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.status && (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatusOrder(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Updating..." : "Update Status"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
