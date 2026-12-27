"use client";
import { Languages } from "lucide-react";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Button } from "@/components/ui/button";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const next = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={`Switch language to ${next}`}
      // @ts-expect-error params khớp với pathname hiện tại
      onClick={() => router.replace({ pathname, params }, { locale: next })}
    >
      <Languages />
      {locale.toUpperCase()}
    </Button>
  );
}
