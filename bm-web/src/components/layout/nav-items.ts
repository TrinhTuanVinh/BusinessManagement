import { Boxes, FileText, LayoutDashboard, ShoppingCart, Users, type LucideIcon } from "lucide-react";

export type NavGroup = "main" | "sales" | "catalog";

export interface NavItem {
  href: string;
  key: string; // khoá i18n: nav.<key>
  icon: LucideIcon;
  group: NavGroup;
}

export const NAV_GROUPS: NavGroup[] = ["main", "sales", "catalog"];

export const NAV_ITEMS: NavItem[] = [
  { href: "/", key: "dashboard", icon: LayoutDashboard, group: "main" },
  { href: "/pos", key: "pos", icon: ShoppingCart, group: "sales" },
  { href: "/sales-orders", key: "salesOrders", icon: FileText, group: "sales" },
  { href: "/customers", key: "customers", icon: Users, group: "sales" },
  { href: "/products", key: "products", icon: Boxes, group: "catalog" },
];
