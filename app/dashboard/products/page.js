"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import Image from "next/image";
import { productSchema } from "@/lib/validators";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/products";
import { PRODUCT_CATEGORIES } from "@/utils/constants";
import { formatCurrency } from "@/utils/formatters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

const emptyDefaults = {
  productName: "",
  productDescription: "",
  category: "SIM Cards",
  price: 0,
  profit: 0,
  referralPercent: 40,
  systemPercent: 60,
  stockQuantity: 0,
  isAvailable: true,
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: emptyDefaults,
  });

  const isAvailable = watch("isAvailable");

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function openCreateDialog() {
    setEditingProduct(null);
    setImageFile(null);
    reset(emptyDefaults);
    setDialogOpen(true);
  }

  function openEditDialog(product) {
    setEditingProduct(product);
    setImageFile(null);
    reset({
      productName: product.productName || "",
      productDescription: product.productDescription || "",
      category: product.category || "SIM Cards",
      price: product.price || 0,
      profit: product.profit ?? 0,
      referralPercent: product.referralPercent ?? 40,
      systemPercent: product.systemPercent ?? 60,
      stockQuantity: product.stockQuantity || 0,
      isAvailable: product.isAvailable ?? true,
    });
    setDialogOpen(true);
  }

  async function onSubmit(data) {
    setSubmitting(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.productId, data, imageFile);
      } else {
        await createProduct(data, imageFile);
      }
      setDialogOpen(false);
      await loadProducts();
    } catch (err) {
      alert(err.message || "Failed to save product.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(product) {
    if (!confirm(`Delete "${product.productName}"?`)) return;
    try {
      await deleteProduct(product.productId);
      await loadProducts();
    } catch (err) {
      alert(err.message || "Failed to delete product.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Store Products</h1>
          <p className="text-muted-foreground">
            Manage SIM cards and agent materials inventory.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            {products.length} product{products.length !== 1 ? "s" : ""} in store
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading products...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Availability</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No products found.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product) => (
                    <TableRow key={product.productId}>
                      <TableCell>
                        {product.productImageUrl ? (
                          <Image
                            src={product.productImageUrl}
                            alt={product.productName}
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-xs">
                            N/A
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        {product.productName}
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{formatCurrency(product.price)}</TableCell>
                      <TableCell>{formatCurrency(product.profit)}</TableCell>
                      <TableCell>{product.stockQuantity ?? 0}</TableCell>
                      <TableCell>
                        <Badge variant={product.isAvailable ? "success" : "secondary"}>
                          {product.isAvailable ? "Available" : "Unavailable"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewProduct(product)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(product)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(product)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Add Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Update product details and inventory."
                : "Create a new store product."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="productName">Product Name</Label>
              <Input id="productName" {...register("productName")} />
              {errors.productName && (
                <p className="text-sm text-destructive">
                  {errors.productName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productDescription">Description</Label>
              <Textarea
                id="productDescription"
                rows={3}
                {...register("productDescription")}
              />
              {errors.productDescription && (
                <p className="text-sm text-destructive">
                  {errors.productDescription.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={watch("category")}
                onValueChange={(value) => setValue("category", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price (GHS)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register("price")}
                />
                {errors.price && (
                  <p className="text-sm text-destructive">{errors.price.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profit">Profit per Unit (GHS)</Label>
                <Input
                  id="profit"
                  type="number"
                  step="0.01"
                  {...register("profit")}
                />
                {errors.profit && (
                  <p className="text-sm text-destructive">{errors.profit.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="referralPercent">Referral Share (%)</Label>
                <Input
                  id="referralPercent"
                  type="number"
                  step="0.01"
                  {...register("referralPercent")}
                />
                {errors.referralPercent && (
                  <p className="text-sm text-destructive">
                    {errors.referralPercent.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="systemPercent">System Share (%)</Label>
                <Input
                  id="systemPercent"
                  type="number"
                  step="0.01"
                  {...register("systemPercent")}
                />
                {errors.systemPercent && (
                  <p className="text-sm text-destructive">
                    {errors.systemPercent.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="stockQuantity">Stock Quantity</Label>
                <Input
                  id="stockQuantity"
                  type="number"
                  {...register("stockQuantity")}
                />
                {errors.stockQuantity && (
                  <p className="text-sm text-destructive">
                    {errors.stockQuantity.message}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-8">
                <Switch
                  checked={isAvailable}
                  onCheckedChange={(checked) => setValue("isAvailable", checked)}
                />
                <Label>Available for purchase</Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="productImage">Product Image</Label>
              <Input
                id="productImage"
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewProduct} onOpenChange={() => setViewProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewProduct?.productName}</DialogTitle>
            <DialogDescription>Product details</DialogDescription>
          </DialogHeader>
          {viewProduct && (
            <div className="space-y-3 text-sm">
              {viewProduct.productImageUrl && (
                <Image
                  src={viewProduct.productImageUrl}
                  alt={viewProduct.productName}
                  width={200}
                  height={200}
                  className="rounded object-cover"
                  unoptimized
                />
              )}
              <p>
                <span className="font-medium">Category:</span>{" "}
                {viewProduct.category}
              </p>
              <p>
                <span className="font-medium">Price:</span>{" "}
                {formatCurrency(viewProduct.price)}
              </p>
              <p>
                <span className="font-medium">Profit:</span>{" "}
                {formatCurrency(viewProduct.profit)}
              </p>
              <p>
                <span className="font-medium">Referral Share:</span>{" "}
                {viewProduct.referralPercent ?? 40}%
              </p>
              <p>
                <span className="font-medium">System Share:</span>{" "}
                {viewProduct.systemPercent ?? 60}%
              </p>
              <p>
                <span className="font-medium">Stock:</span>{" "}
                {viewProduct.stockQuantity}
              </p>
              <p>
                <span className="font-medium">Availability:</span>{" "}
                {viewProduct.isAvailable ? "Available" : "Unavailable"}
              </p>
              <p>
                <span className="font-medium">Description:</span>{" "}
                {viewProduct.productDescription}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
