import { Shield, Calendar, KeyRound, Plug } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

export function AccountInformationCard({
  role,
  createdAt,
  providers,
  hasPassword,
}: {
  role: string;
  createdAt: Date | string;
  providers: string[];
  hasPassword: boolean;
}) {
  const t = useTranslations("CustomerProfile");
  const date = new Date(createdAt).toLocaleDateString(useLocale());
  return (
    <section className="rounded-xl border border-white/10 bg-white/5 p-6">
      <div className="mb-4 flex items-center gap-2">
        <Shield className="size-5 text-violet-400" />
        <h2 className="text-lg font-semibold text-white">{t("accountTitle")}</h2>
      </div>
      <div className="space-y-3">
        <Row label={t("role")} value={role === "CUSTOMER" ? t("roleCustomer") : role} />
        <Row label={t("memberSince")} value={date} icon={<Calendar className="size-4" />} />
        <Row
          label={t("providers")}
          value={providers.length ? providers.join(", ") : t("unavailable")}
          icon={<Plug className="size-4" />}
        />
        <Row
          label={t("localPassword")}
          value={hasPassword ? t("configured") : t("notConfigured")}
          icon={<KeyRound className="size-4" />}
        />
      </div>
    </section>
  );
}

function Row({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-zinc-400">
        {icon}
        {label}
      </span>
      <span className="text-sm font-medium text-white">{value}</span>
    </div>
  );
}
