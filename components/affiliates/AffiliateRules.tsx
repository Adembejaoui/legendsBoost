import { affiliateRules } from "@/lib/affiliates/dashboard";
import { AFFILIATE_RULES_VERSION } from "@/lib/affiliates/rules";

/**
 * The affiliate rules (English), shown on the public page and to accept in
 * the dashboard. Reviewed by the owner. After a real change, update
 * AFFILIATE_RULES_VERSION: every affiliate then has to accept again.
 */
export async function AffiliateRules() {
  const { repeatDays, holdDays } = await affiliateRules();
  const sections = [
    {
      title: "How to promote",
      items: [
        "Tell people it is an affiliate link or code, as the law and your platform require. For example: \"I earn a commission if you order.\"",
        "Do not spam: no unwanted emails, private messages or comments, and no posts where they are not allowed.",
        "Do not buy ads on the name LegendsBoost or similar spellings, and do not make sites, accounts or domains that look like ours.",
        "Only say things about our prices, services and results that are true. Do not promise a rank or that an account can never be punished.",
        "Do not promote us with stolen, hateful, sexual or illegal content.",
      ],
    },
    {
      title: "What counts",
      items: [
        "You earn from new customers: people who never bought from us before and whose first order came through your link or code.",
        `Their later orders count too, for ${repeatDays} days after the first one.`,
        "Your own orders do not count, also not through another account, a friend or a family member acting for you.",
        "Fake orders, and orders made only to earn commission, do not count.",
      ],
    },
    {
      title: "When you are paid",
      items: [
        `Commission is locked for ${holdDays} days after the order is completed. After that we pay it once it reaches the minimum shown in your dashboard.`,
        "If a customer is refunded or disputes the payment, we take back the commission on that money. If you were already paid, it comes off your next commission.",
        "You are responsible for your own taxes.",
      ],
    },
    {
      title: "If the rules are broken",
      items: [
        "We can hold or cancel commission from orders that do not follow these rules, and pause your link and code. You can contact support if you think we made a mistake.",
        "Commission you earned within the rules stays yours, also if you or we end this partnership.",
        "We can change commission rates for future orders, and we tell you when we do. If these rules change, we ask you to accept them again.",
      ],
    },
  ];
  return (
    <div className="space-y-6 text-sm leading-6 text-zinc-300">
      {sections.map((s) => (
        <section key={s.title}>
          <h2 className="text-base font-semibold text-white">{s.title}</h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5">
            {s.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-xs text-zinc-400">Version {AFFILIATE_RULES_VERSION}</p>
    </div>
  );
}
