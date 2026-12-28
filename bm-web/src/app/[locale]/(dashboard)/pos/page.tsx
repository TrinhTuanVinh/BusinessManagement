import { setRequestLocale } from "next-intl/server";
import { PosScreen } from "@/features/pos/components/pos-screen";

export default async function PosPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <PosScreen />;
}
