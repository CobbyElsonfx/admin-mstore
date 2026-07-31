"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STORE_LINKS = [
  { href: "/dashboard/products", label: "Products", description: "Manage store catalog" },
  { href: "/dashboard/orders", label: "Orders", description: "Review and fulfill orders" },
];

export default function StoreManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Store Management</h1>
        <p className="text-muted-foreground">
          Products, categories, orders, and inventory.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {STORE_LINKS.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="transition-colors hover:bg-accent/40">
              <CardHeader>
                <CardTitle>{item.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {item.description}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
