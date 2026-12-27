"use client";
import * as React from "react";
import { Database, LogOut, Menu, Store, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/api";
import type { User } from "@/features/auth/types";
import { NAV_ITEMS, NAV_GROUPS } from "./nav-items";
import { LocaleSwitcher } from "./locale-switcher";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-4 px-3 pb-4" aria-label="Main">
      {NAV_GROUPS.map((group) => (
        <div key={group} className="flex flex-col gap-1">
          {group !== "main" && (
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
              {t(`groups.${group}`)}
            </p>
          )}
          {NAV_ITEMS.filter((i) => i.group === group).map(({ href, key, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-active/60",
                  active && "bg-sidebar-active text-white",
                )}
              >
                <Icon className="size-4" />
                {t(key)}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  const t = useTranslations("app");
  return (
    <div className="flex h-14 items-center gap-2.5 px-6 text-white">
      <span className="flex size-8 items-center justify-center rounded-md bg-white/10">
        <Store className="size-4" />
      </span>
      <span className="font-semibold tracking-tight">{t("name")}</span>
    </div>
  );
}

export function AppShell({ user, demo = false, children }: { user: User | null; demo?: boolean; children: React.ReactNode }) {
  const t = useTranslations("auth");
  const ta = useTranslations("app");
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      router.replace("/login");
      router.refresh();
    },
  });

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <Brand />
        <div className="mt-2 flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-sidebar">
            <div className="flex items-center justify-between pr-3">
              <Brand />
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setOpen(false)} aria-label="Close menu">
                <X />
              </Button>
            </div>
            <SidebarNav onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card/90 px-4 backdrop-blur lg:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </Button>
          <div className="ml-auto flex items-center gap-1">
            <LocaleSwitcher />
            <div className="mx-2 hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{user?.name ?? "—"}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
              <LogOut />
              <span className="hidden sm:inline">{t("logout")}</span>
            </Button>
          </div>
        </header>
        {demo && (
          <div role="status" className="flex items-center gap-2 border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-xs text-warning lg:px-6">
            <Database className="size-3.5" />
            {ta("demoBanner")}
          </div>
        )}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
