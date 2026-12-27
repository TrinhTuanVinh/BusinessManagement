import {
  BarChart3, Bell, Boxes, Building2, FileText, HandCoins, LayoutDashboard, ReceiptText,
  ScrollText, ShieldCheck, ShoppingBag, ShoppingCart, Truck, Users, Warehouse, type LucideIcon,
} from "lucide-react";

export type NavGroup = "main" | "sales" | "purchasing" | "finance" | "system";

export interface NavItem {
  href: string;
  key: string; // khoá i18n: nav.<key>
  icon: LucideIcon;
  group: NavGroup;
}

export const NAV_GROUPS: NavGroup[] = ["main", "sales", "purchasing", "finance", "system"];

export const NAV_ITEMS: NavItem[] = [
  { href: "/", key: "dashboard", icon: LayoutDashboard, group: "main" },

  { href: "/pos", key: "pos", icon: ShoppingCart, group: "sales" },
  { href: "/customers", key: "customers", icon: Users, group: "sales" },
  { href: "/sales-orders", key: "salesOrders", icon: FileText, group: "sales" },
  { href: "/invoices", key: "invoices", icon: ReceiptText, group: "sales" },

  { href: "/products", key: "products", icon: Boxes, group: "purchasing" },
  { href: "/suppliers", key: "suppliers", icon: Truck, group: "purchasing" },
  { href: "/purchase-orders", key: "purchaseOrders", icon: ShoppingBag, group: "purchasing" },
  { href: "/inventory", key: "inventory", icon: Warehouse, group: "purchasing" },

  { href: "/debts", key: "debts", icon: HandCoins, group: "finance" },
  { href: "/reports", key: "reports", icon: BarChart3, group: "finance" },

  { href: "/organization", key: "organization", icon: Building2, group: "system" },
  { href: "/roles", key: "roles", icon: ShieldCheck, group: "system" },
  { href: "/audit-logs", key: "auditLogs", icon: ScrollText, group: "system" },
  { href: "/notifications", key: "notifications", icon: Bell, group: "system" },
];
