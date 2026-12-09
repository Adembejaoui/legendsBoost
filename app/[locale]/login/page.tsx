import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { languageAlternates } from "@/lib/i18n/alternates";
import { useTranslations } from "next-intl";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.login");
  return { title: t("metaTitle"), description: t("metaDescription"), robots: { index: false, follow: true }, alternates: languageAlternates("/login", await getLocale()) };
}

export default function LoginPage() {
  const t = useTranslations("Auth.login");
  return (
    <AuthShell title={t("title")} subtitle={t("subtitle")} sideHeading={t("sideHeading")} sideNote={t("sideNote")}>
      <LoginForm />
    </AuthShell>
  );
}