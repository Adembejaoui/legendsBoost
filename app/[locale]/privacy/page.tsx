import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { languageAlternates } from "@/lib/i18n/alternates";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

// Not indexed while the page is a placeholder (thin content); remove robots when the real text is in.
export async function generateMetadata(): Promise<Metadata> {
  return { title: "Privacy Policy — LegendsBoost", robots: { index: false, follow: true }, alternates: languageAlternates("/privacy", await getLocale()) };
}

// PLACEHOLDER: replace with the reviewed privacy policy (build plan Phase 1).
export default function PrivacyPage() {
  return (
    <PlaceholderPage title="Privacy Policy">
      <p>Our full Privacy Policy is being finalised and will be published here soon.</p>
      <p>
        In short: we use your data only to run your orders and your account. Game-account logins you share for an order are
        encrypted, can only be opened by the booster working on that order, and are deleted when the order is completed or
        cancelled. Payments are handled by Stripe; we never see or store your card details.
      </p>
      <p>
        Live chat is provided by tawk.to. It loads on every page and sets its own cookies. If you are signed
        in, our team sees your name, email and current order in the chat so they can help you faster, and a copy of the
        conversation is saved to your support history.
      </p>
      <p>
        With your consent, we use Google Analytics and Microsoft Clarity (loaded through Google Tag Manager) to see how
        visitors use the site, for example which pages they open and where they click. They set their own cookies only
        after you choose Accept in the cookie banner. If you came through a partner&apos;s link, Accept also lets us remember
        that partner in your browser for 30 days, so we can pay them if you order. You can change your choice at any time with Cookie settings at the
        bottom of every page.
      </p>
      <p>
        To stop fake orders in our affiliate program, we compare orders that came through an affiliate: the game account, the
        email address and an anonymous code from Stripe that shows if the same card was used. We never see or store your card
        number. If you apply to become an affiliate, we use what you send us to answer you, and delete refused applications
        after about six months.
      </p>
    </PlaceholderPage>
  );
}
