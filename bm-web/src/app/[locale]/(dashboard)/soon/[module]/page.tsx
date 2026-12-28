import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { ROADMAP, type RoadmapKey } from "@/features/roadmap/modules";

export default async function SoonPage({ params }: { params: Promise<{ locale: string; module: string }> }) {
  const { locale, module } = await params;
  setRequestLocale(locale);
  if (!Object.hasOwn(ROADMAP, module)) notFound();
  const { phase, features } = ROADMAP[module as RoadmapKey];
  const t = await getTranslations("nav");
  const tr = await getTranslations("roadmap");

  return (
    <>
      <PageHeader title={t(module)} description={tr("description", { phase })} />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>{tr("features")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {features[locale === "en" ? "en" : "vi"].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
