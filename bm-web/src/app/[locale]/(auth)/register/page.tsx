import { setRequestLocale } from "next-intl/server";
import { RegisterForm } from "@/features/auth/components/register-form";

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <RegisterForm />;
}
