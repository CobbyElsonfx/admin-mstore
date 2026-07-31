"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  Users,
  BarChart3,
  Settings,
  X,
  FolderOpen,
  Share2,
  Wallet,
  CreditCard,
  Banknote,
  TrendingUp,
  SlidersHorizontal,
  BadgeCheck,
  Percent,
  Bell,
  ScrollText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/utils/constants";
import { Button } from "@/components/ui/button";

const ICONS = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  FolderOpen,
  Users,
  BarChart3,
  Settings,
  Share2,
  Wallet,
  CreditCard,
  Banknote,
  TrendingUp,
  SlidersHorizontal,
  BadgeCheck,
  Percent,
  Bell,
  ScrollText,
};

export function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b px-6">
        <Link href="/dashboard" className="font-semibold text-lg">
          MoMo Admin
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="absolute left-0 top-0 h-full w-64 border-r bg-card shadow-lg">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
