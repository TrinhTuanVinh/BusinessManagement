import { BarChart3, Bell, Boxes, Building2, FileText, HandCoins, LayoutDashboard, ReceiptText, ScrollText, ShieldCheck, ShoppingBag, ShoppingCart, Truck, Users, Warehouse, type LucideIcon } from "lucide-react";

export type NavGroup = "main" | "sales" | "catalog" | "purchasing" | "finance" | "system";

export interface NavItem {
  href: string;
  key: string; // khoá i18n: nav.<key>
  icon: LucideIcon;
  group: NavGroup;
  soon?: boolean;
}

export const NAV_GROUPS: NavGroup[] = ["main", "sales", "catalog", "purchasing", "finance", "system"];

export const NAV_ITEMS: NavItem[] = [
  { href: "/", key: "dashboard", icon: LayoutDashboard, group: "main" },
  { href: "/pos", key: "pos", icon: ShoppingCart, group: "sales" },
  { href: "/sales-orders", key: "salesOrders", icon: FileText, group: "sales" },
  { href: "/customers", key: "customers", icon: Users, group: "sales" },
  { href: "/products", key: "products", icon: Boxes, group: "catalog" },
  { href: "/soon/invoices", key: "invoices", icon: ReceiptText, group: "sales", soon: true },
  { href: "/soon/suppliers", key: "suppliers", icon: Truck, group: "purchasing", soon: true },
  { href: "/soon/purchaseOrders", key: "purchaseOrders", icon: ShoppingBag, group: "purchasing", soon: true },
  { href: "/soon/inventory", key: "inventory", icon: Warehouse, group: "purchasing", soon: true },
  { href: "/soon/debts", key: "debts", icon: HandCoins, group: "finance", soon: true },
  { href: "/soon/reports", key: "reports", icon: BarChart3, group: "finance", soon: true },
  { href: "/soon/organization", key: "organization", icon: Building2, group: "system", soon: true },
  { href: "/soon/roles", key: "roles", icon: ShieldCheck, group: "system", soon: true },
  { href: "/soon/auditLogs", key: "auditLogs", icon: ScrollText, group: "system", soon: true },
  { href: "/soon/notifications", key: "notifications", icon: Bell, group: "system", soon: true },
];
