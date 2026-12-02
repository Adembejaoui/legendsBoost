import { Clock, CheckCircle2, XCircle, Package, Gamepad2, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const EMPTY_STATE_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; title: string; description: string; ctaLabel: string; ctaHref: string }> = {
  default: {
    icon: Package,
    title: "emptyDefaultTitle",
    description: "emptyDefaultText",
    ctaLabel: "browseGames",
    ctaHref: "/games",
  },
  filtered: {
    icon: Gamepad2,
    title: "emptyFilteredTitle",
    description: "emptyFilteredText",
    ctaLabel: "clearFilter",
    ctaHref: "/dashboard/customer",
  },
  // Active tab (the default) of a customer whose orders are all finished.
  "no-active": {
    icon: CheckCircle2,
    title: "emptyNoActiveTitle",
    description: "emptyNoActiveText",
    ctaLabel: "seeAllOrders",
    ctaHref: "/dashboard/customer?tab=all",
  },
};

interface CustomerEmptyStateProps {
  variant?: "default" | "filtered" | "no-active";
}

export function CustomerEmptyState({ variant = "default" }: CustomerEmptyStateProps) {
  const t = useTranslations("Customer");
  const cfg = EMPTY_STATE_CONFIG[variant];
  return (
    <section className="rounded-xl border border-dashed border-white/15 bg-white/5 p-12 text-center">
      <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/5 mb-4">
        <cfg.icon className="size-6 text-zinc-500" />
      </div>
      <h2 className="text-lg font-semibold text-white">{t(cfg.title as Parameters<typeof t>[0])}</h2>
      <p className="mt-2 text-sm text-zinc-400">{t(cfg.description as Parameters<typeof t>[0])}</p>
      <Link
        href={cfg.ctaHref}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
      >
        {t(cfg.ctaLabel as Parameters<typeof t>[0])} <ArrowRight className="size-4" />
      </Link>
    </section>
  );
}
