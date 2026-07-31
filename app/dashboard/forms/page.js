"use client";

import Link from "next/link";
import { FORM_MANAGEMENT_ITEMS } from "@/utils/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FormManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Form Management</h1>
        <p className="text-muted-foreground">
          Review agent registration submissions by form type.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {FORM_MANAGEMENT_ITEMS.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="transition-colors hover:bg-accent/40">
              <CardHeader>
                <CardTitle className="text-base">{item.label}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Open submission list
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
