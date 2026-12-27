"use client";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { CustomerGroup } from "../types";

const VARIANT = { 1: "primary", 2: "default", 3: "warning" } as const;
const KEY = { 1: "vip", 2: "regular", 3: "wholesale" } as const;

export function CustomerGroupBadge({ group }: { group: CustomerGroup }) {
  const t = useTranslations("customers.groups");
  if (!(group in KEY)) return <Badge>—</Badge>;
  return <Badge variant={VARIANT[group]}>{t(KEY[group])}</Badge>;
}
